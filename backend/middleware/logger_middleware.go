package middleware
import (
	"time"
	"github.com/gin-gonic/gin"
	"github.com/jules/barangtidakdijual/utils"
	"go.uber.org/zap"
)
func LoggerMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		start := time.Now()
		c.Next()
		utils.Logger.Info("Request", zap.Int("status", c.Writer.Status()), zap.String("method", c.Request.Method), zap.String("path", c.Request.URL.Path), zap.Duration("latency", time.Since(start)))
	}
}
