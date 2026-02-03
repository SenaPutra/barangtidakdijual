package controllers
import (
	"context"
	"fmt"
	"net/http"
	"path/filepath"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"github.com/minio/minio-go/v7"
)
func CreatePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	file, _ := c.FormFile("image")
	fileName := fmt.Sprintf("%s%s", uuid.New().String(), filepath.Ext(file.Filename))
	src, _ := file.Open()
	defer src.Close()
	cfg := config.LoadConfig()
	utils.MinioClient.PutObject(context.Background(), cfg.MinioBucket, fileName, src, file.Size, minio.PutObjectOptions{ContentType: file.Header.Get("Content-Type")})
	post := models.Post{Title: c.PostForm("title"), Description: c.PostForm("description"), ImageURL: fmt.Sprintf("http://%s/%s/%s", cfg.MinioEndpoint, cfg.MinioBucket, fileName), UserID: userID}
	config.DB.Create(&post)
	c.JSON(http.StatusCreated, post)
}
func GetPosts(c *gin.Context) {
	var posts []models.Post
	query := config.DB.Preload("User").Preload("Likes").Preload("Comments")
	if s := c.Query("search"); s != "" { query = query.Where("title LIKE ? OR description LIKE ?", "%"+s+"%", "%"+s+"%") }
	query.Order("created_at desc").Find(&posts)
	c.JSON(http.StatusOK, posts)
}
func GetPostByID(c *gin.Context) {
	var post models.Post
	config.DB.Preload("User").Preload("Likes").Preload("Comments.User").Preload("Comments.Replies.User").First(&post, c.Param("id"))
	c.JSON(http.StatusOK, post)
}
func DeletePost(c *gin.Context) {
	userID := c.MustGet("userID").(uint)
	var post models.Post
	if config.DB.First(&post, c.Param("id")).Error == nil && post.UserID == userID {
		config.DB.Delete(&post)
		c.JSON(http.StatusOK, gin.H{"message": "Deleted"})
	} else { c.JSON(http.StatusForbidden, gin.H{"error": "Forbidden"}) }
}
