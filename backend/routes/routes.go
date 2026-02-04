package routes

import (
	"context"
	"time"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/controllers"
	"github.com/jules/barangtidakdijual/middleware"
	"github.com/jules/barangtidakdijual/utils"
)

func SetupRoutes(r *gin.Engine) {
	r.GET("/health", func(c *gin.Context) {
		status := "ok"
		minioStatus := "connected"

		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()

		cfg := config.LoadConfig()
		exists, err := utils.MinioClient.BucketExists(ctx, cfg.MinioBucket)
		if err != nil {
			minioStatus = "error: " + err.Error()
			status = "degraded"
		} else if !exists {
			minioStatus = "bucket not found"
			status = "degraded"
		}

		c.JSON(200, gin.H{
			"status": status,
			"minio": minioStatus,
			"time": time.Now().Format(time.RFC3339),
		})
	})

	r.POST("/auth/register", controllers.Register)
	r.POST("/auth/login", controllers.Login)
	r.GET("/auth/google", controllers.GoogleLogin)
	r.GET("/auth/callback", controllers.GoogleCallback)
	r.POST("/auth/callback", controllers.GoogleCallback)

	r.GET("/posts", controllers.GetPosts)
	r.GET("/posts/:id", controllers.GetPostByID)

	p := r.Group("/")
	p.Use(middleware.AuthMiddleware())
	{
		p.POST("/posts", controllers.CreatePost)
		p.DELETE("/posts/:id", controllers.DeletePost)
		p.POST("/posts/:id/like", controllers.LikePost)
		p.POST("/posts/:id/unlike", controllers.UnlikePost)
		p.POST("/posts/:id/comments", controllers.AddComment)
	}
}
