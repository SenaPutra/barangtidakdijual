package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"go.uber.org/zap"
)

func getFullImageURL(imagePath string) string {
	// With Base64 storage in DB, the imagePath IS the full data (data:image/...)
	return imagePath
}

func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	requestID, _ := c.Get("requestID")

	var input struct {
		Title       string `json:"title" binding:"required"`
		Description string `json:"description"`
		ImageBase64 string `json:"image" binding:"required"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		utils.Logger.Warn("CreatePost: Invalid input", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input: Title and Image are required"})
		return
	}

	post := models.Post{
		Title:       input.Title,
		Description: input.Description,
		ImageURL:    input.ImageBase64,
		UserID:      userID,
	}

	if err := config.DB.Create(&post).Error; err != nil {
		utils.Logger.Error("CreatePost: DB save failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save post to database"})
		return
	}

	utils.Logger.Info("CreatePost: Success (Base64)",
		zap.Any("request_id", requestID),
		zap.Uint("post_id", post.ID),
		zap.String("storage", "database_base64"),
	)
	c.JSON(http.StatusCreated, post)
}

func GetPosts(c *gin.Context) {
	requestID, _ := c.Get("requestID")
	var posts []models.Post
	query := config.DB.Preload("User").Preload("Likes").Preload("Comments")

	search := c.Query("search")
	if search != "" {
		searchTerm := "%" + search + "%"
		query = query.Joins("User").Where("posts.title ILIKE ? OR posts.description ILIKE ? OR \"User\".name ILIKE ?", searchTerm, searchTerm, searchTerm)
	}

	if err := query.Order("posts.created_at desc").Find(&posts).Error; err != nil {
		utils.Logger.Error("GetPosts: Failed to query DB", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch posts"})
		return
	}

	utils.Logger.Info("GetPosts: Fetched successfully",
		zap.Any("request_id", requestID),
		zap.Int("count", len(posts)),
		zap.String("search_term", search),
	)
	c.JSON(http.StatusOK, posts)
}

func GetPostByID(c *gin.Context) {
	var post models.Post
	if err := config.DB.Preload("User").Preload("Likes").Preload("Comments.User").Preload("Comments.Replies.User").First(&post, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	c.JSON(http.StatusOK, post)
}

func DeletePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	var post models.Post
	if err := config.DB.First(&post, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	if post.UserID != userID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You can only delete your own posts"})
		return
	}

	if err := config.DB.Delete(&post).Error; err != nil {
		requestID, _ := c.Get("requestID")
		utils.Logger.Error("DeletePost: Failed", zap.Any("request_id", requestID), zap.Error(err), zap.Uint("post_id", post.ID))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete post"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Post deleted successfully"})
}
