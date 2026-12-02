# AGENTS.md: Arsip Kantor

Arsip Kantor adalah aplikasi web privat untuk menyimpan, mencari, dan melacak surat masuk serta surat keluar kantor. Pengguna utamanya adalah Admin, Manajer, dan Staf yang bekerja di lingkungan kantor.

## Ringkasan Proyek

- **Tujuan**: menyimpan surat masuk dan keluar di satu tempat, bisa dicari berdasarkan nomor surat, tanggal, pengirim, dan isi dokumen hasil OCR.
- **Pengguna**: Admin (kelola akun, lihat semua dokumen dan log), Manajer (kelola dokumen unitnya), Staf (unggah dokumen dan lihat dokumen miliknya atau yang ditujukan kepadanya).
- **Fitur inti**: penyimpanan dokumen dengan riwayat versi, OCR untuk pencarian, watermark saat dibuka atau diunduh, kontrol akses berjenjang, log aktivitas, dan notifikasi surat masuk baru.
- **Batasan MVP**: tidak ada pendaftaran mandiri, login pihak ketiga, hapus dokumen, tanda tangan digital, alur approval, dan notifikasi email atau WhatsApp.

## Tech Stack

- Next.js (App Router, TypeScript, versi stabil terbaru)
- MariaDB 10.11 atau lebih baru, ORM Drizzle dengan driver mysql2
- Tailwind CSS, shadcn/ui (Button, Input, Label, Table, Dialog, DropdownMenu, Badge), Lucide React
- Font Inter dari `next/font/google`
- Autentikasi: email dan kata sandi, bcryptjs, sesi di tabel `sesi` (cookie `arsip_sesi`)
- Validasi: zod
- Ekstraksi dan OCR: pdf-parse (PDF berteks), mammoth (DOCX), xlsx (XLSX dan ODS), tesseract.js (gambar dan PDF scan)
- Watermark: pdf-lib (PDF), sharp (gambar)

## Perintah

```bash
npm install            # pasang dependensi
npm run dev            # jalankan server development
npm run build          # build produksi, wajib lolos sebelum selesai
npm run worker         # jalankan worker OCR (proses dokumen_versi berstatus MENUNGGU)
npm run typecheck      # cek tipe TypeScript # sesuaikan
npm run lint           # ESLint Next.js # sesuaikan
npm test               # unit test # sesuaikan
npx drizzle-kit generate   # buat migrasi dari perubahan skema # sesuaikan
npx drizzle-kit migrate    # terapkan migrasi ke MariaDB # sesuaikan
```

Indeks FULLTEXT pada `dokumen_versi.teks_ocr` ditambahkan lewat migrasi SQL mentah, bukan dari skema Drizzle.

## Struktur Proyek

```
src/
  app/            # halaman App Router dan Route Handler
  db/schema.ts    # satu-satunya sumber skema Drizzle
  ...             # sesuaikan dengan struktur yang sudah ada
```

- Logika server hanya di Route Handler dan Server Action. Tidak ada backend terpisah.
- Skrip worker OCR berada di folder yang sama dan dijalankan dengan `npm run worker`.
- Skema database hanya diubah di `src/db/schema.ts`, lalu buat migrasi baru. Jangan mengedit migrasi lama yang sudah dipakai.
- File dokumen disimpan di `STORAGE_DIR` (folder privat di luar `public`). Jangan menyimpan file di `public`.

## Konvensi Kode

- Gunakan TypeScript dengan tipe eksplisit untuk data dokumen, pengguna, dan log. Dilarang memakai `any`; `unknown` hanya boleh dipersempit dengan pemeriksaan.
- Validasi setiap input dengan zod di server sebelum diproses.
- Error: tampilkan pesan yang jelas ke pengguna dan catat detail di log server. Jangan memakai try/catch kosong.
- Query database selalu terparameter lewat Drizzle. Jangan menyusun SQL dengan string concatenation.
- Komponen React maksimal sekitar 200 baris; pecah bila lebih.
- Format dan lint mengikuti konfigurasi proyek. Jalankan lint sebelum menyatakan selesai.
- Import memakai alias yang sudah ada di `tsconfig`; jangan menambah alias baru tanpa alasan.
- Pola state dan data fetching mengikuti yang sudah ada. Data dibaca di Server Component atau lewat Server Action, bukan lewat fetch ke Route Handler internal.

