import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { JenisSurat } from "@/lib/types";

/** Menggabungkan nama kelas CSS dengan resolusi konflik Tailwind. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Memformat string tanggal ISO atau yyyy-mm-dd ke format dd/mm/yyyy. */
export function formatTanggal(tanggal: string): string {
  if (!tanggal) return "";
  const bagian = tanggal.slice(0, 10).split("-");
  if (bagian.length !== 3) return tanggal;
  const [tahun, bulan, hari] = bagian;
  return `${hari}/${bulan}/${tahun}`;
}

/** Memformat timestamp ISO ke format dd/mm/yyyy HH:mm. */
export function formatTanggalWaktu(waktuIso: string): string {
  if (!waktuIso) return "";
  const d = new Date(waktuIso);
  if (Number.isNaN(d.getTime())) return waktuIso;
  const hari = String(d.getDate()).padStart(2, "0");
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const tahun = d.getFullYear();
  const jam = String(d.getHours()).padStart(2, "0");
  const menit = String(d.getMinutes()).padStart(2, "0");
  return `${hari}/${bulan}/${tahun} ${jam}:${menit}`;
}

/** Memformat ukuran file dalam byte ke satuan KB atau MB. */
export function formatUkuranFile(byte: number): string {
  if (byte < 1024) return `${byte} B`;
  const kb = byte / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

/** Mengubah teks label peran menjadi bentuk tampilan yang rapi. */
export function labelPeran(peran: "ADMIN" | "MANAJER" | "STAF"): string {
  switch (peran) {
    case "ADMIN":
      return "Admin";
    case "MANAJER":
      return "Manajer";
    case "STAF":
      return "Staf";
  }
}

/** Mengubah teks label jenis dokumen menjadi teks Bahasa Indonesia yang lengkap. */
export function labelJenisDokumen(jenis: JenisSurat): string {
  switch (jenis) {
    case "MASUK":
      return "Surat Masuk";
    case "KELUAR":
      return "Surat Keluar";
    case "ARSIP":
      return "Arsip / Dokumen Tetap";
  }
}

/** Mengubah teks label jenis dokumen menjadi bentuk ringkas untuk badge dan tabel. */
export function labelJenisDokumenRingkas(jenis: JenisSurat): string {
  switch (jenis) {
    case "MASUK":
      return "Surat Masuk";
    case "KELUAR":
      return "Surat Keluar";
    case "ARSIP":
      return "Arsip Tetap";
  }
}

/** Mengubah teks label status OCR menjadi teks Bahasa Indonesia sesuai PRD. */
export function labelStatusOcr(
  status: "MENUNGGU" | "PROSES" | "SELESAI" | "GAGAL",
): string {
  switch (status) {
    case "MENUNGGU":
      return "Menunggu";
    case "PROSES":
      return "Diproses";
    case "SELESAI":
      return "Selesai";
    case "GAGAL":
      return "Gagal";
  }
}

/** Daftar ekstensi file yang diterima aplikasi sesuai Bab 6 bagian B. */
export const EKSTENSI_DITERIMA = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "odt",
  "ods",
  "odp",
  "txt",
  "jpg",
  "jpeg",
  "png",
  "tif",
  "tiff",
] as const;

/** Ekstensi yang mendukung pratinjau langsung di browser. */
export const EKSTENSI_PRATINJAU = ["pdf", "jpg", "jpeg", "png"] as const;

export function bisaDipratinjau(namaFile: string): boolean {
  const ekstensi = namaFile.split(".").pop()?.toLowerCase() ?? "";
  return (EKSTENSI_PRATINJAU as readonly string[]).includes(ekstensi);
}

export function apakahGambar(namaFile: string): boolean {
  const ekstensi = namaFile.split(".").pop()?.toLowerCase() ?? "";
  return ["jpg", "jpeg", "png", "tif", "tiff"].includes(ekstensi);
}

export function apakahPdf(namaFile: string): boolean {
  return (namaFile.split(".").pop()?.toLowerCase() ?? "") === "pdf";
}

export function formatWatermarkText(nama: string, email: string, waktu = new Date()): string {
  const hari = String(waktu.getDate()).padStart(2, "0");
  const bulan = String(waktu.getMonth() + 1).padStart(2, "0");
  const tahun = waktu.getFullYear();
  const jam = String(waktu.getHours()).padStart(2, "0");
  const menit = String(waktu.getMinutes()).padStart(2, "0");
  return `Diunduh oleh ${nama} (${email}) pada ${hari}/${bulan}/${tahun} ${jam}:${menit}`;
}

export const MAKS_UKURAN_FILE_BYTE = 20 * 1024 * 1024;

/** Memvalidasi file unggahan di sisi klien sesuai aturan Bab 6 bagian B dan Bab 9. */
export function validasiFileDokumen(file: File | null): string | null {
  if (!file) {
    return "Pilih file dokumen terlebih dahulu.";
  }
  const ekstensi = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!(EKSTENSI_DITERIMA as readonly string[]).includes(ekstensi)) {
    return "Format file tidak didukung. Pilih file dengan format dokumen kantor yang didukung.";
  }
  if (file.size > MAKS_UKURAN_FILE_BYTE) {
    return "Ukuran file melebihi 20 MB. Kecilkan file lalu unggah ulang.";
  }
  return null;
}

/** Menghitung batas tanggal surat maksimal (hari ini + 1 hari) dalam format yyyy-mm-dd. */
export function batasTanggalSuratMaks(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const tahun = d.getFullYear();
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}
