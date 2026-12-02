# Arsip Kantor

---

## 1. Ringkasan & Tujuan Aplikasi
- **Nama Aplikasi**: Arsip Kantor
- **Penjelasan Singkat**: Arsip Kantor adalah tempat penyimpanan surat masuk dan surat keluar kantor yang bisa dicari berdasarkan nomor surat, tanggal, pengirim, dan isi dokumen. Setiap dokumen diberi watermark saat dibuka atau diunduh, dan hak aksesnya dibagi berjenjang sesuai peran pengguna.
- **Masalah yang Diselesaikan**:
  - Surat tersebar di banyak folder, email, dan map fisik sehingga sulit ditemukan saat dibutuhkan.
  - Isi dokumen hasil scan atau berupa gambar tidak bisa dicari dengan kata kunci.
  - Dokumen yang diunduh tidak bisa dilacak siapa pemiliknya, sehingga rawan disebarkan tanpa izin.
  - Tidak ada catatan siapa yang membuka, mengunduh, atau mengubah dokumen.
  - Perubahan dokumen menimpa file lama sehingga versi sebelumnya hilang.
  - Penerima surat masuk sering tidak tahu ada surat baru yang ditujukan kepadanya.
- **Pengguna Aplikasi**:
  - Admin: mengelola akun pengguna dan peran, melihat seluruh dokumen, dan melihat seluruh log aktivitas.
  - Manajer: melihat, mengunggah, dan mengubah dokumen milik unitnya, serta melihat log aktivitas dokumen unitnya.
  - Staf: mengunggah dokumen, melihat dokumen yang ia unggah atau yang ditujukan kepadanya, dan menerima notifikasi surat masuk.
- **Target Keberhasilan**:
  - Pengguna dapat menemukan dokumen berdasarkan nomor surat, tanggal, atau pengirim dalam waktu kurang dari 1 menit (asumsi).
  - Seluruh dokumen yang diunggah dan dibuka memiliki catatan log aktivitas tanpa ada pengecualian (asumsi).
  - Setiap dokumen PDF dan gambar yang diunduh memuat watermark nama dan waktu pengunduh (asumsi).

---

## 2. Batasan Pembuatan Sistem (Versi Awal MVP)

### Yang Dikerjakan:
- Sistem penyimpanan dokumen kantor berupa surat masuk dan surat keluar, lengkap dengan nomor surat, tanggal surat, pengirim, perihal, dan file dokumen.
- OCR teks untuk pencarian: isi teks dokumen diambil dan disimpan agar bisa dicari dengan kata kunci. Berlaku untuk semua format dokumen kantor yang diunggah.
- Watermark dokumen: setiap dokumen yang dibuka atau diunduh diberi tanda nama dan waktu pengunduh.
- Kontrol akses berjenjang dengan tiga peran: Admin, Manajer, dan Staf.
- Login menggunakan email dan kata sandi (pilihan user). Tidak ada pendaftaran mandiri, akun dibuat oleh Admin.
- Pencarian dokumen berdasarkan nomor surat, tanggal surat, dan pengirim, serta kata kunci dari isi dokumen hasil OCR.
- Log aktivitas: mencatat siapa yang membuka, mengunduh, atau mengubah dokumen.
- Riwayat versi dokumen: setiap perubahan file disimpan sebagai versi baru tanpa menghapus versi lama.
- Notifikasi surat masuk baru untuk penerima.
- Kelola pengguna oleh Admin (membuat akun, mengatur peran, dan mengatur unit). Fitur ini ditambahkan karena mutlak diperlukan agar login dan kontrol akses berjenjang bisa dipakai.
- Pengelompokan dokumen per unit kerja. Ditambahkan karena mutlak diperlukan agar peran Manajer dapat dibatasi ke unitnya.

### Yang Tidak Dikerjakan di Versi Awal:
- Pendaftaran mandiri atau login lewat layanan pihak ketiga.
- Akses dokumen untuk pengunjung tanpa login.
- Fitur hapus dokumen dan hapus versi.
- Tanda tangan digital dan persetujuan berjenjang (alur approval).
- Pengiriman notifikasi lewat email, WhatsApp, atau aplikasi lain.
- Semua fitur di luar daftar Yang Dikerjakan.

### Asumsi & Pertanyaan Terbuka:
- **Asumsi**:
  - Teknologi: Next.js (App Router) dengan MariaDB sebagai database, sesuai pilihan user.
  - Akses database memakai ORM Drizzle dengan driver mysql2, karena kompatibel dengan MariaDB. Pilihan ini tidak menambah backend terpisah.
  - Unit kerja dummy yang dipakai untuk contoh: UMUM, KEUANGAN, dan SDM (3 unit).
  - Ukuran file maksimal 20 MB per versi dokumen (`MAX_UPLOAD_MB=20`).
  - File disimpan di folder privat di server (`STORAGE_DIR`) yang berada di luar folder publik. File hanya bisa diakses lewat route yang memeriksa login dan hak akses.
  - Ekstraksi teks: PDF berteks memakai library pdf-parse, DOCX memakai mammoth, XLSX memakai SheetJS (xlsx), PPTX memakai library ekstraksi teks PPTX, gambar dan PDF hasil scan memakai tesseract.js dengan bahasa Indonesia dan Inggris.
  - Proses OCR berjalan di latar belakang lewat worker terpisah (`npm run worker`) yang membaca tabel `dokumen_versi` dengan status MENUNGGU. Pengunggah tidak perlu menunggu.
  - Watermark untuk PDF memakai pdf-lib, dan untuk gambar memakai sharp. Teks watermark: "Diunduh oleh [nama] ([email]) pada [dd/mm/yyyy HH:mm]", diletakkan diagonal dengan opasitas 15 persen.
  - Sesi login berlaku 8 jam (`SESSION_TTL_HOURS=8`) dan disimpan di tabel `sesi`. Cookie sesi bertanda HttpOnly, Secure, dan SameSite Lax.
  - Login gagal 5 kali berturut-turut mengunci akun selama 15 menit.
  - Hasil pencarian ditampilkan maksimal 100 baris tanpa paginasi.
  - Penanda "belum dibuka" pada notifikasi dihitung dari kolom `dibaca_pada`, yang terisi otomatis saat penerima membuka dokumen. Tidak ada tombol tandai dibaca.
  - Staf dapat mengunduh dokumen yang boleh ia lihat. Manajer dan Admin juga dapat mengunduh dokumen yang boleh mereka lihat.
  - Mengubah dokumen berarti mengubah data surat (nomor, tanggal, pengirim, perihal) atau mengunggah versi file baru. Keduanya dicatat di log dengan aksi UBAH.
  - Hanya Admin yang membuat akun, mengatur peran, dan mengatur unit pengguna.
  - Data dummy memakai nama dan kota khas Indonesia, dan domain email contoh `@arsip.test`.
- **Pertanyaan Terbuka**:
  - Format lama (.doc, .xls, .ppt) dan gambar TIFF: apakah teksnya wajib di-OCR, atau cukup disimpan dan dicari berdasarkan nomor surat dan pengirim saja? Versi awal diasumsikan wajib di-OCR untuk format yang didukung library, dan jika gagal status OCR menjadi GAGAL.
  - Dokumen Office (DOC, DOCX, XLS, XLSX, PPT, PPTX) saat diunduh: apakah perlu diberi watermark dengan cara dikonversi ke PDF terlebih dahulu? Versi awal diasumsikan Office diunduh dalam format asli dan watermark hanya dibubuhkan pada PDF dan gambar. Keputusan ini memengaruhi isi Bab 6 bagian D.
  - Siapa yang menentukan unit pengguna dan unit dokumen saat pertama kali dibuat (apakah otomatis dari unit pengunggah)? Versi awal diasumsikan unit dokumen mengikuti unit pengunggah.
  - Perbedaan IDE dan klarifikasi: tidak ada. Login email dan kata sandi, serta peran Admin, Manajer, dan Staf, sudah konsisten dengan IDE.

---

## 3. Daftar Halaman & Struktur Menu (Pages & Routing)

