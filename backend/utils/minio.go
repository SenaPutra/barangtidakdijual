package utils

import (
	"context"
	"fmt"
	"log"
	"net"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jules/barangtidakdijual/config"
	"github.com/minio/minio-go/v7"
	"github.com/minio/minio-go/v7/pkg/credentials"
	"go.uber.org/zap"
)

var MinioClient *minio.Client

func InitMinio(cfg *config.Config) {
	useSSL, _ := strconv.ParseBool(cfg.MinioUseSSL)

	// Highly aggressive timeouts to handle slow/unstable connections
	transport := &http.Transport{
		Proxy: http.ProxyFromEnvironment,
		DialContext: (&net.Dialer{
			Timeout:   60 * time.Second, // 1 minute to establish connection
			KeepAlive: 30 * time.Second,
		}).DialContext,
		MaxIdleConns:          100,
		IdleConnTimeout:       90 * time.Second,
		TLSHandshakeTimeout:   30 * time.Second, // 30 seconds for TLS
		ExpectContinueTimeout: 1 * time.Second,
	}

	var err error
	MinioClient, err = minio.New(cfg.MinioEndpoint, &minio.Options{
		Creds:     credentials.NewStaticV4(cfg.MinioAccessKey, cfg.MinioSecretKey, ""),
		Secure:    useSSL,
		Transport: transport,
	})

	if err != nil {
		log.Fatalf("MinIO init failed: %v", err)
	}

	// Health check on init with 30s timeout
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	exists, err := MinioClient.BucketExists(ctx, cfg.MinioBucket)
	if err != nil {
		Logger.Error("MinIO: Bucket check failed during init",
			zap.Error(err),
			zap.String("bucket", cfg.MinioBucket),
			zap.String("endpoint", cfg.MinioEndpoint),
		)
	} else if !exists {
		err = MinioClient.MakeBucket(ctx, cfg.MinioBucket, minio.MakeBucketOptions{})
		if err != nil {
			if !strings.Contains(err.Error(), "Your previous request to create the named bucket succeeded") {
				Logger.Error("MinIO: Failed to create bucket", zap.Error(err), zap.String("bucket", cfg.MinioBucket))
			}
		} else {
			Logger.Info("MinIO: Bucket created successfully", zap.String("bucket", cfg.MinioBucket))
		}
	} else {
		Logger.Info("MinIO: Bucket already exists and is reachable", zap.String("bucket", cfg.MinioBucket))
	}

	// Set public read policy
	policy := fmt.Sprintf(`{"Version":"2012-10-17","Statement":[{"Action":["s3:GetObject"],"Effect":"Allow","Principal":{"AWS":["*"]},"Resource":["arn:aws:s3:::%s/*"],"Sid":"PublicRead"}]}`, cfg.MinioBucket)
	err = MinioClient.SetBucketPolicy(ctx, cfg.MinioBucket, policy)
	if err != nil {
		Logger.Warn("MinIO: Failed to set bucket policy", zap.Error(err))
	}
}
