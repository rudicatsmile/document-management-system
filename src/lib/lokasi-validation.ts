import { z } from "zod";

/** Menormalkan kode lokasi arsip ke huruf kapital tanpa spasi tepi. */
export function normalisasiKodeLokasi(kode: string): string {
  return kode.trim().toUpperCase();
}

export const lokasiInputSchema = z.object({
  kode: z
    .string()
    .transform((v) => normalisasiKodeLokasi(v))
    .refine((v) => v.length >= 1, "Kode lokasi wajib diisi.")
    .refine((v) => v.length <= 20, "Kode lokasi maksimal 20 karakter.")
    .refine(
      (v) => /^[A-Z0-9_-]+$/.test(v),
      "Kode lokasi hanya boleh berisi huruf kapital, angka, tanda hubung (-), atau garis bawah (_).",
    ),
  nama: z
    .string()
    .trim()
    .min(1, "Nama lokasi wajib diisi.")
    .max(100, "Nama lokasi maksimal 100 karakter."),
  ruangan: z
    .string()
    .trim()
    .max(100, "Nama ruangan maksimal 100 karakter.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
  keterangan: z
    .string()
    .trim()
    .max(255, "Keterangan lokasi maksimal 255 karakter.")
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

/** Menghasilkan pesan penolakan safe-delete bila lokasi arsip masih digunakan oleh dokumen. */
export function cekRelasiHapusLokasi(jumlahDokumen: number): string | null {
  if (jumlahDokumen <= 0) {
    return null;
  }
  return `Lokasi arsip tidak dapat dihapus karena masih digunakan oleh ${jumlahDokumen} dokumen.`;
}
