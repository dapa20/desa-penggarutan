# Portal Pelaporan Infrastruktur & Fasilitas — Desa Penggarutan

Prototipe **HTML, CSS, dan JavaScript** sederhana untuk website landing page dan pelaporan infrastruktur **Desa Penggarutan, Kecamatan Bumiayu, Kabupaten Brebes, Jawa Tengah**. Struktur file dan data dirancang modular agar mudah dimigrasikan ke **PHP + MySQL** (XAMPP/Laragon) atau stack lain.

## Struktur Folder

- `index.html` — Halaman Landing Page publik (Hero + Statistik, Form Lapor + Upload Foto, Pantau Status, Modal Tiket Berhasil, Footer).
- `admin/login.html` — Halaman login perangkat desa.
- `admin/index.html` — Mini Dashboard Admin untuk update status (`Menunggu` / `Diproses` / `Selesai`), tambah catatan tindak lanjut, chat WhatsApp pelapor, dan hapus laporan.
- `assets/css/style.css` — Seluruh gaya tampilan (responsif desktop & mobile).
- `assets/js/storage.js` — Data awal & penyimpanan `localStorage` (pengganti sementara tabel MySQL `laporan_infrastruktur` & `admins`).
- `assets/js/main.js` — Logika interaktif landing page.
- `assets/js/admin.js` — Logika login & dashboard admin.
- `image/` — Foto latar belakang slideshow beranda (`hero-1.jpg`, `hero-2.jpg`, `hero-3.jpg`).

## Cara Menjalankan

Langsung buka `index.html` di browser (klik ganda), atau jalankan server lokal dari folder ini (misalnya Live Server / `python -m http.server`).

## Akun Demo Admin

- **Username:** `admin_penggarutan`
- **Kata Sandi:** `penggarutan2026`
