package main

import (
	"fmt"
	"os"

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
	utils.InitJWT(cfg)
	controllers.InitAuth(cfg)

	// Ensure uploads directory exists
	if _, err := os.Stat(cfg.UploadsDir); os.IsNotExist(err) {
		err := os.MkdirAll(cfg.UploadsDir, 0755)
		if err != nil {
			fmt.Printf("Failed to create uploads directory: %v\n", err)
		}
	}

	r := gin.New()

	r.Use(gin.Recovery())

	// CORS MUST BE FIRST
	r.Use(cors.New(cors.Config{
		AllowOriginFunc: func(origin string) bool {
			return true
		},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization", "X-Requested-With", "X-Request-ID"},
		ExposeHeaders:    []string{"X-Request-ID"},
		AllowCredentials: true,
		MaxAge:           86400,
	}))

	// Structured Logger with Request ID
	r.Use(middleware.LoggerMiddleware())

	// Serve static files from uploads directory
	r.Static("/"+cfg.UploadsDir, "./"+cfg.UploadsDir)

	routes.SetupRoutes(r)

	fmt.Println("Server starting on port " + cfg.Port)
	r.Run(":" + cfg.Port)
}
