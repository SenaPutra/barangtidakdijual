package models

import (
	"time"
	"gorm.io/gorm"
)

type User struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	Email     string         `gorm:"unique;not null" json:"email"`
	Name      string         `json:"name"`
	Picture   string         `json:"picture"`
	GoogleID  *string        `gorm:"unique" json:"google_id"`
	Password  string         `json:"-"`
	PostCount int64          `gorm:"-" json:"post_count"`
	Tier      string         `gorm:"-" json:"tier"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}

func GetUserTier(count int64) string {
	switch {
	case count == 0:
		return "Lurking Legend"
	case count <= 5:
		return "Masterpiece Creator (Intern)"
	case count <= 15:
		return "Professional Clutterist"
	case count <= 30:
		return "Masterpiece Creator (The Real Deal)"
	case count <= 50:
		return "High Priest of Unsellables"
	default:
		return "GOD-TIER MASTERPIECE OVERLORD"
	}
}
