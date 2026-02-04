package utils

import (
	"context"
	"fmt"
	"log"
	"strconv"
	"strings"

	"github.com/jules/barangtidakdijual/config"
	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"go.uber.org/zap"
)

var MinioClient *minio.Client

func InitMinio(cfg *config.Config) {
	useSSL, _ := strconv.ParseBool(cfg.MinioUseSSL)
	var err error

	MinioClient, err = minio.New(cfg.MinioEndpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(cfg.MinioAccessKey, cfg.MinioSecretKey, ""),
		Secure: useSSL,
	})
	if err != nil {
		log.Fatalf("MinIO init failed: %v", err)
	}

	ctx := context.Background()
	exists, err := MinioClient.BucketExists(ctx, cfg.MinioBucket)
	if err != nil {
		Logger.Warn("MinIO: Failed to check bucket existence", zap.Error(err), zap.String("bucket", cfg.MinioBucket))
	}

	if !exists {
		err = MinioClient.MakeBucket(ctx, cfg.MinioBucket, minio.MakeBucketOptions{})
		if err != nil {
			if !strings.Contains(err.Error(), "Your previous request to create the named bucket succeeded") {
				Logger.Error("MinIO: Failed to create bucket", zap.Error(err), zap.String("bucket", cfg.MinioBucket))
			}
		} else {
			Logger.Info("MinIO: Bucket created successfully", zap.String("bucket", cfg.MinioBucket))
		}
	}

	// Set public read policy
	policy := fmt.Sprintf(`{"Version":"2012-10-17","Statement":[{"Action":["s3:GetObject"],"Effect":"Allow","Principal":{"AWS":["*"]},"Resource":["arn:aws:s3:::%s/*"],"Sid":"PublicRead"}]}`, cfg.MinioBucket)
	err = MinioClient.SetBucketPolicy(ctx, cfg.MinioBucket, policy)
	if err != nil {
		Logger.Warn("MinIO: Failed to set bucket policy", zap.Error(err))
	} else {
		Logger.Info("MinIO: Public read policy set")
	}
}
