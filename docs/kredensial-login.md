# Kredensial Login Awal (Seed)

Daftar akun awal berikut dibuat oleh skrip `npm run db:seed` (`src/db/seed.ts`) untuk keperluan pengujian dan akses pertama melalui halaman `/login`.

| Nama Lengkap | Email | Kata Sandi | Peran | Unit |
| :--- | :--- | :--- | :--- | :--- |
| Siti Nurhaliza | `siti.nurhaliza@arsip.test` | `Arsip2025!` | ADMIN | - |
| Dedi Kurniawan | `dedi.kurniawan@arsip.test` | `Arsip2025!` | MANAJER | `KEUANGAN` |
| Rina Oktaviani | `rina.oktaviani@arsip.test` | `Arsip2025!` | STAF | `UMUM` |
| Agus Setiawan | `agus.setiawan@arsip.test` | `Arsip2025!` | STAF | `KEUANGAN` |

## Catatan

- Kredensial di atas hanya akun contoh awal dari `src/db/seed.ts` untuk lingkungan pengembangan atau uji coba.
- Akun Admin (`siti.nurhaliza@arsip.test`) dapat menambah akun baru serta mengatur peran dan unit pengguna melalui menu **Admin** > **Kelola Pengguna** (`/admin/pengguna`).
- Setelah 5 kali salah memasukkan kata sandi berturut-turut, akun akan dikunci sementara selama 15 menit.
