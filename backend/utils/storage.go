package utils

import (
	"context"
	"fmt"
	"mime/multipart"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"github.com/jules/barangtidakdijual/config"
	"go.uber.org/zap"
)

var MinioClient *minio.Client

func InitMinio(cfg *config.Config) {
	if cfg.MinioEndpoint == "" {
		Logger.Info("MinIO endpoint not configured, skipping MinIO initialization")
		return
	}

	var err error
	MinioClient, err = minio.New(cfg.MinioEndpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(cfg.MinioAccessKey, cfg.MinioSecretKey, ""),
		Secure: cfg.MinioUseSSL,
		Region: cfg.MinioRegion,
	})
	if err != nil {
		Logger.Error("Failed to initialize MinIO client", zap.Error(err))
		return
	}

	// Create bucket if it doesn't exist
	ctx := context.Background()
	exists, err := MinioClient.BucketExists(ctx, cfg.MinioBucket)
	if err != nil {
		Logger.Error("Failed to check if MinIO bucket exists", zap.Error(err))
		return
	}

	if !exists {
		err = MinioClient.MakeBucket(ctx, cfg.MinioBucket, minio.MakeBucketOptions{Region: cfg.MinioRegion})
		if err != nil {
			Logger.Error("Failed to create MinIO bucket", zap.Error(err))
			return
		}

		// Set public policy for the bucket
		policy := fmt.Sprintf(`{"Version":"2012-10-17","Statement":[{"Action":["s3:GetObject"],"Effect":"Allow","Principal":{"AWS":["*"]},"Resource":["arn:aws:s3:::%s/*"],"Sid":"PublicRead"}]}`, cfg.MinioBucket)
		err = MinioClient.SetBucketPolicy(ctx, cfg.MinioBucket, policy)
		if err != nil {
			Logger.Warn("Failed to set public policy on MinIO bucket", zap.Error(err))
		}

		Logger.Info("Created MinIO bucket", zap.String("bucket", cfg.MinioBucket))
	} else {
		Logger.Info("MinIO bucket already exists", zap.String("bucket", cfg.MinioBucket))
	}
}

func UploadToMinio(file *multipart.FileHeader) (string, error) {
	if MinioClient == nil {
		return "", fmt.Errorf("MinIO client not initialized")
	}

	cfg := config.LoadConfig()
	ctx := context.Background()

	src, err := file.Open()
	if err != nil {
		return "", err
	}
	defer src.Close()

	fileName := fmt.Sprintf("%s%s", uuid.New().String(), filepath.Ext(file.Filename))
	contentType := file.Header.Get("Content-Type")

	_, err = MinioClient.PutObject(ctx, cfg.MinioBucket, fileName, src, file.Size, minio.PutObjectOptions{
		ContentType: contentType,
	})
	if err != nil {
		return "", err
	}

	// Construct public URL
	var baseURL string
	if !strings.HasPrefix(cfg.MinioEndpoint, "http") {
		if cfg.MinioUseSSL {
			baseURL = "https://" + cfg.MinioEndpoint
		} else {
			baseURL = "http://" + cfg.MinioEndpoint
		}
	} else {
		baseURL = cfg.MinioEndpoint
	}

	// Ensure baseURL doesn't have a trailing slash
	baseURL = strings.TrimSuffix(baseURL, "/")

	return fmt.Sprintf("%s/%s/%s", baseURL, cfg.MinioBucket, fileName), nil
}

func IsMinioEnabled() bool {
	return MinioClient != nil
}
