package models
import "time"
type Like struct {
	ID uint `gorm:"primaryKey" json:"id"`
	PostID uint `gorm:"uniqueIndex:idx_user_post;not null" json:"post_id"`
	UserID uint `gorm:"uniqueIndex:idx_user_post;not null" json:"user_id"`
	CreatedAt time.Time `json:"created_at"`
}