## Aturan UI/UX

**Brand dan token**
- Warna primer utama adalah `#2563EB` (Biru Modern). Pakai untuk tombol utama, link aktif, aksen penting, dan fokus input.
- Turunkan skala 50 sampai 900 dari hue yang sama, dan simpan sebagai token. Jangan hardcode hex di komponen.
- Teks di atas latar `#2563EB` wajib `#FFFFFF` (kontras sekitar 5.1:1, lolos WCAG AA).
- Warna lain hanya untuk status fungsional: sukses, peringatan, dan error.
- Gunakan token semantik (background, card, foreground, muted, border). Jangan pakai `#000` atau `#fff` untuk latar luas.
- Pakai satu skala radius dan satu set ikon (Lucide React). Layout responsif, mulai dari mobile.
- Komponen dasar shadcn/ui dipakai ulang sebelum membuat komponen baru.

**Tipografi**
- Font Inter untuk judul dan body. Mono hanya untuk nama file, kode, dan perintah.
- Body 16 sampai 18px, line-height sekitar 1.6, maksimal sekitar 70 karakter per baris.
- Lompatan ukuran judul tegas (H1 desktop sekitar 3x body).

### Aturan anti-slop UI

#### Warna
- Jangan pakai gradien ungu-biru, gradien teks (bg-clip-text), atau glow neon sebagai gaya default. Ganti dengan isi solid dari warna brand; gradien hanya bila memang identitas brand.
- Jangan menambah warna aksen kedua atau warna berbeda di tiap section. Ganti dengan satu warna brand beserta skala turunannya (50 sampai 900); warna lain hanya untuk status nyata (sukses, peringatan, error).
- Jangan pakai abu murni atau #000/#fff untuk latar luas. Ganti dengan netral yang sedikit di-tint ke hue brand, dipakai lewat token semantik (background, card, foreground, muted).
- Jangan membuat dark mode hitam pekat dengan aksen neon, atau section yang tetap terang di mode gelap. Ganti dengan token yang sama: latar gelap ber-tint brand, permukaan bertingkat sedikit lebih terang, kontras teks minimal WCAG AA.

#### Tipografi
- Jangan membiarkan font bawaan tanpa keputusan atau memakai serif dekoratif sebagai default. Ganti dengan maksimal 2 keluarga font yang dipilih dengan alasan (satu untuk judul, satu untuk body), dipakai konsisten.
- Jangan pakai ukuran judul dan body yang nyaris sama atau terlalu banyak ukuran. Ganti dengan lompatan ukuran tegas (H1 desktop sekitar 3x body), body 16-18px, line-height sekitar 1.6, maksimal sekitar 70 karakter per baris.
- Jangan pakai font monospace untuk label, harga, atau statistik demi kesan teknis. Ganti dengan mono hanya untuk kode, nama file, dan perintah; angka memakai font sans dengan tabular-nums.
- Jangan memberi satu kata di headline warna berbeda, italic, atau gradien. Ganti dengan headline satu warna; beri penekanan lewat ukuran dan pemenggalan baris.
- Jangan menaruh label kecil kapital atau bernomor di atas setiap judul (mis. '01 · FITUR', 'BUILT FOR TEAMS'). Ganti dengan label sans dengan kapitalisasi normal, maksimal satu per beberapa section, atau hapus.

