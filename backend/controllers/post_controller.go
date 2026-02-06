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
		cfg := config.LoadConfig()
		if strings.Contains(imagePath, "localhost:8080") && !strings.Contains(cfg.BaseURL, "localhost:8080") {
			baseURL := strings.TrimSuffix(cfg.BaseURL, "/")
			return strings.Replace(imagePath, "http://localhost:8080", baseURL, 1)
		}
		return imagePath
	}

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

	post.ImageURL = getFullImageURL(post.ImageURL)
	utils.Logger.Info("CreatePost: Success",
		zap.Any("request_id", requestID),
		zap.Uint("post_id", post.ID),
		zap.String("storage", func() string { if utils.IsMinioEnabled() { return "minio" }; return "local" }()),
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

	for i := range posts {
		posts[i].ImageURL = getFullImageURL(posts[i].ImageURL)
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
