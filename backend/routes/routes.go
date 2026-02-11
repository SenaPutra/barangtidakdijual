package routes

import (
	"time"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/controllers"
	"github.com/jules/barangtidakdijual/middleware"
)

func SetupRoutes(r *gin.Engine) {
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
			"time":   time.Now().Format(time.RFC3339),
		})
	})

	r.POST("/auth/register", controllers.Register)
	r.POST("/auth/login", controllers.Login)
	r.GET("/auth/google", controllers.GoogleLogin)
	r.GET("/auth/callback", controllers.GoogleCallback)
	r.POST("/auth/callback", controllers.GoogleCallback)

	r.GET("/posts", controllers.GetPosts)
	r.GET("/posts/:id", controllers.GetPostByID)

	r.GET("/leaderboard", controllers.GetLeaderboard)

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
