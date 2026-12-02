import { z } from "zod";

/** Menormalkan kode unit ke huruf kapital tanpa spasi tepi. */
export function normalisasiKodeUnit(kode: string): string {
  return kode.trim().toUpperCase();
}

export const unitInputSchema = z.object({
  kode: z
    .string()
    .transform((v) => normalisasiKodeUnit(v))
    .refine((v) => v.length >= 1, "Kode unit wajib diisi.")
    .refine((v) => v.length <= 20, "Kode unit maksimal 20 karakter.")
    .refine(
      (v) => /^[A-Z0-9_-]+$/.test(v),
      "Kode unit hanya boleh berisi huruf kapital, angka, tanda hubung (-), atau garis bawah (_).",
    ),
  nama: z
    .string()
    .trim()
    .min(1, "Nama unit wajib diisi.")
    .max(100, "Nama unit maksimal 100 karakter."),
});

/** Menghasilkan pesan penolakan safe-delete bila unit masih dipakai pengguna atau dokumen. */
export function cekRelasiHapusUnit(
  jumlahPengguna: number,
  jumlahDokumen: number,
): string | null {
  if (jumlahPengguna <= 0 && jumlahDokumen <= 0) {
    return null;
  }
  const bagian: string[] = [];
  if (jumlahPengguna > 0) bagian.push(`${jumlahPengguna} pengguna`);
  if (jumlahDokumen > 0) bagian.push(`${jumlahDokumen} dokumen`);
  return `Unit kerja tidak dapat dihapus karena masih digunakan oleh ${bagian.join(" dan ")}.`;
}
