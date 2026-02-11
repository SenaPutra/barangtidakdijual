package controllers

import (
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"go.uber.org/zap"
)

func getFullImageURL(imagePath string) string {
	return imagePath
}

func populateUserTiers(posts []models.Post) {
	for i := range posts {
		var count int64
		config.DB.Model(&models.Post{}).Where("user_id = ?", posts[i].UserID).Count(&count)
		posts[i].User.PostCount = count
		posts[i].User.Tier = models.GetUserTier(count)
	}
}

func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	requestID, _ := c.Get("requestID")

	var input struct {
		Title       string   `json:"title" binding:"required"`
		Description string   `json:"description"`
		ImageBase64 string   `json:"image" binding:"required"`
		Tags        []string `json:"tags"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		utils.Logger.Warn("CreatePost: Invalid input", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid input: Title and Image are required"})
		return
	}

	// Handle Tags
	var tags []models.Tag
	for _, tagName := range input.Tags {
		tagName = strings.TrimSpace(strings.ToLower(tagName))
		if tagName == "" {
			continue
		}
		var tag models.Tag
		config.DB.Where("name = ?", tagName).FirstOrCreate(&tag, models.Tag{Name: tagName})
		tags = append(tags, tag)
	}

	post := models.Post{
		Title:       input.Title,
		Description: input.Description,
		ImageURL:    input.ImageBase64,
		UserID:      userID,
		Tags:        tags,
	}

	if err := config.DB.Create(&post).Error; err != nil {
		utils.Logger.Error("CreatePost: DB save failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save post to database"})
		return
	}

	utils.Logger.Info("CreatePost: Success (Base64 + Tags)",
		zap.Any("request_id", requestID),
		zap.Uint("post_id", post.ID),
	)

	// Preload tags and user for response
	config.DB.Preload("User").Preload("Tags").First(&post, post.ID)

	var count int64
	config.DB.Model(&models.Post{}).Where("user_id = ?", post.UserID).Count(&count)
	post.User.PostCount = count
	post.User.Tier = models.GetUserTier(count)

	c.JSON(http.StatusCreated, post)
}

func GetPosts(c *gin.Context) {
	requestID, _ := c.Get("requestID")
	var posts []models.Post

	sortBy := c.Query("sort") // "newest" or "likes"
	search := c.Query("search")

	query := config.DB.Preload("User").Preload("Likes").Preload("Comments").Preload("Tags")

	if search != "" {
		searchTerm := "%" + search + "%"
		query = query.Joins("User").
			Joins("LEFT JOIN post_tags ON post_tags.post_id = posts.id").
			Joins("LEFT JOIN tags ON tags.id = post_tags.tag_id").
			Where("posts.title ILIKE ? OR posts.description ILIKE ? OR \"User\".name ILIKE ? OR tags.name ILIKE ?",
				searchTerm, searchTerm, searchTerm, searchTerm).
			Group("posts.id")
	}

	if sortBy == "likes" {
		// Join with likes to order by count
		// Note: we need to handle the case where search also joined/grouped
		// GORM might be tricky here, let's use a subquery or join carefully
		query = query.Select("posts.*, COUNT(likes.id) as likes_count").
			Joins("LEFT JOIN likes ON likes.post_id = posts.id").
			Group("posts.id").
			Order("likes_count DESC, posts.created_at DESC")
	} else {
		query = query.Order("posts.created_at DESC")
	}

	if err := query.Find(&posts).Error; err != nil {
		utils.Logger.Error("GetPosts: Failed to query DB", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch posts"})
		return
	}

	populateUserTiers(posts)

	utils.Logger.Info("GetPosts: Fetched successfully",
		zap.Any("request_id", requestID),
		zap.Int("count", len(posts)),
		zap.String("search_term", search),
		zap.String("sort_by", sortBy),
	)
	c.JSON(http.StatusOK, posts)
}

func GetPostByID(c *gin.Context) {
	var post models.Post
	if err := config.DB.Preload("User").Preload("Likes").Preload("Comments.User").Preload("Comments.Replies.User").Preload("Tags").First(&post, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	var count int64
	config.DB.Model(&models.Post{}).Where("user_id = ?", post.UserID).Count(&count)
	post.User.PostCount = count
	post.User.Tier = models.GetUserTier(count)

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
