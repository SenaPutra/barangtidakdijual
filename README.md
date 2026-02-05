# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: PostgreSQL dengan GORM.
- **Logging**: Zap Logger (Format JSON) dengan Request ID Tracing.
- **Authentication**: Google OAuth 2.0 (Auth Code Flow) & Email/Password.
- **Storage**: MinIO / S3 compatible storage (Recommended for Render persistence) with local fallback.
- **Diagnostics**: `/health` endpoint dan Request ID di setiap log.

### Frontend (React + Vite)
- **Pinterest Layout**: Masonry grid responsif.
- **UI/UX**: Tailwind CSS v4 & Framer Motion.
- **Dark Mode**: Support tema Gelap & Terang (Sangat kontras).
- **Loading State**: Spinning loaders untuk visual feedback.
- **Interaksi**: Like & Comment (Login required trigger).

---

## 🛠 API Samples (CURL)

### 1. Register User
```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "Jules", "email": "jules@example.com", "password": "password123"}'
```

### 2. Login User
```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jules@example.com", "password": "password123"}'
```

### 3. Get All Posts
```bash
curl -X GET http://localhost:8080/posts
```

---

## 🔐 Konfigurasi Google Cloud Console

1. **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `https://barangtidakdijual-frontend-v2.onrender.com`
2. **Authorized redirect URIs**:
   - `http://localhost:8080/auth/callback`
   - `https://barangtidakdijual-backend-v2.onrender.com/auth/callback`

---

## 🚀 Deployment (Render & Storage)

Project ini mendukung **MinIO / S3** untuk penyimpanan gambar yang persisten.

### 1. MinIO / S3 Storage (Recommended)
Set environment variables berikut agar gambar tidak hilang saat redeploy:
- `MINIO_ENDPOINT`: URL endpoint (e.g., `s3.amazonaws.com` atau endpoint MinIO Anda).
- `MINIO_ACCESS_KEY`: Access key Anda.
- `MINIO_SECRET_KEY`: Secret key Anda.
- `MINIO_BUCKET`: Nama bucket (default: `barangtidakdijual`).
- `MINIO_REGION`: Region bucket (e.g., `us-east-1`).
- `MINIO_USE_SSL`: `true` jika menggunakan HTTPS.

### 2. Local Storage (Fallback)
Jika environment variable MinIO tidak diset, sistem akan menggunakan local storage.
**PENTING**: Di Dashboard Render, Anda harus menambahkan **Disk** ke service backend.
- Name: `uploads-disk`
- Mount Path: `/app/uploads` (Sesuaikan dengan `UPLOADS_DIR`)

### 3. General Environment Variables
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT`
- `BASE_URL`: URL backend Anda (e.g., `https://backend.onrender.com`)
- `JWT_SECRET`: String random untuk security.

Dibuat dengan ❤️ oleh Jules.
