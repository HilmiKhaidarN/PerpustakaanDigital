# Perpustakaan Digital

## Tentang Project

Perpustakaan Digital adalah aplikasi web modern yang dibangun menggunakan HTML5, CSS3, dan JavaScript murni tanpa framework untuk memberikan pengalaman perpustakaan yang lengkap dan profesional. Aplikasi ini mengintegrasikan tiga API buku populer (Open Library, Google Books, dan Project Gutenberg) untuk menyediakan akses ke jutaan buku dari berbagai sumber, dilengkapi dengan fitur-fitur canggih seperti sistem autentikasi mock, pembaca buku interaktif dengan pengaturan kustomisasi, manajemen daftar baca personal, sistem review dan rating, tracking target baca tahunan, analisis statistik membaca, serta dukungan multi-tema (dark/light/auto) dengan desain sidebar yang responsif dan elegan. Dengan arsitektur modular dan penyimpanan data lokal menggunakan localStorage, aplikasi ini memberikan kontrol penuh kepada pengguna atas data mereka sambil menyediakan pengalaman yang setara dengan aplikasi perpustakaan komersial seperti Goodreads, namun dapat berjalan sepenuhnya offline setelah initial load dan mudah di-upgrade ke backend di masa depan tanpa perlu rewrite besar-besaran.

## Fitur Utama

- **Autentikasi**: Login, register, dan logout dengan validasi form lengkap
- **Katalog Buku**: Pencarian real-time dari multiple API (Open Library, Google Books, Project Gutenberg)
- **Pembaca Buku**: Reader dengan fitur lengkap untuk membaca buku
- **Favorit**: Simpan buku favorit di localStorage
- **Reading Lists**: Buat dan kelola daftar baca kustom
- **Review & Rating**: Sistem review dan rating buku
- **Reading Goals**: Target baca tahunan dengan tracking progress
- **Statistics**: Analisis detail kebiasaan membaca
- **Multi-Theme**: Dark, Light, dan Auto theme
- **Data Management**: Export/Import data lengkap
- **Dashboard**: Statistik, buku terbaru, dan riwayat baca
- **Responsive Design**: Optimal di desktop dan mobile

## Fitur Advanced yang Baru

### 📚 **Reading Lists & Collections**
- **Custom Lists**: Buat daftar baca dengan nama dan ikon kustom
- **Smart Organization**: Kategorisasi buku berdasarkan genre, status, atau preferensi
- **List Management**: Edit, hapus, dan kelola multiple daftar baca
- **Quick Add**: Tambah buku ke daftar langsung dari detail buku

### ⭐ **Review & Rating System**
- **5-Star Rating**: Beri rating buku dengan sistem bintang
- **Written Reviews**: Tulis review detail untuk setiap buku
- **Review History**: Lihat semua review yang pernah ditulis
- **Average Ratings**: Hitung rating rata-rata dari semua review

### 🎯 **Reading Goals & Tracking**
- **Annual Goals**: Set target buku per tahun
- **Progress Tracking**: Monitor kemajuan dengan visual progress bar
- **Daily Targets**: Opsional target halaman per hari
- **Achievement System**: Capai milestone reading goals

### 📊 **Advanced Statistics**
- **Reading Analytics**: Total buku dibaca, waktu baca, streak harian
- **Visual Charts**: Grafik progress membaca (akan ditambahkan Chart.js)
- **Detailed Metrics**: Rating rata-rata, genre favorit, author favorit
- **Historical Data**: Tracking jangka panjang kebiasaan membaca

### 🎨 **Multi-Theme Support**
- **Dark Theme**: Tema gelap untuk membaca malam
- **Light Theme**: Tema terang untuk siang hari
- **Auto Theme**: Mengikuti preferensi sistem
- **Smooth Transitions**: Animasi halus saat ganti tema

### 💾 **Data Management**
- **Full Export**: Backup semua data (lists, reviews, history, settings)
- **Smart Import**: Restore data dari file backup
- **Data Validation**: Validasi integritas data saat import
- **Selective Reset**: Hapus data tertentu atau reset total

### 🔔 **Smart Features**
- **Daily Reminders**: Notifikasi pengingat baca harian (browser notification)
- **Reading Streaks**: Hitung hari berturut-turut membaca
- **Quick Actions**: Shortcut untuk aksi umum
- **Keyboard Navigation**: Support navigasi keyboard lengkap

- **Multiple API Sources**: Integrasi dengan 3 API buku populer untuk koleksi yang lebih luas
- **Smart Search**: Pencarian cerdas yang menggabungkan hasil dari berbagai sumber
- **Advanced Filters**: Filter berdasarkan kategori, sumber API, dan pengurutan
- **Dual View Mode**: Tampilan grid dan list yang dapat disesuaikan
- **Book Metadata**: Rating, jumlah halaman, dan informasi detail lainnya
- **Duplicate Removal**: Sistem otomatis menghilangkan duplikasi buku
- **Relevance Sorting**: Algoritma sorting berdasarkan relevansi pencarian

- **Reader Interface**: Antarmuka baca yang nyaman dengan navigasi halaman
- **Pengaturan Kustomisasi**: Ukuran font, tema (gelap/terang/sepia), lebar kolom, tinggi baris
- **Bookmark & Catatan**: Simpan bookmark dan buat catatan saat membaca
- **Daftar Isi**: Navigasi cepat antar bab
- **Progress Tracking**: Lacak kemajuan baca dan waktu yang dihabiskan
- **Fullscreen Mode**: Mode layar penuh untuk pengalaman baca optimal
- **Keyboard Shortcuts**: Navigasi cepat dengan keyboard
- **Reading History**: Riwayat buku yang pernah dibaca dengan progress tersimpan

## Cara Menjalankan

1. Clone atau download project ini
2. Buka file `index.html` di browser modern
3. Atau gunakan live server untuk development

```bash
# Menggunakan Python
python -m http.server 8000

# Menggunakan Node.js
npx serve .

# Menggunakan PHP
php -S localhost:8000
```

4. Akses aplikasi di `http://localhost:8000`

## Teknologi

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Icons**: Font Awesome 6.5.1
- **Fonts**: Inter dari Google Fonts
- **API**: 
  - Open Library API untuk katalog buku terbuka
  - Google Books API untuk koleksi buku Google
  - Project Gutenberg API untuk buku domain publik
- **Storage**: localStorage untuk data pengguna

## Struktur Project

```
├── index.html          # Halaman utama
├── styles/
│   └── main.css        # Stylesheet utama
├── js/
│   ├── config.js       # Konfigurasi dan utilities
│   ├── auth.js         # Manajemen autentikasi
│   ├── api.js          # Service API
│   ├── state.js        # State management
│   ├── ui.js           # UI management
│   └── app.js          # Aplikasi utama
└── README.md           # Dokumentasi
```

## Keyboard Shortcuts

- `Ctrl/Cmd + 1`: Dashboard
- `Ctrl/Cmd + 2`: Katalog
- `Ctrl/Cmd + 3`: Favorit
- `Ctrl/Cmd + K`: Focus search
- `Escape`: Tutup modal

### Reader Shortcuts
- `Arrow Left/Right`: Navigasi halaman
- `Ctrl/Cmd + B`: Tambah bookmark
- `F11`: Toggle fullscreen
- `Escape`: Tutup reader