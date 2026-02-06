# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: PostgreSQL dengan GORM.
- **Logging**: Zap Logger (Format JSON) dengan Request ID Tracing.
- **Authentication**: Google OAuth 2.0 (Auth Code Flow) & Email/Password.
- **Storage**: Database-only (Images stored as Base64 strings). No external file storage required.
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

---

## 🔐 Konfigurasi Google Cloud Console

1. **Authorized JavaScript origins**:
   - `http://localhost:5173`
   - `https://barangtidakdijual-frontend-v2.onrender.com`
2. **Authorized redirect URIs**:
   - `http://localhost:8080/auth/callback`
   - `https://barangtidakdijual-backend-v2.onrender.com/auth/callback`

---

## 🚀 Deployment (Render)

Project ini menyimpan semua data, termasuk gambar (Base64), langsung di dalam **PostgreSQL**. Tidak diperlukan konfigurasi storage tambahan (MinIO atau Persistent Disk).

### Environment Variables
- `DATABASE_URL`: URL PostgreSQL Anda.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT`
- `BASE_URL`: URL backend Anda.
- `JWT_SECRET`: String random untuk security.

Dibuat dengan ❤️ oleh Jules.
