package config
import (
	"fmt"
	"log"
	"github.com/jules/barangtidakdijual/models"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)
var DB *gorm.DB
func InitDB(cfg *Config) {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local", cfg.DBUser, cfg.DBPassword, cfg.DBHost, cfg.DBPort, cfg.DBName)
	var err error
	DB, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil { log.Fatalf("Failed to connect to DB: %v", err) }
	DB.AutoMigrate(&models.User{}, &models.Post{}, &models.Like{}, &models.Comment{})
}