#### Layout
- Jangan menyusun fitur sebagai 3 kartu identik (ikon dalam kotak, judul, 2 baris teks) di grid sama besar. Ganti dengan grid asimetris (1 besar + 2 kecil), daftar tanpa kartu, atau kartu berisi screenshot atau output nyata.
- Jangan membuat hero rata tengah dengan latar grid/titik/glow, badge kecil, headline panjang, dan dua tombol setara. Ganti dengan headline maksimal 2 baris, subteks singkat, satu CTA utama yang terlihat tanpa scroll, dan visual nyata produk.
- Jangan membuat semua judul section rata tengah. Ganti dengan rata kiri sebagai default; rata tengah hanya untuk CTA penutup atau empty state.
- Jangan mengulang pola "judul + grid kartu", zig-zag gambar-teks, atau "cara kerja 1-2-3" bernomor berturut-turut. Ganti dengan section lebar penuh, daftar, atau satu section kontras; langkah bernomor hanya untuk proses yang memang berurutan.
- Jangan membungkus semua konten dengan kartu atau menaruh kartu di dalam kartu. Ganti dengan kartu hanya untuk item yang bisa diklik atau ditindaklanjuti; konten lain dikelompokkan dengan jarak.

#### Komponen & Ikon
- Jangan pakai emoji atau ikon sparkle sebagai ikon fitur atau penanda "AI". Ganti dengan satu set ikon yang konsisten (Lucide) dengan makna yang sesuai.
- Jangan menaburkan badge/pill berwarna, titik status, atau label NEW/BETA sebagai dekorasi. Ganti dengan badge hanya untuk status nyata (Aktif, Gagal) dan rilis yang memang baru.
- Jangan pakai glassmorphism, glow, atau shadow tebal di semua elemen. Ganti dengan permukaan solid, border 1px tipis, dan shadow halus hanya untuk elemen yang melayang (dropdown, modal).
- Jangan menaruh dua tombol berbobot sama berdampingan. Ganti dengan satu tombol utama solid, aksi kedua sebagai tombol outline atau link teks yang jelas lebih ringan.
- Jangan membuat terminal, editor kode, atau dashboard palsu dari div kosong sebagai ilustrasi. Ganti dengan screenshot asli, komponen yang benar-benar berfungsi, atau placeholder netral yang jelas terlihat sebagai placeholder.

#### Copy & Konten
- Jangan pakai kata pengisi seperti Revolusioner, Seamless, Unlock, Elevate, Unleash, atau "Tingkatkan produktivitasmu". Ganti dengan kata kerja konkret dan hasil spesifik (mis. "Cari surat dengan nomor surat dalam 1 detik"; sesuaikan dengan hasil nyata).
- Jangan pakai em-dash atau en-dash di teks UI (judul, tombol, label, body). Ganti dengan tanda hubung biasa, koma, titik dua, kurung, atau pecah jadi dua kalimat.
- Jangan pakai Lorem Ipsum, nama generik (John Doe), avatar inisial, atau angka palsu yang terlalu presisi. Ganti dengan data dummy realistis sesuai unit UMUM, KEUANGAN, dan SDM; angka hanya dari data asli.
- Jangan membuat testimoni karangan, logo "Dipercaya oleh" tanpa kerja sama nyata, atau statistik pengguna fiktif. Ganti dengan bukti nyata atau hilangkan section itu sampai datanya ada.

#### Animasi
- Jangan menambah fade/slide-up di setiap section saat scroll. Ganti dengan konten tampil langsung; maksimal satu momen animasi per halaman yang menjelaskan hierarki atau memberi umpan balik.
- Jangan memaksakan animasi ke semua pengguna. Ganti dengan setiap animasi punya fallback prefers-reduced-motion yang tampil statis atau instan.
- Jangan pakai transition-all, efek bounce/elastic, atau animasi width/height/top. Ganti dengan animasi transform dan opacity, 150-300ms untuk interaksi, dengan satu easing yang konsisten.
- Jangan memberi efek hover (naik, membesar, glow) pada kartu atau elemen yang tidak bisa diklik. Ganti dengan hover dan :active hanya pada elemen interaktif, dengan umpan balik yang jelas tapi halus.

