package controllers
import (
	"net/http"
	"strconv"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
)
func LikePost(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	config.DB.Create(&models.Like{UserID: uID, PostID: uint(pID)})
	c.JSON(http.StatusOK, gin.H{"message": "Liked"})
}
func UnlikePost(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	config.DB.Where("user_id = ? AND post_id = ?", uID, pID).Delete(&models.Like{})
	c.JSON(http.StatusOK, gin.H{"message": "Unliked"})
}
func AddComment(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	var in struct { Content string; ParentID *uint }
	c.ShouldBindJSON(&in)
	cmt := models.Comment{Content: in.Content, PostID: uint(pID), UserID: uID, ParentID: in.ParentID}
	config.DB.Create(&cmt)
	config.DB.Preload("User").First(&cmt, cmt.ID)
	c.JSON(http.StatusCreated, cmt)
}
