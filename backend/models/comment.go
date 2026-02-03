package models
import (
	"time"
	"gorm.io/gorm"
)
type Comment struct {
	ID uint `gorm:"primaryKey" json:"id"`
	Content string `gorm:"not null" json:"content"`
	PostID uint `gorm:"not null" json:"post_id"`
	UserID uint `gorm:"not null" json:"user_id"`
	User User `json:"user"`
	ParentID *uint `json:"parent_id"`
	Replies []Comment `gorm:"foreignKey:ParentID" json:"replies"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`
}
