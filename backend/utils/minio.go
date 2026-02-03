package utils
import (
	"context"
	"log"
	"strconv"
	"github.com/jules/barangtidakdijual/config"
	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
)
var MinioClient *minio.Client
func InitMinio(cfg *config.Config) {
	useSSL, _ := strconv.ParseBool(cfg.MinioUseSSL)
	var err error
	MinioClient, err = minio.New(cfg.MinioEndpoint, &minio.Options{
		Creds: credentials.NewStaticV4(cfg.MinioAccessKey, cfg.MinioSecretKey, ""),
		Secure: useSSL,
	})
	if err != nil { log.Fatalf("MinIO init failed: %v", err) }
	exists, _ := MinioClient.BucketExists(context.Background(), cfg.MinioBucket)
	if !exists { MinioClient.MakeBucket(context.Background(), cfg.MinioBucket, minio.MakeBucketOptions{}) }
}
