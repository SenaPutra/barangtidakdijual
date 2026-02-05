package controllers

import (
	"context"
	"fmt"
	"net/http"
	"path/filepath"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"github.com/minio/minio-go/v7"
	"go.uber.org/zap"
)

func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	requestID, _ := c.Get("requestID")

	file, err := c.FormFile("image")
	if err != nil {
		utils.Logger.Warn("CreatePost: Image missing", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": "Image is required"})
		return
	}

	fileName := fmt.Sprintf("%s%s", uuid.New().String(), filepath.Ext(file.Filename))
	src, err := file.Open()
	if err != nil {
		utils.Logger.Error("CreatePost: Failed to open file", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process image"})
		return
	}
	defer src.Close()

	cfg := config.LoadConfig()

	// Use a generous context timeout for the upload (5 minutes)
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Minute)
	defer cancel()

	_, err = utils.MinioClient.PutObject(ctx, cfg.MinioBucket, fileName, src, file.Size, minio.PutObjectOptions{
		ContentType: file.Header.Get("Content-Type"),
	})

	if err != nil {
		utils.Logger.Error("CreatePost: MinIO upload failed",
			zap.Any("request_id", requestID),
			zap.Error(err),
			zap.String("bucket", cfg.MinioBucket),
			zap.String("endpoint", cfg.MinioEndpoint),
		)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload image. Technical error: " + err.Error()})
		return
	}

	publicURL := cfg.MinioPublicURL
	if publicURL == "" {
		protocol := "http"
		if strings.ToLower(cfg.MinioUseSSL) == "true" {
			protocol = "https"
		}
		publicURL = fmt.Sprintf("%s://%s/%s", protocol, cfg.MinioEndpoint, cfg.MinioBucket)
	}
	imageURL := fmt.Sprintf("%s/%s", strings.TrimSuffix(publicURL, "/"), fileName)

	post := models.Post{
		Title:       c.PostForm("title"),
		Description: c.PostForm("description"),
		ImageURL:    imageURL,
		UserID:      userID,
	}

	if err := config.DB.Create(&post).Error; err != nil {
		utils.Logger.Error("CreatePost: DB save failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save post to database"})
		return
	}

	utils.Logger.Info("CreatePost: Success", zap.Any("request_id", requestID), zap.Uint("post_id", post.ID))
	c.JSON(http.StatusCreated, post)
}

func GetPosts(c *gin.Context) {
	var posts []models.Post
	query := config.DB.Preload("User").Preload("Likes").Preload("Comments")

	if s := c.Query("search"); s != "" {
		query = query.Where("title ILIKE ? OR description ILIKE ?", "%"+s+"%", "%"+s+"%")
	}

	if err := query.Order("created_at desc").Find(&posts).Error; err != nil {
		requestID, _ := c.Get("requestID")
		utils.Logger.Error("GetPosts: Failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch posts"})
		return
	}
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
