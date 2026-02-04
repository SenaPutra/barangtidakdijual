package main

import (
	"os"
	"strings"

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

	r := gin.Default()
	r.Use(middleware.LoggerMiddleware())

	allowedOrigins := []string{
		"http://localhost:5173",
		"https://barangtidakdijual-frontend-v2.onrender.com",
	}
	if envOrigins := os.Getenv("ALLOWED_ORIGINS"); envOrigins != "" {
		allowedOrigins = append(allowedOrigins, strings.Split(envOrigins, ",")...)
	}

	r.Use(cors.New(cors.Config{
		AllowOrigins:     allowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		AllowCredentials: true,
	}))

	routes.SetupRoutes(r)

	r.Run(":" + cfg.Port)
}
