package main

import (
	"fmt"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/config"
	"github.com/jules/barangtidakdijual/controllers"
	"github.com/jules/barangtidakdijual/middleware"
	"github.com/jules/barangtidakdijual/routes"
	"github.com/jules/barangtidakdijual/utils"
)

func main() {
	cfg := config.LoadConfig()
	utils.InitLogger()
	defer utils.Logger.Sync()

	config.InitDB(cfg)
	utils.InitMinio(cfg)
	controllers.InitAuth(cfg)

	r := gin.New()

	r.Use(gin.Recovery())

	// CORS MUST BE FIRST
	r.Use(cors.New(cors.Config{
		AllowOriginFunc: func(origin string) bool {
			return true
		},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Requested-With"},
		AllowCredentials: true,
		MaxAge:           86400,
	}))

	// CUSTOM LOGGER TO LOG EVERYTHING
	r.Use(func(c *gin.Context) {
		fmt.Printf("Incoming Request: %s %s from %s\n", c.Request.Method, c.Request.URL.Path, c.Request.Header.Get("Origin"))
		c.Next()
		fmt.Printf("Outgoing Response: %d\n", c.Writer.Status())
	})

	r.Use(middleware.LoggerMiddleware())

	routes.SetupRoutes(r)

	fmt.Println("Server starting on port " + cfg.Port)
	r.Run(":" + cfg.Port)
}
