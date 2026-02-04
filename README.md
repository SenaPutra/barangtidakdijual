# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: PostgreSQL dengan GORM sebagai ORM-nya.
- **Logging**: Zap Logger (Format JSON) untuk mencatat setiap request dan response.
- **Authentication**: Google OAuth 2.0 dengan JWT Token.
- **Storage**: Integrasi MinIO untuk penyimpanan gambar.
- **Endpoints**:
  - `GET /auth/google`: Register Login dengan Google Login dengan Email atau Google.
  - `GET /posts`: List semua barang (mendukung pencarian/search).
  - `GET /posts/:id`: Detail barang beserta komentar dan like.
  - `POST /posts`: Unggah barang baru (Auth Required).
  - `DELETE /posts/:id`: Hapus postingan sendiri (Auth Required).
  - `POST /posts/:id/like`: Suka postingan (Auth Required).
  - `POST /posts/:id/unlike`: Batal suka postingan (Auth Required).
  - `POST /posts/:id/comments`: Tambah komentar atau balas komentar (Auth Required, max 1-level nesting).

### Frontend (React + Vite)
- **Pinterest Layout**: Masonry grid yang responsif.
- **UI/UX**: Tailwind CSS v4 untuk tampilan modern.
- **Dark Mode**: Mendukung perpindahan tema Gelap dan Terang.
- **Multi-language (i18n)**: Tersedia dalam Bahasa Indonesia (ID) dan Inggris (EN).
- **Interaksi**: Fitur Like, Komentar (Nested 1-level), dan Search barang secara realtime.

---

## 🛠 Cara Menjalankan Project

### 1. Persiapan Database
Pastikan Docker sudah terpasang, lalu jalankan PostgreSQL melalui docker-compose:
```bash
docker-compose up -d
```
*PostgreSQL akan berjalan di port 5432.*

### 2. Konfigurasi Backend
Pindah ke direktori `backend`, salin file `.env.example` ke `.env`, dan lengkapi datanya (Google Client ID & Secret):
```bash
cd backend
cp .env.example .env
# Edit .env sesuai kebutuhan
go run main.go
```
*Server backend akan berjalan di http://localhost:8080.*

### 3. Konfigurasi Frontend
Pindah ke direktori `frontend`, buat file `.env`, dan masukkan URL API serta Google Client ID:
```bash
cd frontend
# Buat file .env
npm install
npm run dev
```
*Frontend akan berjalan di http://localhost:5173.*

---

## 📂 Struktur Folder
- `/backend`: Source code Golang (Controller, Models, Middleware, Utils).
- `/frontend`: Source code React (Components, Context, API hooks, i18n).
- `docker-compose.yml`: Setup infrastruktur PostgreSQL.

---

## 🔐 Konfigurasi Google Cloud Console

Untuk mengaktifkan Google Login, Anda harus mengonfigurasi OAuth 2.0 Client ID di [Google Cloud Console](https://console.cloud.google.com/):

1.  **Authorized JavaScript origins**:
    - `http://localhost:5173` (untuk development)
    - `https://barangtidakdijual-frontend-v2.onrender.com` (untuk production)
2.  **Authorized redirect URIs**:
    - `http://localhost:8080/auth/callback` (untuk development)
    - `https://barangtidakdijual-backend-v2.onrender.com/auth/callback` (untuk production)

Setelah itu, ambil **Client ID** dan **Client Secret** untuk dimasukkan ke Environment Variables di Render.

## 🚀 Deployment (Render)

Project ini sudah dikonfigurasi untuk dideploy ke Render menggunakan **Blueprint**.

1. **Hubungkan GitHub**: Pastikan akun GitHub Anda sudah terhubung ke Render.
2. **Blueprint**: Di Dashboard Render, pilih **New** > **Blueprint**.
3. **Pilih Repo**: Pilih repository `SenaPutra/barangtidakdijual`.
4. **Environment Variables**: Render akan otomatis membaca file `render.yaml`. Anda perlu mengisi secara manual di dashboard Render:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET
   - `ALLOWED_ORIGINS` (Contoh: `https://barangtidakdijual-frontend-v2.onrender.com,http://localhost:5173`)
   - `MINIO_ACCESS_KEY`
   - `MINIO_SECRET_KEY``
   - `VITE_GOOGLE_CLIENT_ID` (sama dengan GOOGLE_CLIENT_ID)
5. **Database**: Render akan otomatis membuatkan instance Postgres secara gratis.


---
Dibuat dengan ❤️ oleh Jules.
