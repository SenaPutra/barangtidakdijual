package controllers
import (
	"context"
	"encoding/json"
	"net/http"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"golang.org/x/crypto/bcrypt"
	"golang.org/x/oauth2"
	"golang.org/x/oauth2/google"
)
var googleOauthConfig *oauth2.Config
func InitAuth(cfg *config.Config) {
	googleOauthConfig = &oauth2.Config{
		RedirectURL: cfg.GoogleRedirect, ClientID: cfg.GoogleClientID, ClientSecret: cfg.GoogleSecret,
		Scopes: []string{"https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"},
		Endpoint: google.Endpoint,
	}
}

func Register(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
		Name     string `json:"name" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	hashedPassword, _ := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	user := models.User{
		Email:    input.Email,
		Password: string(hashedPassword),
		Name:     input.Name,
		Picture:  "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
	}
	if err := config.DB.Create(&user).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
		return
	}
	token, _ := utils.GenerateToken(user.ID)
	c.JSON(http.StatusCreated, gin.H{"token": token, "user": user})
}

func Login(c *gin.Context) {
	var input struct {
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	var user models.User
	if err := config.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}
	token, _ := utils.GenerateToken(user.ID)
	c.JSON(http.StatusOK, gin.H{"token": token, "user": user})
}

func GoogleLogin(c *gin.Context) { c.Redirect(http.StatusTemporaryRedirect, googleOauthConfig.AuthCodeURL("state")) }
func GoogleCallback(c *gin.Context) {
	code := c.Query("code")
	token, _ := googleOauthConfig.Exchange(context.Background(), code)
	resp, _ := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + token.AccessToken)
	var gu struct { ID, Email, Name, Picture string }
	json.NewDecoder(resp.Body).Decode(&gu)
	var user models.User
	if config.DB.Where("google_id = ?", gu.ID).First(&user).Error != nil {
		user = models.User{GoogleID: gu.ID, Email: gu.Email, Name: gu.Name, Picture: gu.Picture}
		config.DB.Create(&user)
	}
	jwtToken, _ := utils.GenerateToken(user.ID)
	c.JSON(http.StatusOK, gin.H{"token": jwtToken, "user": user})
}
