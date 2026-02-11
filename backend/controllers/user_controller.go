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
	Tier      string `json:"tier"`
}

func GetLeaderboard(c *gin.Context) {
	type Result struct {
		ID        uint
		Name      string
		Picture   string
		Count     int64
	}
	var results []Result
	config.DB.Table("users").
		Select("users.id, users.name, users.picture, count(posts.id) as count").
		Joins("left join posts on posts.user_id = users.id").
		Where("users.deleted_at is null").
		Group("users.id").
		Order("count desc").
		Scan(&results)

	leaderboard := make([]LeaderboardEntry, 0)
	for _, r := range results {
		leaderboard = append(leaderboard, LeaderboardEntry{
			ID:        r.ID,
			Name:      r.Name,
			Picture:   r.Picture,
			PostCount: r.Count,
			Tier:      models.GetUserTier(r.Count),
		})
	}

	c.JSON(http.StatusOK, leaderboard)
}