### A. Area Publik (Belum Login)
- `/login` (Halaman Masuk): formulir email dan kata sandi. Setelah berhasil masuk, pengguna diarahkan ke `/dokumen`. Tidak ada tautan daftar akun.

### B. Area Pengguna Login (Staf, Manajer, Admin)
- `/dokumen` (Daftar Dokumen): kolom pencarian dengan isian nomor surat, pengirim, rentang tanggal surat, dan kata kunci isi dokumen. Hasil berisi dokumen yang boleh dilihat pengguna, maksimal 100 baris.
- `/dokumen/baru` (Unggah Dokumen Baru): formulir jenis surat (Masuk atau Keluar), nomor surat, tanggal surat, pengirim, perihal, unit, penerima (wajib untuk surat masuk), dan file pertama.
- `/dokumen/[id]` (Detail Dokumen): data surat, pratinjau file dengan watermark, tombol unduh, tombol ubah data surat, daftar riwayat versi, dan log aktivitas dokumen tersebut.
- `/dokumen/[id]/versi/baru` (Unggah Versi Baru): formulir unggah file baru dan catatan singkat perubahan. Hanya bisa diakses Admin, Manajer unit yang sama, dan pengunggah dokumen.
- `/notifikasi` (Notifikasi Surat Masuk): daftar surat masuk baru yang ditujukan kepada pengguna. Klik baris membuka `/dokumen/[id]`.

### C. Area Admin
- `/admin/pengguna` (Kelola Pengguna): daftar akun, formulir tambah akun (email, nama lengkap, kata sandi awal, peran, unit), dan formulir ubah peran serta unit.
- `/admin/log` (Log Aktivitas Seluruh Dokumen): daftar catatan log dari seluruh dokumen, diurutkan dari yang terbaru.

*(Halaman di luar daftar di atas tidak dibuat, termasuk halaman profil, halaman bantuan, dan halaman daftar akun.)*

---

## 4. Pedoman UI/UX & Design System
- **Skema Warna**:
  - Warna utama (primer): #2563EB (Biru Modern). Dipakai untuk tombol utama, tautan aktif, aksen penting, dan garis fokus input.
  - Skala turunan biru:
    - 50: #EFF6FF (latar lembut dan latar badge)
    - 100: #DBEAFE (latar baris terpilih)
    - 200: #BFDBFE (garis aktif)
    - 500: #2563EB (warna utama)
    - 600: #1D4ED8 (keadaan hover tombol utama)
    - 700: #1E40AF (keadaan active tombol utama)
    - 900: #1E3A8A (judul khusus bila diperlukan)
  - Teks di atas latar #2563EB wajib #FFFFFF. Kontras kedua warna sekitar 5,2:1, memenuhi WCAG AA.
  - Netral dengan sedikit tint biru-abu:
    - Teks utama: #0F172A
    - Teks sekunder: #475569
    - Garis tepi: #E2E8F0
    - Latar permukaan: #F8FAFC
    - Latar halaman: #FFFFFF
  - Warna status (hanya untuk status fungsional):
    - Sukses: #15803D (latar #F0FDF4)
    - Peringatan: #B45309 (latar #FFFBEB)
    - Error: #B91C1C (latar #FEF2F2)
  - Token CSS: `--color-primary: #2563EB`, `--color-primary-hover: #1D4ED8`, `--color-primary-soft: #EFF6FF`, `--color-text: #0F172A`, `--color-text-muted: #475569`, `--color-border: #E2E8F0`, `--color-surface: #F8FAFC`.
- **Tipografi**:
  - Satu keluarga font sans-serif: Inter (dimuat dengan `next/font/google`) untuk heading dan body.
  - H1 halaman: 40px desktop dan 30px mobile, bobot 600, line-height 1.2.
  - H2 bagian: 24px, bobot 600.
  - H3 kartu dan label grup: 18px, bobot 600.
  - Body: 16px, bobot 400, line-height 1.6, panjang baris maksimal sekitar 70 karakter.
  - Teks kecil (metadata, log, keterangan input): 14px, warna teks sekunder.
- **Aturan Komponen**:
  - Radius tombol dan input 6px. Radius kartu dan panel 10px. Radius badge 4px.
  - Garis tepi 1px dengan warna #E2E8F0 untuk kartu, tabel, dan input. Tidak memakai bayangan pada kartu. Bayangan tipis hanya untuk menu dropdown dan dialog.
  - Tombol tanpa bayangan. Tombol utama berlatar #2563EB dengan teks putih. Tombol sekunder berlatar putih dengan garis tepi #E2E8F0.
  - Efek hover hanya pada elemen yang bisa diklik (tombol, baris tabel yang bisa dibuka, tautan).
  - Ruang kosong (whitespace) lega: padding halaman 32px desktop dan 16px mobile, jarak antarbagian 48px.
  - Tabel memakai garis horizontal tipis, tanpa garis vertikal, dan baris pertama berlabel teks sekunder.
- **Nuansa & Vibe**: Tenang dan tertata seperti buku arsip kantor yang rapi, dengan huruf yang mudah dibaca dan ruang kosong yang lega.
- **Gambar & Aset**:
  - Tidak ada foto stok di aplikasi. Ikon memakai Lucide React (dengan ukuran 20px dan stroke 1,5).
  - Pratinjau dokumen memakai hasil render file asli (bukan gambar contoh).
  - Bila file belum bisa dipratinjau, tampilkan placeholder abu-abu netral dengan ikon dokumen dan teks "Pratinjau belum tersedia untuk format ini".
  - Teks alt untuk ikon yang bermakna dan teks alt deskriptif untuk pratinjau, misalnya "Pratinjau halaman pertama surat UM.01.02/245/V/2025".
