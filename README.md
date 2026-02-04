# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: PostgreSQL dengan GORM.
- **Logging**: Zap Logger (Format JSON) dengan Request ID Tracing.
- **Authentication**: Google OAuth 2.0 (Auth Code Flow) & Email/Password.
- **Storage**: Integrasi MinIO dengan Public Read Policy.
- **Diagnostics**: `/health` endpoint dan Request ID di setiap log.

### Frontend (React + Vite)
- **Pinterest Layout**: Masonry grid responsif.
- **UI/UX**: Tailwind CSS v4 & Framer Motion.
- **Dark Mode**: Support tema Gelap & Terang.
- **Shimmer Loading**: Visual feedback saat proses loading API.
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

### 4. Create Post (Need Token)
```bash
curl -X POST http://localhost:8080/posts \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "title=Barang Antik" \
  -F "description=Koleksi pribadi tidak dijual" \
  -F "image=@/path/to/your/image.jpg"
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

---

## 📦 Troubleshooting & Tips

### 1. MinIO I/O Timeout
Jika muncul error `dial tcp ... i/o timeout`, pastikan:
- Server MinIO Anda dapat diakses dari internet (Check Firewall/Security Group).
- Jika dideploy di Render, Render harus bisa melakukan outbound request ke IP/Domain MinIO tersebut.
- `MINIO_USE_SSL` diset ke `true` jika menggunakan HTTPS (Port 443).

### 2. Feed Kosong
Jika halaman depan kosong, cek:
- Apakah database sudah ada isinya? (Gunakan CURL Create Post di atas).
- Cek log backend untuk melihat apakah ada error saat `GetPosts`.

### 3. Google Login Error
- Cek `VITE_GOOGLE_CLIENT_ID` di frontend sudah sama dengan `GOOGLE_CLIENT_ID` di backend.
- Pastikan `GOOGLE_REDIRECT` di backend mengarah ke URL callback yang benar.

---

## 🚀 Deployment (Render)

1. Gunakan file `render.yaml` (Blueprint).
2. Isi Environment Variables:
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT`
   - `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_BUCKET`, `MINIO_PUBLIC_URL`
   - `JWT_SECRET` (Random string)
   - `ALLOWED_ORIGINS` (Contoh: `https://your-frontend.onrender.com,http://localhost:5173`)

Dibuat dengan ❤️ oleh Jules.
