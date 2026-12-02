import { z } from "zod";

/** Menormalkan kode kriteria ke huruf kapital tanpa spasi tepi. */
export function normalisasiKodeKriteria(kode: string): string {
  return kode.trim().toUpperCase();
}

export const kriteriaInputSchema = z.object({
  kode: z
    .string()
    .transform((v) => normalisasiKodeKriteria(v))
    .refine((v) => v.length >= 1, "Kode kriteria wajib diisi.")
    .refine((v) => v.length <= 20, "Kode kriteria maksimal 20 karakter.")
    .refine(
      (v) => /^[A-Z0-9_-]+$/.test(v),
      "Kode kriteria hanya boleh berisi huruf kapital, angka, tanda hubung (-), atau garis bawah (_).",
    ),
  nama: z
    .string()
    .trim()
    .min(1, "Nama kriteria wajib diisi.")
    .max(100, "Nama kriteria maksimal 100 karakter."),
  deskripsi: z
    .string()
    .trim()
    .max(255, "Keterangan kriteria maksimal 255 karakter.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

/** Menghasilkan pesan penolakan safe-delete bila kriteria masih dipakai oleh dokumen. */
export function cekRelasiHapusKriteria(jumlahDokumen: number): string | null {
  if (jumlahDokumen <= 0) {
    return null;
  }
  return `Kriteria dokumen tidak dapat dihapus karena masih digunakan oleh ${jumlahDokumen} dokumen.`;
}
