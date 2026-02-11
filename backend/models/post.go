package models

import (
	"time"
	"gorm.io/gorm"
)

type Post struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Title       string         `gorm:"not null" json:"title"`
	Description string         `json:"description"`
	ImageURL    string         `gorm:"type:text;not null" json:"image_url"`
	UserID      uint           `gorm:"not null" json:"user_id"`
	User        User           `json:"user"`
	Tags        []Tag          `gorm:"many2many:post_tags;" json:"tags"`
	Likes       []Like         `json:"likes"`
	Comments    []Comment      `json:"comments"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `gorm:"index" json:"-"`
}
