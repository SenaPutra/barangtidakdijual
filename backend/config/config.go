package config
import (
	"os"
	"github.com/joho/godotenv"
)
type Config struct {
	Port, DBHost, DBPort, DBUser, DBPassword, DBName string
	MinioEndpoint, MinioAccessKey, MinioSecretKey, MinioBucket, MinioUseSSL string
	GoogleClientID, GoogleSecret, GoogleRedirect string
}
func LoadConfig() *Config {
	godotenv.Load()
	return &Config{
		Port: getEnv("PORT", "8080"),
		DBHost: getEnv("DB_HOST", "localhost"),
		DBPort: getEnv("DB_PORT", "5432"),
		DBUser: getEnv("DB_USER", "user"),
		DBPassword: getEnv("DB_PASSWORD", "password"),
		DBName: getEnv("DB_NAME", "barangtidakdijual"),
		MinioEndpoint: getEnv("MINIO_ENDPOINT", "localhost:9000"),
		MinioAccessKey: getEnv("MINIO_ACCESS_KEY", "minioadmin"),
		MinioSecretKey: getEnv("MINIO_SECRET_KEY", "minioadmin"),
		MinioBucket: getEnv("MINIO_BUCKET", "barangtidakdijual"),
		MinioUseSSL: getEnv("MINIO_USE_SSL", "false"),
		GoogleClientID: getEnv("GOOGLE_CLIENT_ID", ""),
		GoogleSecret: getEnv("GOOGLE_CLIENT_SECRET", ""),
		GoogleRedirect: getEnv("GOOGLE_REDIRECT_URL", ""),
	}
}
func getEnv(key, defaultValue string) string {
	if v := os.Getenv(key); v != "" { return v }
	return defaultValue
}
