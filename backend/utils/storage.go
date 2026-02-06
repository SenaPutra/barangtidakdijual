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
	// Masking secret key for logs
	maskedSecret := ""
	if len(cfg.MinioSecretKey) > 4 {
		maskedSecret = cfg.MinioSecretKey[:4] + "********"
	} else if cfg.MinioSecretKey != "" {
		maskedSecret = "********"
	}

	Logger.Info("DEBUG: MinIO Configuration Loaded",
		zap.String("endpoint_raw", cfg.MinioEndpoint),
		zap.String("access_key", cfg.MinioAccessKey),
		zap.String("secret_key_masked", maskedSecret),
		zap.String("bucket", cfg.MinioBucket),
		zap.String("region", cfg.MinioRegion),
		zap.Bool("use_ssl", cfg.MinioUseSSL),
	)

	if cfg.MinioEndpoint == "" {
		Logger.Info("MinIO endpoint not configured, skipping MinIO initialization. Falling back to Local Storage.")
		return
	}

	// Strip protocol from endpoint if present
	endpoint := cfg.MinioEndpoint
	endpoint = strings.TrimPrefix(endpoint, "http://")
	endpoint = strings.TrimPrefix(endpoint, "https://")
	endpoint = strings.Split(endpoint, "/")[0] // Ensure no path is included

	Logger.Info("Attempting to initialize MinIO client",
		zap.String("processed_endpoint", endpoint),
	)

	var err error
	MinioClient, err = minio.New(endpoint, &minio.Options{
		Creds:  credentials.NewStaticV4(cfg.MinioAccessKey, cfg.MinioSecretKey, ""),
		Secure: cfg.MinioUseSSL,
		Region: cfg.MinioRegion,
	})
	if err != nil {
		Logger.Error("Failed to initialize MinIO client instance", zap.Error(err))
		MinioClient = nil
		return
	}

	// Verify connectivity by checking if bucket exists
	ctx := context.Background()
	exists, err := MinioClient.BucketExists(ctx, cfg.MinioBucket)
	if err != nil {
		Logger.Error("Failed to connect to MinIO / Verify bucket existence",
			zap.Error(err),
			zap.String("endpoint", endpoint),
		)
		Logger.Warn("MinIO connection failed. Disabling MinIO for this session and falling back to Local Storage.")
		MinioClient = nil
		return
	}

	if !exists {
		Logger.Info("MinIO bucket does not exist. Attempting to create...", zap.String("bucket", cfg.MinioBucket))
		err = MinioClient.MakeBucket(ctx, cfg.MinioBucket, minio.MakeBucketOptions{Region: cfg.MinioRegion})
		if err != nil {
			Logger.Error("Failed to create MinIO bucket", zap.Error(err))
			MinioClient = nil
			return
		}

		// Set public policy for the bucket
		policy := fmt.Sprintf(`{"Version":"2012-10-17","Statement":[{"Action":["s3:GetObject"],"Effect":"Allow","Principal":{"AWS":["*"]},"Resource":["arn:aws:s3:::%s/*"],"Sid":"PublicRead"}]}`, cfg.MinioBucket)
		err = MinioClient.SetBucketPolicy(ctx, cfg.MinioBucket, policy)
		if err != nil {
			Logger.Warn("Failed to set public policy on MinIO bucket. Images might not be publicly accessible.", zap.Error(err))
		}

		Logger.Info("Successfully created MinIO bucket", zap.String("bucket", cfg.MinioBucket))
	} else {
		Logger.Info("Successfully connected to MinIO", zap.String("bucket", cfg.MinioBucket))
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

	// Construct public URL for client consumption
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

	baseURL = strings.TrimSuffix(baseURL, "/")

	return fmt.Sprintf("%s/%s/%s", baseURL, cfg.MinioBucket, fileName), nil
}

func IsMinioEnabled() bool {
	return MinioClient != nil
}
