import { z } from "zod";

export const EKSTENSI_FOTO_DITERIMA = ["jpg", "jpeg", "png", "webp"] as const;
export const MAKS_UKURAN_FOTO_BYTE = 2 * 1024 * 1024;

/** Memvalidasi file foto profil di sisi klien (JPG, PNG, WebP maksimal 2 MB). */
export function validasiFileFotoClient(file: File | null): string | null {
  if (!file || file.size <= 0) {
    return "Pilih file foto terlebih dahulu.";
  }
  const ekstensi = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(EKSTENSI_FOTO_DITERIMA as readonly string[]).includes(ekstensi)) {
    return "Format foto harus JPG, PNG, atau WebP.";
  }
  if (file.size > MAKS_UKURAN_FOTO_BYTE) {
    return "Ukuran foto maksimal 2 MB.";
  }
  return null;
}

/** Menghasilkan inisial maksimal 2 huruf dari nama lengkap untuk avatar fallback. */
export function ambilInisialNama(namaLengkap: string): string {
  const kata = namaLengkap.trim().split(/\s+/).filter(Boolean);
  if (kata.length === 0) return "AK";
  if (kata.length === 1) return kata[0].slice(0, 2).toUpperCase();
  return `${kata[0][0] ?? ""}${kata[kata.length - 1][0] ?? ""}`.toUpperCase();
}

export const kataSandiKuatSchema = z
  .string()
  .min(8, "Kata sandi minimal 8 karakter serta memuat huruf dan angka.")
  .max(100, "Kata sandi maksimal 100 karakter.")
  .refine(
    (val) => /[A-Za-z]/.test(val) && /[0-9]/.test(val),
    "Kata sandi minimal 8 karakter serta memuat huruf dan angka.",
  );

export const profilNamaSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(1, "Nama lengkap wajib diisi.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
});

export const gantiKataSandiSchema = z
  .object({
    kataSandiLama: z.string().min(1, "Kata sandi saat ini wajib diisi."),
    kataSandiBaru: kataSandiKuatSchema,
    konfirmasiKataSandi: z
      .string()
      .min(1, "Konfirmasi kata sandi baru wajib diisi."),
  })
  .refine((data) => data.kataSandiBaru === data.konfirmasiKataSandi, {
    path: ["konfirmasiKataSandi"],
    message: "Konfirmasi kata sandi baru tidak cocok.",
  })
  .refine((data) => data.kataSandiBaru !== data.kataSandiLama, {
    path: ["kataSandiBaru"],
    message: "Kata sandi baru tidak boleh sama dengan kata sandi saat ini.",
  });
