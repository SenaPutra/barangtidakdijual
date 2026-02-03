package config
import (
	"fmt"
	"log"
	"os"
	"github.com/jules/barangtidakdijual/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)
var DB *gorm.DB
func InitDB(cfg *Config) {
	var dsn string
	// Check if DATABASE_URL is provided (Render)
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL != "" {
		dsn = dbURL
	} else {
		dsn = fmt.Sprintf("host=%s user=%s password=%s dbname=%s port=%s sslmode=disable",
			cfg.DBHost, cfg.DBUser, cfg.DBPassword, cfg.DBName, cfg.DBPort)
	}

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil { log.Fatalf("Failed to connect to DB: %v", err) }
	DB.AutoMigrate(&models.User{}, &models.Post{}, &models.Like{}, &models.Comment{})
}
