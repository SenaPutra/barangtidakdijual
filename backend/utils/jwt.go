package utils
import (
	"time"
	"github.com/golang-jwt/jwt/v5"
)
var JwtSecret = []byte("your_secret_key")
func GenerateToken(userID uint) (string, error) {
	claims := jwt.MapClaims{ "user_id": userID, "exp": time.Now().Add(time.Hour * 72).Unix() }
	return jwt.NewWithClaims(jwt.SigningMethodHS256, claims).SignedString(JwtSecret)
}
