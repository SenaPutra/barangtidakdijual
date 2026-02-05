package config

import (
	"fmt"
	"log"
	"os"
	"strconv"

	"github.com/joho/godotenv"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"github.com/jules/barangtidakdijual/models"
)

type Config struct {
	Port           string
	DatabaseURL    string
	GoogleClientID string
	GoogleSecret   string
	GoogleRedirect string
	JWTSecret      string
	UploadsDir     string
	BaseURL        string

	// MinIO / S3 Config
	MinioEndpoint  string
	MinioAccessKey string
	MinioSecretKey string
	MinioBucket    string
	MinioRegion    string
	MinioUseSSL    bool
}

var DB *gorm.DB

func LoadConfig() *Config {
	godotenv.Load()

	dbURL := getEnv("DATABASE_URL", "")
	if dbURL == "" {
		// Fallback to individual components for local dev
		dbHost := getEnv("DB_HOST", "localhost")
		dbUser := getEnv("DB_USER", "user")
		dbPass := getEnv("DB_PASSWORD", "password")
		dbName := getEnv("DB_NAME", "barangtidakdijual")
		dbPort := getEnv("DB_PORT", "5432")
		dbURL = fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
			dbHost, dbUser, dbPass, dbName, dbPort)
	}

	// Support both GOOGLE_REDIRECT and GOOGLE_REDIRECT_URL
	googleRedirect := getEnv("GOOGLE_REDIRECT", "")
	if googleRedirect == "" {
		googleRedirect = getEnv("GOOGLE_REDIRECT_URL", "http://localhost:8080/auth/callback")
	}

	useSSL, _ := strconv.ParseBool(getEnv("MINIO_USE_SSL", "false"))

	return &Config{
		Port:           getEnv("PORT", "8080"),
		DatabaseURL:    dbURL,
		GoogleClientID: getEnv("GOOGLE_CLIENT_ID", ""),
		GoogleSecret:   getEnv("GOOGLE_CLIENT_SECRET", ""),
		GoogleRedirect: googleRedirect,
		JWTSecret:      getEnv("JWT_SECRET", "secret"),
		UploadsDir:     getEnv("UPLOADS_DIR", "uploads"),
		BaseURL:        getEnv("BASE_URL", "http://localhost:8080"),

		MinioEndpoint:  getEnv("MINIO_ENDPOINT", ""),
		MinioAccessKey: getEnv("MINIO_ACCESS_KEY", ""),
		MinioSecretKey: getEnv("MINIO_SECRET_KEY", ""),
		MinioBucket:    getEnv("MINIO_BUCKET", "barangtidakdijual"),
		MinioRegion:    getEnv("MINIO_REGION", "us-east-1"),
		MinioUseSSL:    useSSL,
	}
}

func getEnv(key, fallback string) string {
	if value, ok := os.LookupEnv(key); ok {
		return value
	}
	return fallback
}

func InitDB(cfg *Config) {
	var err error
	DB, err = gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}
	DB.AutoMigrate(&models.User{}, &models.Post{}, &models.Like{}, &models.Comment{})
}
