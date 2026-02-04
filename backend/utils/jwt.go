package utils

import (
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/jules/barangtidakdijual/config"
)

var JwtSecret []byte

func InitJWT(cfg *config.Config) {
	JwtSecret = []byte(cfg.JWTSecret)
}

func GenerateToken(userID uint) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID,
		"exp":     time.Now().Add(time.Hour * 72).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(JwtSecret)
}
