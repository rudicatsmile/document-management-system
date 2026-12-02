# Panduan Deploy cPanel (Next.js Standalone)

Panduan ini menjelaskan langkah pemasangan paket `arsip-kantor-cpanel.zip` pada server cPanel berbasis Linux x86_64 dengan Setup Node.js App (Phusion Passenger) dan MariaDB.

## Prasyarat Server

- cPanel dengan dukungan **Setup Node.js App** (Node.js versi 20 atau lebih baru).
- MariaDB 10.11+ (atau 10.6+ dengan dukungan indeks `FULLTEXT` InnoDB).
- Paket `arsip-kantor-cpanel.zip` hasil `npm run build:cpanel` (sudah menyertakan `server.js`, `worker.js`, `drizzle/seed.js`, `drizzle/schema-production.sql`, `.next/static`, dan binary Linux x64 untuk `sharp` serta `@napi-rs/canvas`).

## Langkah 1: Siapkan Database MariaDB

1. Buka menu **MySQL Databases** di cPanel, buat database baru dan user database baru, lalu beri hak **ALL PRIVILEGES** ke user tersebut.
2. Buka **phpMyAdmin**, pilih database yang baru dibuat, lalu masuk ke tab **Import**.
3. Impor file `drizzle/schema-production.sql` (dari hasil ekstraksi ZIP) untuk membuat 7 tabel, indeks `FULLTEXT` (`ft_teks_ocr`), dan 3 unit kerja awal (`UMUM`, `KEUANGAN`, `SDM`).

## Langkah 2: Unggah dan Ekstrak ZIP

1. Buka **File Manager** di cPanel.
2. Buat folder aplikasi di luar `public_html`, misalnya `/home/CPANEL_USERNAME/arsip-kantor`.
3. Unggah `arsip-kantor-cpanel.zip` ke folder tersebut lalu klik **Extract**.
4. Pastikan folder `storage-privat` dan `logs` memiliki izin tulis (chmod `755` atau `750`). Jika ingin menempatkan penyimpanan di luar folder aplikasi, buat folder misalnya `/home/CPANEL_USERNAME/storage-arsip-privat`.

## Langkah 3: Konfigurasi `.env`

Salin `.env.example` menjadi `.env` di dalam folder aplikasi, lalu sesuaikan isinya:

```env
DATABASE_URL=mysql://CPANEL_USERNAME_arsipuser:KATA_SANDI_KUAT@localhost:3306/CPANEL_USERNAME_arsip
APP_URL=https://arsip.domainanda.com
STORAGE_DIR=/home/CPANEL_USERNAME/storage-arsip-privat
MAX_UPLOAD_MB=20
SESSION_TTL_HOURS=8
OCR_BAHASA=ind+eng
OCR_TIMEOUT_DETIK=300
```

## Langkah 4: Isi Akun Awal (Opsional)

Jika ingin mengisi 4 akun awal contoh (termasuk akun Admin `siti.nurhaliza@arsip.test` dengan kata sandi `Arsip2025!`), jalankan perintah berikut melalui Terminal / SSH cPanel di dalam folder aplikasi:

```bash
node drizzle/seed.js
```

Segera ubah kata sandi atau buat akun Admin baru melalui menu **Admin** > **Kelola Pengguna** setelah masuk pertama kali.

## Langkah 5: Aktifkan Aplikasi Web di Setup Node.js App

1. Buka menu **Setup Node.js App** di cPanel, klik **Create Application**.
2. Isi konfigurasi:
   - **Node.js version**: pilih 20.x atau 22.x.
   - **Application mode**: `Production`.
   - **Application root**: `arsip-kantor` (atau path lengkap folder aplikasi).
   - **Application URL**: pilih domain atau subdomain HTTPS tujuan (misal `arsip.domainanda.com`).
   - **Application startup file**: `server.js`.
3. Simpan aplikasi lalu klik **Restart**. Tidak perlu menjalankan `npm install` di cPanel karena seluruh dependensi sudah terpaket di dalam ZIP.

## Langkah 6: Jalankan Worker OCR Terpisah

Pilih salah satu cara berikut sesuai fasilitas hosting Anda:

### Pilihan A: Cron Job cPanel (Shared Hosting / Tanpa PM2)

Buka menu **Cron Jobs** di cPanel dan tambahkan jadwal setiap menit (`* * * * *`) dengan perintah sesuai versi Node.js aplikasi Anda:

```bash
/home/CPANEL_USERNAME/nodevenv/arsip-kantor/20/bin/node /home/CPANEL_USERNAME/arsip-kantor/worker.js --once >> /home/CPANEL_USERNAME/arsip-kantor/logs/worker-cron.log 2>&1
```

Sesuaikan angka versi Node.js (`20`) dan `CPANEL_USERNAME` dengan path environment Node.js yang tampil di halaman Setup Node.js App.

### Pilihan B: PM2 (VPS / cPanel dengan SSH & PM2)

Ubah nilai `cwd` pada `ecosystem.config.js` sesuai folder aplikasi, lalu jalankan worker:

```bash
pm2 start ecosystem.config.js --only arsip-kantor-worker
pm2 save
```

## Memperbarui Aplikasi di Masa Mendatang

1. Jalankan `npm run build:cpanel` di komputer lokal.
2. Unggah `arsip-kantor-cpanel.zip` terbaru ke folder aplikasi dan **Extract** (file `.env` dan folder `storage-privat` yang berisi dokumen di server tidak akan tertimpa karena tidak disertakan sebagai `.env` di dalam ZIP).
3. Klik **Restart** di **Setup Node.js App** (dan restart worker jika memakai PM2).
