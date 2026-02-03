package controllers
import (
	"context"
	"encoding/json"
	"net/http"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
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