#### State & Interaksi
- Jangan hanya mendesain kondisi ideal saat data lengkap. Ganti dengan setiap komponen interaktif punya state hover, focus yang terlihat, active, disabled, loading, empty, dan error.
- Jangan menampilkan "Tidak ada data" atau ilustrasi kosong saja. Ganti dengan judul, satu kalimat konteks, dan satu tombol untuk langkah berikutnya.
- Jangan pakai spinner layar penuh atau skeleton untuk konten yang statis. Ganti dengan render konten statis langsung; skeleton hanya untuk data yang dimuat, ukurannya sama dengan konten akhir agar tidak ada layout shift.

## Aturan Kerja Agent

- Baca file terkait sebelum mengubah apa pun.
- Untuk perubahan besar, tulis rencana singkat lalu tunggu persetujuan. Buat perubahan kecil dan fokus.
- Jangan refactor atau rename kode yang tidak diminta. Ikuti pola kode yang sudah ada.
- Bertanya bila kebutuhan ambigu atau aksi bersifat merusak (mis. mengubah skema yang sudah berisi data).
- Verifikasi sebelum selesai: jalankan typecheck, lint, dan test yang relevan. Tambah atau ubah test setiap kali logika berubah.
- Laporkan perintah yang dijalankan beserta hasilnya. Jangan mengklaim berhasil tanpa menjalankan.
- Git: dilarang `git commit` dan `git push` kecuali diminta eksplisit. Dilarang force push, `reset --hard`, menghapus branch, atau menulis ulang history. Jangan commit file `.env` atau secret. Laporkan daftar file yang berubah di akhir.

## Keamanan & Data

- Secret hanya di environment variable. Jangan kirim secret ke client, jangan log secret.
- Kata sandi di-hash dengan bcryptjs. Token sesi 32 byte acak, yang disimpan di database hanya hash SHA-256-nya.
- Cek login dan hak akses di server untuk setiap permintaan, termasuk unduh dan pratinjau file. Akses file hanya lewat route yang memeriksa login dan hak akses.
- Validasi semua input di server dengan zod. Jangan percaya data dari client, termasuk peran, unit, dan id pengguna.
- Batas unggah 20 MB per versi (`MAX_UPLOAD_MB`). Tolak file di luar format yang didukung.
- Setiap unggah, buka, unduh, dan ubah dokumen wajib dicatat di log aktivitas.
- Watermark berisi nama dan waktu pengunduh sesuai PRD. Jangan hilangkan watermark pada jalur unduh atau pratinjau.

## Larangan

- DILARANG membuat fitur di luar daftar Yang Dikerjakan (mis. hapus dokumen, approval, pendaftaran mandiri, notifikasi email atau WhatsApp).
- DILARANG membuat halaman di luar daftar PRD (mis. profil, bantuan, daftar akun).
- DILARANG menyimpan file di folder `public` atau mengirim path penyimpanan ke browser.
- DILARANG memeriksa hak akses hanya di browser.
- DILARANG menambah library di luar daftar Bab 10 PRD bila fitur bisa dibuat dengan bawaan Next.js dan TypeScript.
- DILARANG membuat abstraksi, lapisan, atau file pembantu untuk satu pemakaian.
- DILARANG meninggalkan TODO, kode mati, data mock di jalur produksi, `console.log` debug, atau fungsi palsu yang selalu berhasil.
- DILARANG mengubah atau mengganti stack, termasuk memakai ORM atau database lain.

## Definition of Done

- [ ] Perubahan hanya menyentuh file dalam lingkup tugas, dan kode terkait sudah dibaca sebelum diubah.
- [ ] `npm run typecheck`, `npm run lint`, dan `npm test` (bila relevan) lolos, dan hasilnya dilaporkan.
- [ ] `npm run build` berhasil.
- [ ] Pemeriksaan login dan hak akses dilakukan di server untuk jalur baru atau yang diubah.
- [ ] Setiap komponen interaktif yang dibuat memiliki state hover, focus, disabled, loading, empty, dan error.
- [ ] Aksi dokumen (unggah, buka, unduh, ubah) tercatat di log aktivitas bila tugas menyentuh aksi tersebut.
- [ ] Ringkasan akhir berisi apa yang diubah, perintah yang dijalankan, dan daftar file yang berubah.