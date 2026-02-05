package controllers

import (
	"fmt"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"go.uber.org/zap"
)

func getFullImageURL(imagePath string) string {
	if strings.HasPrefix(imagePath, "http") {
		// If it's already an absolute URL (MinIO or legacy absolute path)
		cfg := config.LoadConfig()

		// Fix localhost if needed (for dev environment transitions)
		if strings.Contains(imagePath, "localhost:8080") && !strings.Contains(cfg.BaseURL, "localhost:8080") {
			baseURL := strings.TrimSuffix(cfg.BaseURL, "/")
			return strings.Replace(imagePath, "http://localhost:8080", baseURL, 1)
		}
		return imagePath
	}

	// Construct absolute URL from relative path (Local storage)
	cfg := config.LoadConfig()
	baseURL := strings.TrimSuffix(cfg.BaseURL, "/")
	return fmt.Sprintf("%s/%s", baseURL, imagePath)
}

func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	requestID, _ := c.Get("requestID")

	file, err := c.FormFile("image")
	if err != nil {
		utils.Logger.Warn("CreatePost: Image missing", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Image is required"})
		return
	}

	var dbImagePath string

	if utils.IsMinioEnabled() {
		// Upload to MinIO
		url, err := utils.UploadToMinio(file)
		if err != nil {
			utils.Logger.Error("CreatePost: MinIO upload failed",
				zap.Any("request_id", requestID),
				zap.Error(err),
			)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload image to cloud storage"})
			return
		}
		dbImagePath = url
	} else {
		// Fallback to local storage
		cfg := config.LoadConfig()
		fileName := fmt.Sprintf("%s%s", uuid.New().String(), filepath.Ext(file.Filename))
		relativeDir := cfg.UploadsDir
		filePath := filepath.Join(relativeDir, fileName)

		if err := c.SaveUploadedFile(file, filePath); err != nil {
			utils.Logger.Error("CreatePost: Local save failed",
				zap.Any("request_id", requestID),
				zap.Error(err),
				zap.String("file_path", filePath),
			)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save image locally"})
			return
		}
		dbImagePath = fmt.Sprintf("%s/%s", relativeDir, fileName)
	}

	post := models.Post{
		Title:       c.PostForm("title"),
		Description: c.PostForm("description"),
		ImageURL:    dbImagePath,
		UserID:      userID,
	}

	if err := config.DB.Create(&post).Error; err != nil {
		utils.Logger.Error("CreatePost: DB save failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save post to database"})
		return
	}

	// Return with full URL
	post.ImageURL = getFullImageURL(post.ImageURL)
	utils.Logger.Info("CreatePost: Success", zap.Any("request_id", requestID), zap.Uint("post_id", post.ID))
	c.JSON(http.StatusCreated, post)
}

func GetPosts(c *gin.Context) {
	var posts []models.Post
	query := config.DB.Preload("User").Preload("Likes").Preload("Comments")

	if s := c.Query("search"); s != "" {
		searchTerm := "%" + s + "%"
		query = query.Joins("User").Where("posts.title ILIKE ? OR posts.description ILIKE ? OR \"User\".name ILIKE ?", searchTerm, searchTerm, searchTerm)
	}

	if err := query.Order("posts.created_at desc").Find(&posts).Error; err != nil {
		requestID, _ := c.Get("requestID")
		utils.Logger.Error("GetPosts: Failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch posts"})
		return
	}

	for i := range posts {
		posts[i].ImageURL = getFullImageURL(posts[i].ImageURL)
	}

	c.JSON(http.StatusOK, posts)
}

func GetPostByID(c *gin.Context) {
	var post models.Post
	if err := config.DB.Preload("User").Preload("Likes").Preload("Comments.User").Preload("Comments.Replies.User").First(&post, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Post not found"})
		return
	}

	post.ImageURL = getFullImageURL(post.ImageURL)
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
