# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: PostgreSQL dengan GORM.
- **Logging**: Zap Logger (Format JSON) dengan Request ID Tracing.
- **Authentication**: Google OAuth 2.0 (Auth Code Flow) & Email/Password.
- **Storage**: Local Storage (Served statically via `/uploads`).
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
   - **PENTING**: Jika menggunakan plugin React OAuth, tambahkan juga `postmessage` di whitelist jika diminta.
   - **WARNING**: Redirect URI di Google Console harus **SAMA PERSIS** dengan yang ada di Environment Variable (Check protocol `http` vs `https`).

---

## 🚀 Deployment (Render)

Project ini menggunakan **Local Storage**. Agar file tidak hilang saat deploy ulang:

1. **Persistent Disk**: Di Dashboard Render, tambahkan **Disk** ke service backend.
   - Name: `uploads-disk`
   - Mount Path: `/uploads`
2. **Environment Variables**:
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT` (atau `GOOGLE_REDIRECT_URL`)
   - `BASE_URL`: URL backend Anda (e.g., `https://barangtidakdijual-backend-v2.onrender.com`)
   - `JWT_SECRET`: String random untuk security.
   - `ALLOWED_ORIGINS`: Origins yang diizinkan (CORS).

Dibuat dengan ❤️ oleh Jules.
