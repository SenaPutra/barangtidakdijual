package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/models"
	"github.com/jules/barangtidakdijual/utils"
	"go.uber.org/zap"
)

func LikePost(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	requestID, _ := c.Get("requestID")

	like := models.Like{UserID: uID, PostID: uint(pID)}
	if err := config.DB.Create(&like).Error; err != nil {
		utils.Logger.Error("LikePost: Failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to like post"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Liked"})
}

func UnlikePost(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	requestID, _ := c.Get("requestID")

	if err := config.DB.Where("user_id = ? AND post_id = ?", uID, pID).Delete(&models.Like{}).Error; err != nil {
		utils.Logger.Error("UnlikePost: Failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to unlike post"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Unliked"})
}

func AddComment(c *gin.Context) {
	uID := c.MustGet("userID").(uint)
	pID, _ := strconv.ParseUint(c.Param("id"), 10, 32)
	requestID, _ := c.Get("requestID")

	var in struct {
		Content  string `json:"content" binding:"required"`
		ParentID *uint  `json:"parent_id"`
	}
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	cmt := models.Comment{
		Content:  in.Content,
		PostID:   uint(pID),
		UserID:   uID,
		ParentID: in.ParentID,
	}

	if err := config.DB.Create(&cmt).Error; err != nil {
		utils.Logger.Error("AddComment: Create failed", zap.Any("request_id", requestID), zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to add comment"})
		return
	}

	if err := config.DB.Preload("User").First(&cmt, cmt.ID).Error; err != nil {
		utils.Logger.Error("AddComment: Preload failed", zap.Any("request_id", requestID), zap.Error(err))
	}

	c.JSON(http.StatusCreated, cmt)
}
