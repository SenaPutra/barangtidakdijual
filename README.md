# BarangTidakDijual.com

Sebuah platform bergaya Pinterest untuk membagikan barang-barang berharga yang tidak untuk dijual.

## 🚀 Fitur Utama

### Backend (Go + Gin)
- **API Framework**: Gin Gonic yang cepat dan ringan.
- **Database**: MySQL dengan GORM sebagai ORM-nya.
- **Logging**: Zap Logger (Format JSON) untuk mencatat setiap request dan response.
- **Authentication**: Google OAuth 2.0 dengan JWT Token.
- **Storage**: Integrasi MinIO untuk penyimpanan gambar.
- **Endpoints**:
  - `GET /auth/google`: Login dengan Google.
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
Pastikan Docker sudah terpasang, lalu jalankan MySQL melalui docker-compose:
```bash
docker-compose up -d
```
*MySQL akan berjalan di port 3306.*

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
- `docker-compose.yml`: Setup infrastruktur MySQL.

---
Dibuat dengan ❤️ oleh Jules.
