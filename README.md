# Sewa Jas TanjungPinang — Web App Dinamis (Node.js & SQLite)

> **Proyek Perancangan Web — Kelompok 5**
> Website penyewaan jas formal di TanjungPinang yang dibangun dengan arsitektur **Backend–Frontend** berbasis **Express.js**, **SQLite**, **Vanilla JS**, dan **Admin Dashboard** yang terstruktur modular.

---

## 📂 Struktur Folder Lengkap

```text
sewajas/
├── backend/                         # Sisi Server (API & Database)
│   ├── server.js                    # Entry Point Server Express.js
│   ├── init-db.js                   # Inisialisasi & Seed Database SQLite
│   ├── package.json                 # Dependensi backend (express, sqlite3, cors, multer)
│   └── database.db                  # File database SQLite (dibuat otomatis)
│
├── frontend/                        # Sisi Klien (Vanilla JS Fetch API)
│   ├── index.html                   # Halaman utama modular SPA
│   ├── admin.html                   # Dashboard Admin (kelola produk & ulasan)
│   │
│   ├── assets/
│   │   ├── css/
│   │   │   ├── main.css             # Global reset & utilities
│   │   │   ├── navbar.css           # Topbar & Navbar
│   │   │   ├── gallery.css          # Katalog & produk
│   │   │   ├── promo.css            # Sidebar promo sidebar desktop / bawah mobile
│   │   │   ├── modal.css            # Modal detail produk
│   │   │   ├── testimoni.css        # Slider testimoni pelanggan
│   │   │   ├── admin.css            # Seluruh tampilan dashboard admin
│   │   │   └── responsive.css       # Semua media query responsif (mobile, tablet, desktop)
│   │   │
│   │   ├── js/
│   │   │   ├── loader.js            # Pemuat section SPA modular
│   │   │   ├── validation.js        # Modul validasi form terpusat & reusable
│   │   │   ├── navbar.js            # Interaksi menu hamburger & scroll
│   │   │   ├── gallery.js           # Fetch produk, render grid, slider testimoni, modal
│   │   │   ├── main.js              # IntersectionObserver untuk navigasi aktif
│   │   │   └── admin.js             # Logika dashboard admin (produk, testimoni, login)
│   │   │
│   │   └── images/
│   │       ├── background/          # Gambar hero & background
│   │       └── products/            # Gambar produk yang diupload admin
│   │
│   └── sections/                    # Komponen HTML modular (dimuat oleh loader.js)
│       ├── navbar.html              # Topbar & navigasi utama
│       ├── hero.html                # Banner utama dengan CTA
│       ├── about.html               # Profil & keunggulan usaha
│       ├── services.html            # Layanan yang tersedia
│       ├── gallery.html             # Katalog koleksi produk
│       ├── faq.html                 # FAQ (Accordion)
│       ├── testimoni.html           # Slider ulasan & form kirim ulasan
│       ├── contact.html             # Info kontak & lokasi
│       ├── footer.html              # Footer copyright
│       ├── modal.html               # Modal detail produk (lazy load)
│       └── promo.html               # Panel promo samping / bawah
│
└── README.md                        # Dokumentasi proyek ini
```

---

## ✨ Fitur Unggulan

| Fitur | Keterangan |
|-------|-----------|
| **Katalog Dinamis** | Produk dimuat langsung dari database SQLite melalui REST API |
| **Modal Detail Produk** | Menampilkan foto utama + 3 foto tambahan dengan thumbnail |
| **Slider Testimoni** | Slider responsif dengan navigasi dinamis & warna tombol aktif |
| **Form Ulasan Pelanggan** | Pelanggan bisa kirim ulasan dengan rating bintang; menunggu moderasi admin |
| **WhatsApp Dinamis** | Tombol WA aktif jika stok tersedia, otomatis disabled jika habis |
| **Admin Dashboard** | Login, kelola produk (CRUD), toggle ketersediaan, moderasi testimoni |
| **Upload Foto Produk** | Admin bisa upload gambar dari file atau URL langsung |
| **Responsif Penuh** | Tampil sempurna di desktop, tablet, dan smartphone |
| **Validasi Form Terpusat** | Semua validasi client-side dikelola di `validation.js` |

---

## 🏗️ Arsitektur & Kualitas Kode

### Modularitas CSS (8 file terpisah):
- Setiap komponen/fitur memiliki file CSS-nya sendiri
- Seluruh media query responsif dipusatkan di `responsive.css`

### Modularitas JavaScript (6 file terpisah):
- `validation.js` — validasi form terpusat (login, produk, testimoni)
- `gallery.js` — fetch API, render produk, slider, modal
- `admin.js` — seluruh logika dashboard admin
- `navbar.js`, `loader.js`, `main.js` — fungsi spesifik masing-masing

### Modularitas HTML (11 section terpisah):
- Setiap bagian halaman dipisah ke file `sections/` masing-masing
- Dimuat secara dinamis via `loader.js` (pola SPA)

---

## 🚀 Cara Menjalankan Project

Pastikan **Node.js** sudah terinstal dari [nodejs.org](https://nodejs.org/).

### Langkah 1: Masuk ke folder backend
```bash
cd backend
```

### Langkah 2: Instal dependensi
```bash
npm install
```
> Jika muncul error script PowerShell, jalankan dulu:
> ```bash
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```

### Langkah 3: Jalankan server
```bash
npm start
```
*Server berjalan di **`http://localhost:5000`**.*

### Langkah 4: Buka di browser
- **Halaman Utama:** [`http://localhost:5000/`](http://localhost:5000/)
- **Dashboard Admin:** [`http://localhost:5000/admin.html`](http://localhost:5000/admin.html)
  - Password default: **`admin`**

---

## 📋 Aspek Penilaian yang Terpenuhi

| # | Aspek | Status |
|---|-------|--------|
| 1 | **Desain & Tampilan** — Konsisten, profesional, animasi, dark mode admin | ✅ |
| 2 | **Fungsionalitas** — CRUD produk, form testimoni, WA dinamis, modal, slider | ✅ |
| 3 | **Responsivitas** — Mobile, Tablet, Desktop (via `responsive.css`) | ✅ |
| 4 | **Kualitas Kode** — Terstruktur modular, terdokumentasi, tidak ada duplikasi | ✅ |
| 5 | **Kode Bersih** — Tidak ada inline style/script, semua dipisah ke file modul | ✅ |
