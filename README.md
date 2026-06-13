# Sewa Jas TanjungPinang - Dynamic Web App (Node.js & SQLite)

Proyek website penyewaan jas formal di TanjungPinang yang telah direfaktor dari website statis menjadi website dinamis berbasis arsitektur **Backend-Frontend** dengan database **SQLite** (file-based) dan **Admin Dashboard**.

---

## 📂 Struktur Folder Baru

```text
pw/
├── frontend/                 # Sisi Klien (Statis & Vanilla JS Fetch)
│   ├── index.html            # Halaman Utama Pemuat Modular SPA
│   ├── admin.html            # Dashboard Admin (Kelola Produk & Ulasan)
│   │
│   ├── assets/               # Aset Frontend
│   │   ├── css/              # Stylesheet modular
│   │   ├── js/               # Logika JavaScript terpisah (gallery.js diperbarui)
│   │   └── images/           # Gambar produk dan logo
│   │
│   └── sections/             # File modul HTML (navbar, hero, testimoni, dll)
│
├── backend/                  # Sisi Server (API & Database)
│   ├── server.js             # Entry Point Server Express.js
│   ├── init-db.js            # Skrip Inisialisasi & Seed Awal Database
│   ├── database.db           # File database SQLite (terbentuk otomatis)
│   └── package.json          # Dependensi Backend (express, sqlite3, cors)
│
└── README.md                 # Dokumentasi ini
```

---

## ✨ Fitur-Fitur Dinamis Baru

1. **Database Produk Dinamis:**
   - Katalog produk dan detailnya dimuat secara dinamis dari database SQLite.
   - Status ketersediaan produk (`Tersedia (Ready)` atau `Habis`) dikelola melalui Admin Dashboard.
2. **Logika Tombol WhatsApp Dinamis:**
   - Jika suatu produk diatur sebagai **Habis (Tidak Tersedia)** di dashboard, maka di halaman utama produk tersebut akan memiliki badge "Habis".
   - Di dalam modal detail, tombol **Sewa Sekarang via WhatsApp** otomatis dinonaktifkan (`disabled`/`pointer-events-none`), teks berubah menjadi **Stok Habis**, dan pengguna tidak bisa mengklik untuk mengechat WA langsung.
3. **Form Testimoni Pelanggan:**
   - Pelanggan dapat langsung mengisi nama, rating bintang (1-5), dan isi ulasan melalui form baru di bagian testimoni.
   - Ulasan yang dikirim akan berstatus `pending` (moderasi) dan hanya akan tampil di halaman utama setelah disetujui oleh admin.
4. **Dashboard Admin (`/admin.html`):**
   - **Login Sederhana:** Dilindungi dengan kata sandi admin (default: `admin`).
   - **Kelola Produk:** Tambah produk baru, edit detail produk, hapus produk, serta toggle ketersediaan barang secara instan.
   - **Moderasi Ulasan:** Menampilkan semua testimoni masuk. Admin dapat menyetujui ulasan pending agar dipublikasikan atau menghapus ulasan yang tidak layak.

---

## 🚀 Cara Menjalankan Project Secara Lokal

Sebelum memulai, pastikan Anda sudah mengunduh dan menginstal **Node.js** dari situs resmi: **[nodejs.org](https://nodejs.org/)**.

### Langkah 1: Buka Terminal di Folder Project
Buka Command Prompt atau PowerShell, lalu arahkan ke direktori `backend`:
```bash
cd backend
```

### Langkah 2: Instal Dependensi
Jalankan perintah berikut untuk mengunduh modul Node.js yang dibutuhkan (`express`, `sqlite3`, `cors`):
```bash
npm install
```

### Langkah 3: Inisialisasi Database (Hanya Sekali)
Jalankan perintah berikut untuk membuat tabel database dan memasukkan data produk bawaan:
```bash
npm run init-db
```
*Skrip ini akan membuat file `database.db` di dalam folder `backend`.*

### Langkah 4: Jalankan Server Backend
Jalankan server menggunakan perintah:
```bash
npm start
```
*Server akan berjalan di alamat **`http://localhost:5000`**.*

### Langkah 5: Akses di Browser
- **Halaman Utama (User):** Buka browser Anda lalu ketik **`http://localhost:5000/`**.
- **Dashboard Admin:** Akses **`http://localhost:5000/admin.html`** (Gunakan kata sandi: `admin` untuk masuk).