- **Larangan UI**:
  - Jangan memakai gradien, glow, atau efek neon sebagai gaya default. Tombol dan latar berisi warna solid #2563EB.
  - Jangan menambah warna aksen kedua. Warna lain hanya untuk status sukses, peringatan, dan error.
  - Jangan menyusun daftar menu sebagai grid kartu berisi ikon, judul, dan dua baris teks yang seragam.
  - Jangan memakai emoji atau ikon sparkle sebagai ikon fitur atau penanda.
  - Jangan membuat tampilan dokumen palsu dari div kosong. Pratinjau harus berasal dari file asli.
  - Jangan memaksakan animasi. Setiap animasi memiliki versi statis untuk `prefers-reduced-motion`.
  - Jangan hanya mendesain kondisi data lengkap. Setiap komponen interaktif memiliki keadaan hover, focus yang terlihat, active, disabled, loading, kosong, dan error.
  - Jangan memakai biru bawaan framework (misalnya #3B82F6). Hanya #2563EB yang dipakai.

---

## 5. Pembagian Hak Akses Pengguna
Aplikasi ini bersifat privat: pengunjung yang belum login hanya bisa membuka halaman masuk. Seluruh fitur dokumen hanya tersedia setelah login.

| Menu / Halaman | Publik (Belum Login) | Staf | Manajer | Admin |
| :--- | :---: | :---: | :---: | :---: |
| Halaman Masuk (`/login`) | Ya | Ya | Ya | Ya |
| Daftar Dokumen (`/dokumen`) | Tidak | Terbatas | Terbatas | Ya |
| Unggah Dokumen Baru (`/dokumen/baru`) | Tidak | Ya | Ya | Ya |
| Detail Dokumen (`/dokumen/[id]`) | Tidak | Terbatas | Terbatas | Ya |
| Unggah Versi Baru (`/dokumen/[id]/versi/baru`) | Tidak | Terbatas | Terbatas | Ya |
| Ubah Data Surat | Tidak | Terbatas | Terbatas | Ya |
| Unduh Dokumen (dengan watermark) | Tidak | Terbatas | Terbatas | Ya |
| Notifikasi (`/notifikasi`) | Tidak | Ya | Ya | Ya |
| Kelola Pengguna (`/admin/pengguna`) | Tidak | Tidak | Tidak | Ya |
| Log Aktivitas Seluruh Dokumen (`/admin/log`) | Tidak | Tidak | Tidak | Ya |

Keterangan:
- Terbatas berarti hanya dokumen yang memenuhi aturan di bawah ini.
- Staf: dokumen yang diunggah sendiri, atau dokumen yang penerimanya adalah dirinya.
- Manajer: dokumen yang unitnya sama dengan unit Manajer.
- Admin: seluruh dokumen.
- Ubah data surat dan unggah versi baru: Admin, Manajer unit yang sama, dan pengunggah dokumen.

---

## 6. Alur Kerja dan Fitur Utama
*Setiap aturan di bagian ini adalah sumber kebenaran untuk Bab 3, 5, 8, 9, 10, dan 11.*

### A. Login dan Kontrol Akses Berjenjang
1. **Cara Kerja**:
   1. Pengguna membuka `/login`, mengisi email dan kata sandi, lalu menekan tombol "Masuk".
   2. Sistem memeriksa email dan kata sandi di server.
   3. Jika benar, sistem membuat sesi dan mengarahkan pengguna ke `/dokumen`.
   4. Setiap halaman dan data dokumen selalu diperiksa ulang di server menggunakan peran dan unit pengguna.
   5. Pengguna menekan "Keluar" di menu akun untuk mengakhiri sesi.
2. **Aturan Sistem**:
   - Email wajib diisi, format email valid, maksimal 190 karakter, dan unik.
   - Kata sandi wajib diisi minimal 8 karakter, memuat huruf dan angka. Disimpan dalam bentuk hash bcrypt.
   - Peran wajib salah satu dari ADMIN, MANAJER, atau STAF. Peran hanya bisa diubah oleh Admin.
   - Unit wajib diisi untuk peran MANAJER dan STAF. Untuk ADMIN, unit boleh kosong.
   - Sesi berlaku 8 jam sejak login. Setelah itu pengguna harus login ulang.
   - Login gagal 5 kali berturut-turut mengunci akun selama 15 menit. Pesan yang tampil tetap sama ("Email atau kata sandi salah") agar tidak membocorkan email yang terdaftar.
   - Akun dengan peran MANAJER hanya melihat dokumen dengan `unit_id` yang sama dengan `unit_id` pengguna.
   - Akun dengan peran STAF melihat dokumen yang `pengunggah_id` atau `penerima_id`-nya adalah dirinya.
   - Akun dengan peran ADMIN melihat seluruh dokumen.
   - Permintaan ke dokumen di luar hak akses dijawab dengan status 404 agar keberadaan dokumen tidak diketahui.
3. **Kriteria Penerimaan**:
   - Saat email dan kata sandi benar, maka pengguna masuk dan diarahkan ke `/dokumen`.
   - Saat kata sandi salah 5 kali berturut-turut, maka akun terkunci 15 menit dan pesan "Akun dikunci sementara, coba lagi beberapa menit lagi" muncul.
   - Saat Staf membuka URL dokumen milik orang lain, maka halaman "Dokumen tidak ditemukan" muncul.

### B. Penyimpanan Dokumen Surat (Surat Masuk dan Surat Keluar)
1. **Cara Kerja**:
   1. Pengguna membuka `/dokumen/baru` lalu memilih jenis surat: "Surat Masuk" atau "Surat Keluar".
   2. Pengguna mengisi nomor surat, tanggal surat, pengirim, perihal, unit, dan penerima (wajib untuk surat masuk).
   3. Pengguna memilih satu file dokumen (semua format kantor yang didukung).
   4. Pengguna menekan "Simpan Dokumen".
   5. Sistem memeriksa data dan file, menyimpan file ke folder privat, membuat versi pertama dengan status OCR MENUNGGU, dan mencatat log UNGGAH.
   6. Jika jenisnya Surat Masuk, sistem membuat notifikasi untuk penerima.
   7. Pengguna diarahkan ke `/dokumen/[id]`.
2. **Aturan Sistem**:
   - Jenis surat wajib: MASUK atau KELUAR.
   - Nomor surat wajib, maksimal 100 karakter, dan unik di seluruh aplikasi. Jika sudah ada, tampilkan "Nomor surat sudah terdaftar".
   - Tanggal surat wajib, tidak boleh lebih dari hari ini ditambah 1 hari, dan formatnya dd/mm/yyyy di tampilan.
   - Pengirim wajib, maksimal 150 karakter. Untuk surat keluar, diisi nama instansi atau unit pembuat surat.
   - Perihal wajib, maksimal 255 karakter.
   - Unit wajib dipilih dari daftar unit yang aktif. Untuk Manajer dan Staf, unit otomatis sama dengan unit pengguna dan tidak bisa diubah.
   - Penerima wajib untuk jenis MASUK, dipilih dari pengguna aktif. Untuk jenis KELUAR, penerima boleh kosong.
   - File wajib, maksimal 20 MB, dan ekstensi yang diterima adalah pdf, doc, docx, xls, xlsx, ppt, pptx, odt, ods, odp, txt, jpg, jpeg, png, tif, tiff.
   - Sistem memeriksa ekstensi dan tipe MIME di server. File yang ekstensinya tidak diterima ditolak dengan pesan "Format file tidak didukung".
   - Nama file asli disimpan sebagai data. Nama file di folder penyimpanan memakai kode acak (UUID) agar tidak bisa ditebak.
   - Sistem menghitung checksum SHA-256 untuk setiap versi file.
   - Jika penyimpanan file gagal, data dokumen tidak disimpan dan pengguna melihat pesan "Dokumen gagal disimpan, coba lagi".
3. **Kriteria Penerimaan**:
   - Saat formulir surat masuk lengkap dan file PDF 2 MB diunggah, maka dokumen tersimpan dan halaman detail menampilkan status OCR "Menunggu".
   - Saat nomor surat yang sudah ada diisi, maka pesan "Nomor surat sudah terdaftar" muncul dan data tidak tersimpan.
   - Saat file berukuran 25 MB dipilih, maka pesan "Ukuran file maksimal 20 MB" muncul.
   - Saat surat masuk berhasil disimpan dengan penerima Staf tertentu, maka satu notifikasi tercatat untuk penerima tersebut.

### C. OCR Teks untuk Pencarian
1. **Cara Kerja**:
   1. Setiap versi file yang baru disimpan masuk antrean OCR dengan status MENUNGGU.
   2. Worker OCR mengambil satu versi dari antrean, mengubah status menjadi PROSES.
   3. Worker mengekstrak teks sesuai jenis file.
   4. Jika berhasil, teks disimpan di kolom `teks_ocr` dan status menjadi SELESAI.
   5. Jika gagal, status menjadi GAGAL dan pesan singkat disimpan di `pesan_ocr`.
   6. Pada halaman detail, status OCR ditampilkan sebagai teks: "Menunggu", "Diproses", "Selesai", atau "Gagal".
2. **Aturan Sistem**:
   - PDF berteks: teks diambil langsung dari lapisan teks PDF.
   - PDF hasil scan, JPG, JPEG, PNG, dan TIFF: teks diambil dengan OCR (tesseract.js, bahasa ind+eng).
   - DOCX, ODT, TXT: teks diambil dari isi dokumen.
   - XLSX, ODS: teks diambil dari seluruh sel lembar kerja.
   - PPTX, ODP: teks diambil dari seluruh bingkai teks slide.
   - DOC, XLS, PPT (format lama): diproses sesuai kemampuan library. Jika tidak terbaca, status GAGAL.
   - Satu versi dibatasi maksimal 300 detik proses OCR. Lewat dari itu dianggap GAGAL dengan pesan "Waktu proses OCR habis".
   - Dokumen dengan status OCR GAGAL tetap bisa dicari berdasarkan nomor surat, pengirim, dan tanggal.
   - Jika teks melebihi 2 juta karakter, teks dipotong sampai 2 juta karakter dan log server mencatat pemotongan.
   - Pencarian kata kunci hanya mengembalikan versi terbaru dari setiap dokumen.
3. **Kriteria Penerimaan**:
   - Saat PDF berteks selesai diproses, maka status menjadi "Selesai" dan kata yang ada di dalam PDF bisa ditemukan dari kolom kata kunci.
   - Saat gambar JPG berisi tulisan dan OCR selesai, maka status menjadi "Selesai" dan kata dari gambar bisa ditemukan.
   - Saat file rusak sehingga tidak bisa dibaca, maka status menjadi "Gagal" dan dokumen tetap muncul di pencarian nomor surat.

### D. Watermark Dokumen
1. **Cara Kerja**:
   1. Pengguna membuka pratinjau atau menekan "Unduh" pada `/dokumen/[id]`.
   2. Sistem memeriksa hak akses pengguna terhadap dokumen tersebut.
   3. Untuk PDF dan gambar, sistem membuat salinan sementara dengan watermark berisi nama dan waktu pengunduh.
   4. Salinan berwatermark dikirim ke pengguna. File asli di penyimpanan tidak pernah diubah.
   5. Sistem mencatat log BUKA (saat pratinjau) atau UNDUH (saat unduh).
2. **Aturan Sistem**:
   - Teks watermark: "Diunduh oleh [nama lengkap] ([email]) pada [dd/mm/yyyy HH:mm]".
   - Posisi watermark diagonal di tengah halaman, opasitas 15 persen, warna abu-abu #475569.
   - Watermark dibuat ulang setiap kali pengguna membuka atau mengunduh, sehingga waktu dan nama selalu sesuai pengguna yang meminta.
   - Dokumen Office dikirim dalam format asli sesuai Pertanyaan Terbuka pada Bab 2 (menunggu keputusan user).
   - Pratinjau di browser hanya untuk PDF dan gambar. Format lain hanya bisa diunduh.
   - Permintaan unduh tanpa hak akses ditolak dengan status 404.
   - Salinan sementara dihapus dari server setelah respons selesai dikirim.
3. **Kriteria Penerimaan**:
   - Saat Staf membuka pratinjau PDF miliknya, maka watermark bertuliskan namanya dan waktu saat itu tampak di setiap halaman.
   - Saat Manajer mengunduh gambar JPG dari unitnya, maka file yang diterima memuat watermark dengan nama Manajer tersebut.
   - Saat file asli di penyimpanan dibuka langsung tanpa melalui aplikasi, maka file tidak memiliki watermark, karena file asli tidak dapat diakses dari luar aplikasi.

### E. Pencarian Dokumen
1. **Cara Kerja**:
   1. Pengguna membuka `/dokumen`.
   2. Pengguna mengisi salah satu atau beberapa kolom: nomor surat, pengirim, tanggal surat dari, tanggal surat sampai, atau kata kunci isi dokumen.
   3. Pengguna menekan "Cari".
   4. Sistem menampilkan dokumen yang sesuai dan boleh dilihat pengguna, diurutkan dari tanggal surat terbaru.
2. **Aturan Sistem**:
   - Nomor surat dicocokkan sebagian (mengandung teks yang diketik), tanpa membedakan huruf besar dan kecil.
   - Pengirim dicocokkan sebagian, tanpa membedakan huruf besar dan kecil.
   - Rentang tanggal: tanggal dari tidak boleh lebih besar dari tanggal sampai.
   - Kata kunci isi dokumen dicari dengan FULLTEXT pada `teks_ocr` versi terbaru. Kata kunci minimal 3 karakter.
   - Jika semua kolom kosong, sistem menampilkan 100 dokumen terbaru yang boleh dilihat pengguna.
   - Hasil maksimal 100 baris. Jika lebih, tampil keterangan "Menampilkan 100 hasil teratas, persempit pencarian".
   - Jika tidak ada hasil, tampil "Tidak ada dokumen yang cocok dengan pencarian ini".
3. **Kriteria Penerimaan**:
   - Saat nomor surat "UM.01.02/245" diketik, maka dokumen dengan nomor tersebut muncul di daftar.
   - Saat tanggal dari 01/05/2025 dan sampai 31/05/2025 dipilih, maka hanya dokumen dengan tanggal surat pada rentang tersebut yang muncul.
   - Saat kata "anggaran" diketik dan ada dokumen OCR yang memuat kata itu, maka dokumen tersebut muncul meskipun nomor suratnya tidak cocok.

### F. Riwayat Versi Dokumen
1. **Cara Kerja**:
   1. Pengguna yang berhak membuka `/dokumen/[id]/versi/baru`.
   2. Pengguna memilih file baru dan mengisi catatan singkat perubahan (opsional).
   3. Pengguna menekan "Unggah Versi".
   4. Sistem menyimpan file sebagai versi berikutnya, menjalankan OCR untuk versi tersebut, dan mencatat log UBAH.
   5. Pada bagian "Riwayat Versi" di `/dokumen/[id]`, setiap versi tampil dengan nomor versi, nama file, tanggal unggah, dan nama pengunggah. Setiap versi bisa diunduh dengan watermark.
2. **Aturan Sistem**:
   - Nomor versi dimulai dari 1 dan naik satu untuk setiap unggahan. Nomor tidak pernah dipakai ulang.
   - Versi lama tidak pernah dihapus atau ditimpa.
   - Versi terbaru menjadi versi aktif yang dipakai pratinjau dan pencarian kata kunci.
   - Aturan format dan ukuran file sama dengan aturan di bagian B.
   - Catatan perubahan maksimal 255 karakter dan boleh kosong.
   - Unggah versi dibatasi untuk Admin, Manajer dengan unit sama, dan pengunggah dokumen.
   - Pengguna yang tidak berhak mendapat status 404.
3. **Kriteria Penerimaan**:
   - Saat versi kedua diunggah, maka riwayat versi menampilkan dua baris (versi 1 dan versi 2) dan versi 2 menjadi versi aktif.
   - Saat versi 1 diunduh dari riwayat, maka file yang diterima adalah file versi 1 dengan watermark.
   - Saat versi baru diunggah, maka status OCR versi baru dimulai dari MENUNGGU tanpa mengubah status versi lama.

### G. Log Aktivitas
1. **Cara Kerja**:
   1. Setiap kali pengguna membuka pratinjau, mengunduh, membuat, atau mengubah dokumen, sistem menulis satu baris log.
   2. Pada bagian "Log Aktivitas" di `/dokumen/[id]`, pengguna yang boleh melihat dokumen tersebut melihat daftar log dokumen itu.
   3. Admin melihat seluruh log di `/admin/log`.
2. **Aturan Sistem**:
   - Aksi yang dicatat: BUKA (pratinjau), UNDUH, UBAH (ubah data surat atau unggah versi), dan UNGGAH (buat dokumen baru).
   - Setiap log menyimpan: waktu, nama pengguna, aksi, nomor surat dokumen, dan alamat IP.
   - Log tidak bisa diubah atau dihapus dari antarmuka aplikasi.
   - Daftar log diurutkan dari yang terbaru dan maksimal 100 baris per tampilan.
   - Log di halaman detail dokumen hanya menampilkan log dokumen tersebut.
   - Dokumen yang tidak boleh dilihat pengguna tidak menampilkan log apa pun.
3. **Kriteria Penerimaan**:
   - Saat Staf A membuka pratinjau dokumen, maka log BUKA dengan nama Staf A dan waktu saat itu muncul di daftar log dokumen.
   - Saat Admin membuka `/admin/log`, maka log dari seluruh dokumen muncul dengan urutan terbaru di atas.
   - Saat Manajer membuka detail dokumen unitnya, maka log dokumen tersebut tampil, tetapi halaman `/admin/log` tidak bisa dibuka dan mengembalikan status 404.

### H. Notifikasi Surat Masuk Baru
1. **Cara Kerja**:
   1. Saat surat masuk berhasil disimpan, sistem membuat satu notifikasi untuk penerima.
   2. Ikon lonceng di menu atas menampilkan jumlah notifikasi yang belum dibuka.
   3. Pengguna membuka `/notifikasi` untuk melihat daftar notifikasi.
   4. Saat pengguna menekan salah satu notifikasi, sistem membuka `/dokumen/[id]` dan mengisi `dibaca_pada` jika belum terisi.
2. **Aturan Sistem**:
   - Notifikasi hanya dibuat untuk dokumen jenis MASUK.
   - Penerima notifikasi hanya pengguna yang dipilih sebagai penerima.
   - Teks notifikasi: "Surat masuk baru: [perihal] dari [pengirim] (No. [nomor surat])".
   - Notifikasi berisi maksimal 255 karakter.
   - Notifikasi yang sudah dibuka (`dibaca_pada` terisi) tidak dihitung di lonceng.
   - Daftar notifikasi maksimal 100 baris, diurutkan dari yang terbaru.
   - Tidak ada notifikasi lewat email atau aplikasi lain.
   - Jika penerima sudah tidak aktif, notifikasi tetap tersimpan tetapi tidak dikirim ke siapa pun.
3. **Kriteria Penerimaan**:
   - Saat surat masuk untuk Staf Rina disimpan, maka lonceng Rina bertambah satu dan notifikasi baru muncul di `/notifikasi`.
   - Saat Rina membuka notifikasi tersebut, maka angka di lonceng berkurang satu.
   - Saat surat keluar disimpan, maka tidak ada notifikasi yang dibuat.

### I. Kelola Pengguna (Admin)
1. **Cara Kerja**:
   1. Admin membuka `/admin/pengguna` dan melihat daftar akun.
   2. Admin menekan "Tambah Pengguna", mengisi email, nama lengkap, kata sandi awal, peran, dan unit, lalu menyimpan.
   3. Admin dapat mengubah peran dan unit akun yang sudah ada.
2. **Aturan Sistem**:
   - Email unik. Jika sudah ada, tampilkan "Email sudah terdaftar".
   - Kata sandi awal mengikuti aturan di bagian A dan disimpan dalam bentuk hash.
   - Akun tidak bisa mengubah peran dirinya sendiri.
   - Hanya Admin yang dapat mengakses `/admin/pengguna`.
3. **Kriteria Penerimaan**:
   - Saat Admin menambah akun Staf dengan email baru, maka akun tersebut muncul di daftar dan bisa dipakai untuk masuk.
   - Saat Admin memasukkan email yang sudah ada, maka pesan "Email sudah terdaftar" muncul.
   - Saat Manajer membuka `/admin/pengguna`, maka halaman tidak bisa diakses dan mengembalikan status 404.

---

## 7. Alur Navigasi & Arsitektur Layout

### Arsitektur Layout (Persisten)
- **Layout Publik**: Dipakai oleh `/login`. Berisi logo teks "Arsip Kantor" di tengah atas dan formulir masuk di tengah halaman. Tidak ada menu navigasi.
- **Layout Aplikasi**: Dipakai oleh seluruh halaman setelah login. Berisi bilah atas dengan logo "Arsip Kantor" di kiri, menu "Dokumen", "Notifikasi" (dengan jumlah belum dibuka), dan menu "Admin" (hanya untuk Admin, berisi "Kelola Pengguna" dan "Log Aktivitas"), serta menu akun di kanan berisi nama pengguna, peran, dan tombol "Keluar".
- Konten berada di tengah dengan lebar maksimal 1120px. Tidak ada sidebar dan tidak ada footer.

### Bagan Alur (Flowchart)
```mermaid
flowchart TD
    A[Pengguna membuka aplikasi] --> B[Halaman Masuk]
    B --> C{Email dan kata sandi benar?}
    C -- Tidak --> B
    C -- Ya --> D[Daftar Dokumen]
    D --> E[Cari dokumen]
    D --> F[Unggah Dokumen Baru]
    F --> G[Simpan dan OCR di latar belakang]
    G --> H[Notifikasi penerima jika surat masuk]
    D --> I[Detail Dokumen]
    I --> J[Pratinjau atau unduh dengan watermark]
    I --> K[Unggah Versi Baru]
    I --> L[Lihat Log Aktivitas]
    H --> M[Notifikasi di halaman Notifikasi]
    M --> I
```

---

## 8. Kebutuhan Non-Fungsional (SEO, Keamanan, & Performa)
- **SEO**: Tidak relevan. Aplikasi ini bersifat privat dan seluruh halaman setelah login tidak boleh diindeks mesin pencari. Halaman `/login` memakai judul "Masuk | Arsip Kantor" dan deskripsi "Masuk ke sistem arsip surat masuk dan surat keluar". Tambahkan `<meta name="robots" content="noindex, nofollow">` pada seluruh halaman.
- **Keamanan**:
  - Validasi semua input di sisi server (Route Handler dan Server Action) menggunakan Zod. Validasi di browser hanya untuk kenyamanan.
  - Setiap route dan Server Action memeriksa sesi dan hak akses sebelum membaca atau mengubah data.
  - Cookie sesi: HttpOnly, Secure, SameSite Lax. Token sesi disimpan dalam bentuk hash di tabel `sesi`.
  - Escape otomatis dari React untuk seluruh teks yang berasal dari pengguna. Jangan memakai `dangerouslySetInnerHTML` untuk isi dokumen.
  - File disimpan di folder privat di luar folder publik. Nama file memakai UUID. Tipe file diperiksa dari isi dan ekstensi.
  - Header keamanan: Content-Security-Policy dasar, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin.
  - Pembatasan percobaan login (5 kali, lalu kunci 15 menit) dan rate limit untuk unggah file.
  - Setiap akses unduh dan pratinjau dicatat di log.
- **Aksesibilitas**:
  - Kontras teks minimal WCAG AA (4,5:1). Teks putih di atas #2563EB memenuhi batas ini.
  - Setiap input memiliki `label` yang terhubung. Pesan error terhubung dengan `aria-describedby`.
  - Navigasi keyboard penuh. Fokus terlihat dengan cincin 2px #2563EB dengan jarak 2px.
  - Setiap ikon yang bermakna memiliki teks alt atau `aria-label`. Pratinjau dokumen memiliki teks alt deskriptif.
  - Tabel memakai `th` dengan `scope`.
- **Performa**:
  - Pratinjau PDF dimuat bertahap per halaman dan tidak dimuat seluruhnya di awal.
  - OCR dijalankan di worker terpisah agar tidak memblokir permintaan halaman.
  - Komponen pratinjau dan editor berat dimuat dengan `next/dynamic`.
  - Pencarian dibatasi 100 hasil dan memakai indeks FULLTEXT dan indeks kolom nomor surat, tanggal surat, dan pengirim.
  - Gambar ikon memakai SVG dari Lucide, tanpa gambar bitmap besar.
- **Risiko & Perlindungan Data**:
  - Risiko: dokumen kantor bersifat rahasia. Perlindungan minimum: kontrol akses di server, file privat, watermark pada setiap unduhan, log seluruh aktivitas, dan sesi terbatas 8 jam.
  - Risiko: unduhan dokumen yang difoto ulang tetap bisa disebarkan. Watermark membantu melacak asal unduhan, tetapi tidak mencegah pengambilan gambar layar. Ini batas dari watermark.
  - Risiko: kata sandi lemah. Perlindungan: aturan minimal 8 karakter dengan huruf dan angka, hash bcrypt, dan penguncian sementara.
  - Risiko: cadangan data. Database dan folder penyimpanan file harus dicadangkan rutin oleh pengelola server (di luar cakupan aplikasi).

---

## 9. Panduan Bahasa, Copywriting, & Data Dummy
- **Gaya Bahasa**: Formal, lugas, dan membumi. Memakai "Anda" untuk pengguna dan kata kerja tegas. Istilah kantor yang umum dipakai: surat masuk, surat keluar, nomor surat, perihal, dan unit.
- **Larangan Copywriting**:
  - Jangan memakai kata pengisi seperti "Revolusioner", "Seamless", "Unlock", "Elevate", "Tingkatkan produktivitas Anda", atau "Solusi terbaik". Gunakan kata kerja konkret dan hasil yang bisa dicek, misalnya "Cari surat dengan nomor surat dalam 1 langkah".
  - Jangan memakai tanda hubung panjang (em-dash atau en-dash) di teks UI. Gunakan koma, titik dua, kurung, atau kalimat baru.
  - Jangan memakai nama generik seperti "John Doe", "Lorem Ipsum", atau avatar inisial sebagai contoh data.
  - Jangan menulis klaim mutlak seperti "Tidak bisa dibobol", "100% aman", atau "Anti bocor". Gunakan kalimat yang menyebut perlindungan dan batasnya, misalnya "Setiap unduhan diberi watermark dengan nama dan waktu pengunduh".
  - Jangan menulis pesan error yang menyalahkan pengguna atau membocorkan informasi sistem, misalnya "Email tidak ada di database".
- **Contoh Teks Kunci**:
  - Judul halaman masuk: "Masuk ke Arsip Kantor"
  - Tombol login: "Masuk"
  - Pesan login gagal: "Email atau kata sandi salah. Periksa kembali lalu coba lagi."
  - Pesan akun terkunci: "Akun dikunci sementara selama 15 menit karena beberapa kali gagal masuk."
  - Judul daftar: "Daftar Dokumen"
  - Pesan kosong daftar: "Belum ada dokumen yang bisa Anda lihat. Unggah surat pertama Anda lewat tombol Unggah Dokumen."
  - Tombol unggah: "Unggah Dokumen"
  - Tombol simpan: "Simpan Dokumen"
  - Pesan sukses simpan: "Dokumen berhasil disimpan. OCR sedang berjalan di latar belakang."
  - Pesan error nomor surat: "Nomor surat sudah terdaftar. Gunakan nomor lain atau periksa dokumen yang ada."
  - Pesan error ukuran file: "Ukuran file melebihi 20 MB. Kecilkan file lalu unggah ulang."
  - Pesan error format: "Format file tidak didukung. Pilih file dengan format dokumen kantor yang didukung."
  - Pesan notifikasi: "Surat masuk baru: Undangan rapat koordinasi anggaran triwulan II dari Dinas Pendidikan Kota Bandung"
  - Pesan kosong notifikasi: "Belum ada surat masuk baru untuk Anda."
  - Pesan dokumen tidak ditemukan: "Dokumen tidak ditemukan atau Anda tidak memiliki akses ke dokumen ini."
- **Instruksi Data Dummy**: JANGAN PERNAH MENGGUNAKAN "Lorem Ipsum". Selalu gunakan data dummy berbahasa Indonesia yang relevan dengan konteks aplikasi.
  - Unit: UMUM (Bagian Umum), KEUANGAN (Bagian Keuangan), SDM (Bagian Sumber Daya Manusia).
  - Pengguna:
    - Siti Nurhaliza (Admin, siti.nurhaliza@arsip.test, unit kosong)
    - Dedi Kurniawan (Manajer, dedi.kurniawan@arsip.test, unit KEUANGAN)
    - Rina Oktaviani (Staf, rina.oktaviani@arsip.test, unit UMUM)
    - Agus Setiawan (Staf, agus.setiawan@arsip.test, unit KEUANGAN)
  - Dokumen contoh:
    - Surat Masuk, nomor UM.01.02/245/V/2025, tanggal 12/05/2025, pengirim Dinas Pendidikan Kota Bandung, perihal Undangan rapat koordinasi anggaran triwulan II, unit UMUM, penerima Rina Oktaviani.
    - Surat Keluar, nomor KU.04.01/118/V/2025, tanggal 14/05/2025, pengirim Bagian Keuangan, perihal Permohonan pencairan dana operasional bulan Mei, unit KEUANGAN.
  - Kata kunci contoh pencarian: "anggaran", "pencairan", "undangan".

---

## 10. Fondasi Teknis (Untuk Tim Pengembang / Programmer & AI)
- **Bahasa & Framework**: Next.js (App Router, TypeScript, versi stabil terbaru) dengan MariaDB sebagai database. Seluruh logika server berada di Route Handler dan Server Action Next.js. Tidak ada backend terpisah. Worker OCR berupa skrip Node.js yang berjalan dari folder yang sama (`npm run worker`).
- **Tampilan Antarmuka (UI)**: Tailwind CSS dengan token warna dari Bab 4, komponen dasar dari shadcn/ui (Button, Input, Label, Table, Dialog, DropdownMenu, Badge), ikon Lucide React, dan font Inter dari `next/font/google`.
- **Autentikasi**: Custom email dan kata sandi. Hash bcrypt (library bcryptjs). Sesi disimpan di tabel `sesi` dengan token acak 32 byte yang disimpan dalam bentuk SHA-256 hash. Cookie bernama `arsip_sesi`.
- **Database**: MariaDB 10.11 atau lebih baru dengan ORM Drizzle (driver mysql2). Indeks FULLTEXT pada `dokumen_versi.teks_ocr` ditambahkan lewat migrasi SQL mentah.
- **Library tambahan yang dipakai (hanya untuk kebutuhan nyata)**:
  - pdf-parse (teks PDF), mammoth (DOCX), xlsx (XLSX dan ODS), tesseract.js (OCR gambar dan PDF scan), pdf-lib (watermark PDF), sharp (watermark gambar), zod (validasi), bcryptjs (kata sandi).
- **Larangan Kode**:
  - Jangan membuat abstraksi, lapisan, atau file pembantu untuk satu pemakaian. Tulis kode langsung di tempat dipakai.
  - Jangan menambah library bila fitur bisa dibuat dengan bawaan Next.js dan TypeScript. Library hanya untuk kebutuhan yang disebut di Bab 10.
  - Jangan meninggalkan TODO, kode mati, data mock di jalur produksi, console.log debug, atau fungsi palsu yang selalu berhasil.
  - Jangan menelan error (try/catch kosong). Tampilkan pesan yang jelas ke pengguna dan catat detailnya di log server.
  - Jangan memakai tipe `any` atau `unknown` tanpa pemeriksaan. Tipe eksplisit wajib untuk data dokumen, pengguna, dan log.
  - Jangan memeriksa hak akses hanya di browser. Pemeriksaan selalu dilakukan di server untuk setiap permintaan.
  - Jangan menyimpan file di folder `public` atau mengirim path penyimpanan ke browser.
- **Struktur Skema Database Nyata** (Drizzle ORM, `src/db/schema.ts`):

```typescript
import {
  mysqlTable,
  bigint,
  int,
  varchar,
  longtext,
  char,
  date,
  datetime,
  timestamp,
  mysqlEnum,
  uniqueIndex,
  index,
} from 'drizzle-orm/mysql-core';

export const unit = mysqlTable('unit', {
  id: int('id').autoincrement().primaryKey(),
  kode: varchar('kode', { length: 20 }).notNull().unique(),
  nama: varchar('nama', { length: 100 }).notNull(),
});

export const pengguna = mysqlTable(
  'pengguna',
  {
    id: int('id').autoincrement().primaryKey(),
    email: varchar('email', { length: 190 }).notNull(),
    namaLengkap: varchar('nama_lengkap', { length: 120 }).notNull(),
    kataSandiHash: varchar('kata_sandi_hash', { length: 255 }).notNull(),
    peran: mysqlEnum('peran', ['ADMIN', 'MANAJER', 'STAF']).notNull(),
    unitId: int('unit_id').references(() => unit.id),
    gagalLogin: int('gagal_login').notNull().default(0),
    terkunciSampai: datetime('terkunci_sampai'),
    dibuatPada: timestamp('dibuat_pada').notNull().defaultNow(),
  },
  (t) => [uniqueIndex('uq_pengguna_email').on(t.email)],
);

export const sesi = mysqlTable(
  'sesi',
  {
    id: char('id', { length: 64 }).primaryKey(),
    penggunaId: int('pengguna_id').notNull().references(() => pengguna.id),
    kedaluwarsaPada: datetime('kedaluwarsa_pada').notNull(),
    dibuatPada: timestamp('dibuat_pada').notNull().defaultNow(),
  },
  (t) => [index('idx_sesi_pengguna').on(t.penggunaId)],
);

export const dokumen = mysqlTable(
  'dokumen',
  {
    id: int('id').autoincrement().primaryKey(),
    jenis: mysqlEnum('jenis', ['MASUK', 'KELUAR']).notNull(),
    nomorSurat: varchar('nomor_surat', { length: 100 }).notNull(),
    tanggalSurat: date('tanggal_surat', { mode: 'string' }).notNull(),
    pengirim: varchar('pengirim', { length: 150 }).notNull(),
    perihal: varchar('perihal', { length: 255 }).notNull(),
    unitId: int('unit_id').notNull().references(() => unit.id),
    pengunggahId: int('pengunggah_id').notNull().references(() => pengguna.id),
    penerimaId: int('penerima_id').references(() => pengguna.id),
    dibuatPada: timestamp('dibuat_pada').notNull().defaultNow(),
    diubahPada: timestamp('diubah_pada').notNull().defaultNow().onUpdateNow(),
  },
  (t) => [
    uniqueIndex('uq_dokumen_nomor').on(t.nomorSurat),
    index('idx_dokumen_tanggal').on(t.tanggalSurat),
    index('idx_dokumen_pengirim').on(t.pengirim),
    index('idx_dokumen_unit').on(t.unitId),
  ],
);

export const dokumenVersi = mysqlTable(
  'dokumen_versi',
  {
    id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
    dokumenId: int('dokumen_id').notNull().references(() => dokumen.id),
    versiKe: int('versi_ke').notNull(),
    namaFileAsli: varchar('nama_file_asli', { length: 255 }).notNull(),
    pathPenyimpanan: varchar('path_penyimpanan', { length: 500 }).notNull(),
    tipeMime: varchar('tipe_mime', { length: 100 }).notNull(),
    ukuranByte: int('ukuran_byte', { unsigned: true }).notNull(),
    sha256: char('sha256', { length: 64 }).notNull(),
    catatan: varchar('catatan', { length: 255 }),
    teksOcr: longtext('teks_ocr'),
    statusOcr: mysqlEnum('status_ocr', ['MENUNGGU', 'PROSES', 'SELESAI', 'GAGAL'])
      .notNull()
      .default('MENUNGGU'),
    pesanOcr: varchar('pesan_ocr', { length: 255 }),
    diunggahOleh: int('diunggah_oleh').notNull().references(() => pengguna.id),
    diunggahPada: timestamp('diunggah_pada').notNull().defaultNow(),
  },
  (t) => [uniqueIndex('uq_versi_dokumen').on(t.dokumenId, t.versiKe)],
);

export const logAktivitas = mysqlTable(
  'log_aktivitas',
  {
    id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
    penggunaId: int('pengguna_id').notNull().references(() => pengguna.id),
    dokumenId: int('dokumen_id').references(() => dokumen.id),
    aksi: mysqlEnum('aksi', ['BUKA', 'UNDUH', 'UBAH', 'UNGGAH']).notNull(),
    ipAddress: varchar('ip_address', { length: 45 }),
    dibuatPada: timestamp('dibuat_pada').notNull().defaultNow(),
  },
  (t) => [index('idx_log_dokumen').on(t.dokumenId, t.dibuatPada)],
);

export const notifikasi = mysqlTable(
  'notifikasi',
  {
    id: bigint('id', { mode: 'number', unsigned: true }).autoincrement().primaryKey(),
    penerimaId: int('penerima_id').notNull().references(() => pengguna.id),
    dokumenId: int('dokumen_id').notNull().references(() => dokumen.id),
    pesan: varchar('pesan', { length: 255 }).notNull(),
    dibuatPada: timestamp('dibuat_pada').notNull().defaultNow(),
    dibacaPada: datetime('dibaca_pada'),
  },
  (t) => [index('idx_notifikasi_penerima').on(t.penerimaId, t.dibacaPada)],
);
```

*Catatan migrasi: jalankan `ALTER TABLE dokumen_versi ADD FULLTEXT INDEX ft_teks_ocr (teks_ocr);` setelah migrasi Drizzle dibuat.*

### Variabel Lingkungan (`.env.example`)
```env
# Koneksi MariaDB
DATABASE_URL=mysql://arsip_user:ganti_kata_sandi@localhost:3306/arsip_kantor

# Alamat aplikasi (untuk tautan dan cookie)
APP_URL=http://localhost:3000

# Folder privat untuk file dokumen (di luar folder public)
STORAGE_DIR=./storage-privat

# Batas ukuran file unggahan dalam MB
MAX_UPLOAD_MB=20

# Lama sesi login dalam jam
SESSION_TTL_HOURS=8

# Bahasa OCR (Tesseract)
OCR_BAHASA=ind+eng

# Batas waktu satu proses OCR dalam detik
OCR_TIMEOUT_DETIK=300
```

### Panduan README
- Satu kalimat yang menjelaskan apa itu Arsip Kantor, tanpa klaim mutlak dan tanpa emoji.
- Cara menjalankan lokal dalam 5 langkah: instal dependensi, salin `.env.example` menjadi `.env`, jalankan migrasi Drizzle lalu perintah FULLTEXT, jalankan `npm run dev`, dan jalankan `npm run worker` di terminal terpisah.
- Daftar variabel lingkungan yang sama persis dengan `.env.example`, tanpa nilai rahasia.
- Fitur utama yang sama persis dengan Bab 2 "Yang Dikerjakan". Tanpa badge, tanpa emoji, dan tanpa klaim "production-ready" atau "enterprise-grade".
- Cara deploy: build dengan `npm run build`, jalankan `npm start`, pastikan folder `STORAGE_DIR` ada dan bisa ditulis, dan jalankan worker sebagai proses terpisah.

---

## 11. Tahapan Pengerjaan & Task Breakdown (Actionable Work Breakdown Structure)
*Daftar tugas terstruktur dan terurut dengan format checklist markdown `- [ ] **Task X.Y**`, agar AI coding assistant bisa mengerjakan proyek langkah demi langkah tanpa kehabisan context window.*

### Tahap 1: Fondasi Proyek, UI/UX, & Semua Halaman (Dummy Data)
*Tujuan: Membangun seluruh antarmuka visual secara 100% lengkap dan responsif menggunakan data dummy sebelum menyentuh database.*
- [ ] **Task 1.1 (Foundations & Design System)**: Setup proyek Next.js (App Router, TypeScript), Tailwind CSS, token warna #2563EB beserta skalanya dari Bab 4, font Inter, dan komponen dasar (Button, Input, Label, Table, Dialog, DropdownMenu, Badge).
- [ ] **Task 1.2 (Layout & Navigasi)**: Buat Layout Publik untuk `/login` dan Layout Aplikasi dengan bilah atas (menu Dokumen, Notifikasi dengan jumlah belum dibuka, menu Admin khusus ADMIN, menu akun dengan tombol Keluar) sesuai Bab 7, memakai data dummy.
- [ ] **Task 1.3 (Halaman Masuk `/login`)**: Formulir email dan kata sandi dengan label, pesan error dummy, dan keadaan loading, disabled, serta error sesuai Bab 9.
- [ ] **Task 1.4 (Daftar Dokumen `/dokumen`)**: Kolom pencarian nomor surat, pengirim, rentang tanggal, dan kata kunci isi dokumen; tabel hasil dengan 100 baris dummy maksimal; pesan kosong sesuai Bab 9.
- [ ] **Task 1.5 (Unggah Dokumen Baru `/dokumen/baru`)**: Formulir jenis surat (Masuk atau Keluar), nomor surat, tanggal surat, pengirim, perihal, unit, penerima (wajib untuk MASUK), dan input file, dengan data dummy dan keadaan error.
- [ ] **Task 1.6 (Detail Dokumen `/dokumen/[id]`)**: Data surat, area pratinjau PDF dan gambar dengan placeholder netral bila belum tersedia, tombol Unduh, tombol Ubah Data Surat, panel Riwayat Versi, dan panel Log Aktivitas dengan data dummy.
- [ ] **Task 1.7 (Unggah Versi Baru `/dokumen/[id]/versi/baru`)**: Formulir input file dan catatan perubahan (maksimal 255 karakter) dengan data dummy.
- [ ] **Task 1.8 (Notifikasi `/notifikasi`)**: Daftar notifikasi surat masuk dengan data dummy dan pesan kosong sesuai Bab 9.
- [ ] **Task 1.9 (Kelola Pengguna `/admin/pengguna`)**: Tabel akun dummy, formulir tambah akun (email, nama, kata sandi awal, peran, unit), dan formulir ubah peran serta unit.
- [ ] **Task 1.10 (Log Aktivitas `/admin/log`)**: Tabel log dummy seluruh dokumen dengan kolom waktu, pengguna, aksi, nomor surat, dan IP.

### Tahap 2: Database, Backend, & Logika Fitur
*Tujuan: Menghidupkan seluruh fitur dengan MariaDB, OCR, dan watermark sesuai Bab 6, tanpa mengubah tampilan dari Tahap 1.*
- [ ] **Task 2.1 (Skema & Migrasi Database)**: Buat `src/db/schema.ts` sesuai Bab 10 untuk tabel unit, pengguna, sesi, dokumen, dokumen_versi, log_aktivitas, dan notifikasi, lalu jalankan migrasi dan tambahkan indeks FULLTEXT `ft_teks_ocr` pada `dokumen_versi.teks_ocr`. Seed tiga unit dan empat pengguna dummy dari Bab 9.
- [ ] **Task 2.2 (Login, Sesi, & Penguncian Akun)**: Implementasi `/login` dengan bcryptjs, tabel `sesi` (token hash SHA-256), cookie `arsip_sesi`, masa berlaku 8 jam, dan penguncian 5 kali gagal selama 15 menit sesuai Bab 6 bagian A. Implementasi tombol Keluar.
- [ ] **Task 2.3 (Kontrol Akses Berjenjang)**: Buat fungsi pemeriksaan hak akses di server untuk peran ADMIN, MANAJER (unit sama), dan STAF (pengunggah atau penerima). Terapkan pada seluruh route dokumen dan kembalikan status 404 untuk akses tanpa izin sesuai Bab 6 bagian A.
- [ ] **Task 2.4 (Unggah Dokumen & Penyimpanan Privat)**: Implementasi Server Action untuk `/dokumen/baru` dengan validasi Zod, pemeriksaan nomor surat unik, pemeriksaan ekstensi dan MIME, batas 20 MB, penyimpanan ke `STORAGE_DIR` dengan UUID, checksum SHA-256, dan pencatatan log UNGGAH sesuai Bab 6 bagian B.
- [ ] **Task 2.5 (Worker OCR)**: Buat skrip `worker` yang mengambil versi berstatus MENUNGGU, mengubah ke PROSES, mengekstrak teks sesuai jenis file (pdf-parse, mammoth, xlsx, tesseract.js), menyimpan ke `teks_ocr` atau status GAGAL dengan `pesan_ocr`, dan membatasi waktu sesuai `OCR_TIMEOUT_DETIK` sesuai Bab 6 bagian C.
- [ ] **Task 2.6 (Pencarian Dokumen)**: Implementasi filter nomor surat (LIKE), pengirim (LIKE), rentang tanggal, dan kata kunci FULLTEXT pada versi terbaru, dengan batas 100 hasil dan hanya dokumen yang boleh dilihat pengguna sesuai Bab 6 bagian E.
- [ ] **Task 2.7 (Pratinjau & Unduh dengan Watermark)**: Implementasi route pratinjau dan unduh untuk `/dokumen/[id]` dan versi tertentu. Buat salinan sementara berwatermark dengan pdf-lib (PDF) dan sharp (gambar), kirim ke pengguna, hapus salinan sementara, dan catat log BUKA atau UNDUH sesuai Bab 6 bagian D.
- [ ] **Task 2.8 (Riwayat Versi & Unggah Versi Baru)**: Implementasi unggah versi baru dengan nomor versi naik satu tanpa menimpa versi lama, menjalankan OCR versi baru, mencatat log UBAH, dan menampilkan riwayat versi dengan tautan unduh sesuai Bab 6 bagian F.
- [ ] **Task 2.9 (Log Aktivitas)**: Implementasi penulisan log untuk aksi BUKA, UNDUH, UBAH, dan UNGGAH dengan IP address, tampilan log per dokumen untuk pengguna yang boleh melihat dokumen, dan tampilan `/admin/log` khusus ADMIN sesuai Bab 6 bagian G.
- [ ] **Task 2.10 (Notifikasi Surat Masuk)**: Buat notifikasi untuk penerima saat surat MASUK disimpan, hitung jumlah belum dibuka untuk lonceng, isi `dibaca_pada` saat dokumen dibuka dari notifikasi, dan tampilkan daftar di `/notifikasi` sesuai Bab 6 bagian H.
- [ ] **Task 2.11 (Kelola Pengguna oleh Admin)**: Implementasi tambah akun, ubah peran dan unit, validasi email unik, serta larangan mengubah peran diri sendiri sesuai Bab 6 bagian I.

### Tahap 3: Pengujian, Bersih-bersih, & Deploy
*Tujuan: Menguji alur end-to-end, merapikan kode, dan merilis aplikasi.*
- [ ] **Task 3.1 (Uji Alur & Perbaikan)**: Uji setiap fitur di Bab 2 "Yang Dikerjakan" satu per satu: login dan kunci akun, unggah dokumen, OCR untuk setiap format, pencarian, watermark pada PDF dan gambar, riwayat versi, log, notifikasi, dan kelola pengguna. Perbaiki error dan pastikan tampilan responsif di mobile dan desktop.
- [ ] **Task 3.2 (Bersih-bersih Kode)**: Hapus TODO, kode mati, console.log debug, dan data dummy yang tidak dipakai di jalur produksi. Pastikan tidak ada kunci rahasia di kode, lalu jalankan lint dan typecheck.
- [ ] **Task 3.3 (README)**: Tulis README.md sesuai PANDUAN README di Bab 10 (apa aplikasinya, fitur utama, cara menjalankan lokal, variabel lingkungan, dan cara deploy).
- [ ] **Task 3.4 (Build & Deploy)**: Build production dengan `npm run build`, siapkan folder `STORAGE_DIR` yang privat dan bisa ditulis, jalankan worker sebagai proses terpisah, lalu deploy ke server Node.js yang tersedia dengan akses MariaDB.

---

## 12. Master Starter Prompt (Siap Coding untuk AI Agent)
*Salin prompt di bawah ini ke AI coding assistant seperti Claude Code atau Cursor untuk memulai pengerjaan:*

```markdown
Halo! Kamu berperan sebagai Senior Fullstack Architect dan Lead Developer.
Saya ingin membangun aplikasi "Arsip Kantor" berdasarkan dokumen PRD ini.

Silakan baca file @PRD.md

ATURAN EKSEKUSI (WAJIB DIPATUHI):
1. Pahami dokumen PRD secara menyeluruh, termasuk Bab 2 (cakupan dan asumsi), Bab 6 (aturan bisnis), Bab 10 (stack, skema database MariaDB, dan variabel lingkungan), serta Bab 11 (tahapan).
2. Kerjakan SATU FASE PENUH dalam satu putaran secara mandiri. Mulai dari Tahap 1 (UI Frontend dengan data dummy untuk SEMUA halaman di Bab 3, tanpa halaman placeholder), lalu berhenti.
3. Setelah Tahap 1 selesai, laporkan hasil pekerjaan, daftar halaman yang sudah dibuat, dan hal yang perlu diperiksa. Lalu TUNGGU konfirmasi saya sebelum memulai Tahap 2.
4. Setelah Tahap 2 selesai, lakukan hal yang sama. Tunggu konfirmasi saya sebelum memulai Tahap 3.
5. Patuhi Tech Stack (Next.js dan MariaDB), skema database Bab 10, Pedoman UI/UX Design System (Bab 4, warna utama #2563EB), Keamanan (Bab 8), Panduan Copywriting (Bab 9), serta Larangan Kode dan Panduan README (Bab 10).
6. Jangan menambah fitur yang tidak ada di Bab 2 "Yang Dikerjakan". Jangan menambah fitur hapus dokumen, pendaftaran mandiri, atau notifikasi email.

Jika kamu sudah membaca dan memahami PRD, silakan berikan ringkasan singkat pemahamanmu dan tanyakan kesiapan saya untuk memulai Tahap 1, Task 1.1!
```