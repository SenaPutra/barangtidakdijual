package controllers

import (
	"context"
	"fmt"
	"net/http"
	"path/filepath"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"github.com/minio/minio-go/v7"
)

func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	file, err := c.FormFile("image")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Image is required"})
		return
	}

	fileName := fmt.Sprintf("%s%s", uuid.New().String(), filepath.Ext(file.Filename))
	src, err := file.Open()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to open image"})
		return
	}
	defer src.Close()

	cfg := config.LoadConfig()
	_, err = utils.MinioClient.PutObject(context.Background(), cfg.MinioBucket, fileName, src, file.Size, minio.PutObjectOptions{
		ContentType: file.Header.Get("Content-Type"),
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to upload to MinIO: " + err.Error()})
		return
	}

	// Construct public URL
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
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save post"})
		return
	}

	c.JSON(http.StatusCreated, post)
}

func GetPosts(c *gin.Context) {
	var posts []models.Post
	query := config.DB.Preload("User").Preload("Likes").Preload("Comments")

	if s := c.Query("search"); s != "" {
		query = query.Where("title ILIKE ? OR description ILIKE ?", "%"+s+"%", "%"+s+"%")
	}

	query.Order("created_at desc").Find(&posts)
	c.JSON(http.StatusOK, posts)
}

func GetPostByID(c *gin.Context) {
	var post models.Post
	if err := config.DB.Preload("User").Preload("Likes").Preload("Comments").Preload("Comments.User").Preload("Comments.Replies.User").First(&post, c.Param("id")).Error; err != nil {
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

	config.DB.Delete(&post)
	c.JSON(http.StatusOK, gin.H{"message": "Post deleted successfully"})
}
