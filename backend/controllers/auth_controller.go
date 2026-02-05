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
	"go.uber.org/zap"
)

var googleOauthConfig *oauth2.Config

func InitAuth(cfg *config.Config) {
	googleOauthConfig = &oauth2.Config{
		RedirectURL:  cfg.GoogleRedirect,
		ClientID:     cfg.GoogleClientID,
		ClientSecret: cfg.GoogleSecret,
		Scopes:       []string{"https://www.googleapis.com/auth/userinfo.email", "https://www.googleapis.com/auth/userinfo.profile"},
		Endpoint:     google.Endpoint,
	}
}

func Register(c *gin.Context) {
	requestID, _ := c.Get("requestID")
	var input struct {
		Email    string `json:"email" binding:"required,email"`
		Password string `json:"password" binding:"required,min=6"`
		Name     string `json:"name" binding:"required"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		utils.Logger.Error("Register: bcrypt failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process password"})
		return
	}

	user := models.User{
		Email:    input.Email,
		Password: string(hashedPassword),
		Name:     input.Name,
		Picture:  "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
	}
	if err := config.DB.Create(&user).Error; err != nil {
		utils.Logger.Warn("Register: Email conflict", zap.Any("request_id", requestID), zap.String("email", input.Email))
		c.JSON(http.StatusConflict, gin.H{"error": "Email already exists"})
		return
	}
	token, _ := utils.GenerateToken(user.ID)
	c.JSON(http.StatusCreated, gin.H{"token": token, "user": user})
}

func Login(c *gin.Context) {
	requestID, _ := c.Get("requestID")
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
		utils.Logger.Info("Login: User not found", zap.Any("request_id", requestID), zap.String("email", input.Email))
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		utils.Logger.Info("Login: Wrong password", zap.Any("request_id", requestID), zap.String("email", input.Email))
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}
	token, _ := utils.GenerateToken(user.ID)
	c.JSON(http.StatusOK, gin.H{"token": token, "user": user})
}

func GoogleLogin(c *gin.Context) {
	c.Redirect(http.StatusTemporaryRedirect, googleOauthConfig.AuthCodeURL("state"))
}

func GoogleCallback(c *gin.Context) {
	requestID, _ := c.Get("requestID")
	var input struct {
		Code string `json:"code"`
	}
	code := c.Query("code")
	if code == "" {
		if err := c.ShouldBindJSON(&input); err == nil {
			code = input.Code
		}
	}

	if code == "" {
		utils.Logger.Warn("GoogleCallback: Code missing", zap.Any("request_id", requestID))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Code is required"})
		return
	}

	// Masked secret for debugging
	maskedSecret := "empty"
	if len(googleOauthConfig.ClientSecret) > 4 {
		maskedSecret = googleOauthConfig.ClientSecret[:4] + "****"
	} else if len(googleOauthConfig.ClientSecret) > 0 {
		maskedSecret = "****"
	}

	utils.Logger.Info("GoogleCallback: Attempting primary exchange",
		zap.Any("request_id", requestID),
		zap.String("redirect_url", googleOauthConfig.RedirectURL),
		zap.String("client_id_prefix", googleOauthConfig.ClientID[:5]),
		zap.String("client_secret_prefix", maskedSecret),
	)

	token, err := googleOauthConfig.Exchange(context.Background(), code)
	if err != nil {
		utils.Logger.Warn("GoogleCallback: Primary exchange failed",
			zap.Any("request_id", requestID),
			zap.Error(err),
			zap.String("used_redirect", googleOauthConfig.RedirectURL),
		)

		utils.Logger.Info("GoogleCallback: Attempting fallback with postmessage", zap.Any("request_id", requestID))

		// Create a temporary config for postmessage
		postMessageConfig := *googleOauthConfig
		postMessageConfig.RedirectURL = "postmessage"

		token, err = postMessageConfig.Exchange(context.Background(), code)
		if err != nil {
			utils.Logger.Error("GoogleCallback: All exchange attempts failed",
				zap.Any("request_id", requestID),
				zap.Error(err),
				zap.String("code_snippet", code[:10]+"..."),
			)
			c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to exchange token. Detailed error: " + err.Error()})
			return
		}
		utils.Logger.Info("GoogleCallback: Fallback exchange succeeded", zap.Any("request_id", requestID))
	}

	resp, err := http.Get("https://www.googleapis.com/oauth2/v2/userinfo?access_token=" + token.AccessToken)
	if err != nil {
		utils.Logger.Error("GoogleCallback: Failed to get userinfo", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Failed to get user info"})
		return
	}
	defer resp.Body.Close()

	var gu struct {
		ID      string `json:"id"`
		Email   string `json:"email"`
		Name    string `json:"name"`
		Picture string `json:"picture"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&gu); err != nil {
		utils.Logger.Error("GoogleCallback: Decode failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse user info"})
		return
	}

	utils.Logger.Info("GoogleCallback: User info retrieved", zap.Any("request_id", requestID), zap.String("email", gu.Email))

	var user models.User
	if config.DB.Where("google_id = ?", gu.ID).Or("email = ?", gu.Email).First(&user).Error != nil {
		user = models.User{
			GoogleID: gu.ID,
			Email:    gu.Email,
			Name:     gu.Name,
			Picture:  gu.Picture,
		}
		if err := config.DB.Create(&user).Error; err != nil {
			utils.Logger.Error("GoogleCallback: DB create failed", zap.Any("request_id", requestID), zap.Error(err))
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
			return
		}
	} else if user.GoogleID == "" {
		user.GoogleID = gu.ID
		user.Picture = gu.Picture
		config.DB.Save(&user)
	}

	jwtToken, _ := utils.GenerateToken(user.ID)
	utils.Logger.Info("GoogleCallback: Success", zap.Any("request_id", requestID), zap.Uint("user_id", user.ID))
	c.JSON(http.StatusOK, gin.H{"token": jwtToken, "user": user})
}
