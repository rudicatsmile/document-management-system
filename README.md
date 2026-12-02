# Arsip Kantor

Arsip Kantor adalah aplikasi web privat untuk menyimpan, mencari, dan melacak surat masuk serta surat keluar kantor dengan watermark unduhan dan kontrol akses berjenjang.

## Fitur Utama

- Penyimpanan dokumen kantor berupa surat masuk dan surat keluar lengkap dengan nomor surat, tanggal surat, pengirim, perihal, unit kerja, penerima untuk surat masuk, dan file dokumen.
- Ekstraksi teks dan OCR di latar belakang untuk seluruh format dokumen kantor dan gambar yang didukung agar isi dokumen dapat dicari dengan kata kunci.
- Watermark diagonal berisi nama dan waktu pengunduh pada setiap pratinjau dan unduhan dokumen PDF serta gambar (dokumen Office dikirim dalam format asli).
- Kontrol akses berjenjang untuk tiga peran pengguna: Admin, Manajer (per unit kerja), dan Staf (dokumen yang diunggah sendiri atau ditujukan kepadanya).
- Autentikasi email dan kata sandi dengan sesi 8 jam, penguncian sementara setelah 5 kali gagal masuk, dan pembuatan akun oleh Admin tanpa pendaftaran mandiri.
- Pencarian dokumen berdasarkan nomor surat, pengirim, rentang tanggal surat, dan kata kunci isi dokumen hasil OCR.
- Log aktivitas yang mencatat pembukaan, pengunduhan, pengubahan, dan pengunggahan setiap dokumen.
- Riwayat versi dokumen sehingga setiap pembaruan file tersimpan sebagai versi baru tanpa menimpa atau menghapus versi lama.
- Notifikasi surat masuk baru di dalam aplikasi untuk penerima.
- Pengelolaan pengguna (tambah akun, atur peran, dan atur unit kerja) oleh Admin.

## Menjalankan di Lingkungan Lokal

Prasyarat: Node.js versi 20 atau lebih baru dan MariaDB 10.11 atau lebih baru (atau versi MariaDB yang mendukung indeks FULLTEXT InnoDB).

1. Pasang dependensi:

```bash
npm install
```

2. Salin `.env.example` menjadi `.env`, lalu sesuaikan nilai koneksi database dan pengaturan lokal:

```bash
cp .env.example .env
```

3. Jalankan migrasi Drizzle, pastikan indeks FULLTEXT tersedia pada `dokumen_versi.teks_ocr`, dan isi akun awal:

```bash
npx drizzle-kit migrate
```

Bila migrasi diterapkan manual tanpa file migrasi kustom, jalankan perintah SQL berikut pada database MariaDB Anda:

```sql
ALTER TABLE dokumen_versi ADD FULLTEXT INDEX ft_teks_ocr (teks_ocr);
```

Untuk mengisi tiga unit kerja dan empat akun awal contoh:

```bash
npm run db:seed
```

4. Jalankan server pengembangan Next.js:

```bash
npm run dev
```

5. Jalankan worker OCR di terminal terpisah agar dokumen yang diunggah diproses ekstraksi teksnya:

```bash
npm run worker
```

## Variabel Lingkungan

Daftar variabel lingkungan pada `.env.example`:

- `DATABASE_URL`: string koneksi MariaDB untuk Drizzle dan driver `mysql2`.
- `APP_URL`: alamat dasar aplikasi untuk pengaturan tautan dan cookie sesi.
- `STORAGE_DIR`: folder privat penyimpanan file dokumen di luar folder `public`.
- `MAX_UPLOAD_MB`: batas maksimal ukuran file per versi dalam megabita (bawaan `20`).
- `SESSION_TTL_HOURS`: masa berlaku sesi login dalam jam (bawaan `8`).
- `OCR_BAHASA`: kode bahasa Tesseract untuk proses OCR (bawaan `ind+eng`).
- `OCR_TIMEOUT_DETIK`: batas waktu maksimal proses OCR per versi dalam detik (bawaan `300`).

## Perintah Pengujian dan Pemeriksaan

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Cara Deploy

1. Siapkan database MariaDB dan jalankan migrasi (`npx drizzle-kit migrate`) serta pastikan indeks FULLTEXT `ft_teks_ocr` terpasang pada tabel `dokumen_versi`.
2. Pastikan direktori pada `STORAGE_DIR` tersedia di luar folder publik dan memiliki izin tulis untuk proses Node.js.
3. Bangun aplikasi produksi:

```bash
npm run build
```

4. Jalankan server web produksi:

```bash
npm start
```

5. Jalankan worker OCR sebagai proses latar belakang terpisah pada server yang sama agar tetap memiliki akses ke database dan `STORAGE_DIR`:

```bash
npm run worker
```
