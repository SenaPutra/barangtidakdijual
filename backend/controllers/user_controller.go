package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
)

type LeaderboardEntry struct {
	ID        uint   `json:"id"`
	Name      string `json:"name"`
	Picture   string `json:"picture"`
	PostCount int64  `json:"post_count"`
	LikeCount int64  `json:"like_count"`
	Tier      string `json:"tier"`
}

func GetLeaderboard(c *gin.Context) {
	sortBy := c.Query("sort") // "posts" or "likes"
	if sortBy == "" {
		sortBy = "posts"
	}

	type Result struct {
		ID        uint
		Name      string
		Picture   string
		PostCount int64
		LikeCount int64
	}
	var results []Result

	query := config.DB.Table("users").
		Select("users.id, users.name, users.picture, COUNT(DISTINCT posts.id) as post_count, COUNT(likes.id) as like_count").
		Joins("LEFT JOIN posts ON posts.user_id = users.id").
		Joins("LEFT JOIN likes ON likes.post_id = posts.id").
		Where("users.deleted_at is null").
		Group("users.id")

	if sortBy == "likes" {
		query = query.Order("like_count DESC, post_count DESC")
	} else {
		query = query.Order("post_count DESC, like_count DESC")
	}

	if err := query.Scan(&results).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch leaderboard"})
		return
	}

	leaderboard := make([]LeaderboardEntry, 0)
	for _, r := range results {
		leaderboard = append(leaderboard, LeaderboardEntry{
			ID:        r.ID,
			Name:      r.Name,
			Picture:   r.Picture,
			PostCount: r.PostCount,
			LikeCount: r.LikeCount,
			Tier:      models.GetUserTier(r.PostCount),
		})
	}

	c.JSON(http.StatusOK, leaderboard)
}
