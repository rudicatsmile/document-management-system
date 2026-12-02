import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getMaxUploadBytes, getStorageDir } from "@/lib/env";
import { EKSTENSI_DITERIMA } from "@/lib/utils";

const MIME_PER_EKSTENSI: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  odp: "application/vnd.oasis.opendocument.presentation",
  txt: "text/plain",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  tif: "image/tiff",
  tiff: "image/tiff",
};

const EKSTENSI_ZIP_OFFICE = new Set([
  "docx",
  "xlsx",
  "pptx",
  "odt",
  "ods",
  "odp",
]);

function cekIsiFileSesuaiEkstensi(buffer: Buffer, ekstensi: string): boolean {
  if (buffer.length === 0) return false;

  if (ekstensi === "pdf") {
    return buffer.subarray(0, 1024).toString("ascii").includes("%PDF-");
  }
  if (ekstensi === "jpg" || ekstensi === "jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }
  if (ekstensi === "png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (ekstensi === "tif" || ekstensi === "tiff") {
    if (buffer.length < 4) return false;
    const littleEndian =
      buffer[0] === 0x49 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x2a &&
      buffer[3] === 0x00;
    const bigEndian =
      buffer[0] === 0x4d &&
      buffer[1] === 0x4d &&
      buffer[2] === 0x00 &&
      buffer[3] === 0x2a;
    return littleEndian || bigEndian;
  }
  if (EKSTENSI_ZIP_OFFICE.has(ekstensi)) {
    return (
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05)
    );
  }
  if (ekstensi === "doc" || ekstensi === "xls" || ekstensi === "ppt") {
    const isOle2 =
      buffer.length >= 8 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0;
    const isZip =
      buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b;
    const prefix = buffer.subarray(0, 16).toString("ascii");
    const isRtfOrXml = prefix.startsWith("{\\rtf") || prefix.startsWith("<?xml");
    return isOle2 || isZip || isRtfOrXml;
  }
  if (ekstensi === "txt") {
    const sample = buffer.subarray(0, Math.min(buffer.length, 4096));
    return !sample.includes(0);
  }

  return false;
}

export interface HasilSimpanFile {
  namaFileAsli: string;
  pathPenyimpanan: string;
  tipeMime: string;
  ukuranByte: number;
  sha256: string;
}

export type SimpanFileResult =
  | { ok: true; data: HasilSimpanFile }
  | { ok: false; pesan: string };

/** Memvalidasi ekstensi, isi file, ukuran, lalu menyimpan file ke STORAGE_DIR dengan nama UUID. */
export async function simpanFilePrivat(file: File): Promise<SimpanFileResult> {
  const namaAsli = path.basename(file.name).slice(0, 255);
  const ekstensi = namaAsli.split(".").pop()?.toLowerCase() ?? "";

  if (!(EKSTENSI_DITERIMA as readonly string[]).includes(ekstensi)) {
    return {
      ok: false,
      pesan:
        "Format file tidak didukung. Pilih file dengan format dokumen kantor yang didukung.",
    };
  }

  const batasByte = getMaxUploadBytes();
  if (file.size <= 0 || file.size > batasByte) {
    return {
      ok: false,
      pesan:
        "Ukuran file melebihi 20 MB. Kecilkan file lalu unggah ulang.",
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length > batasByte) {
    return {
      ok: false,
      pesan:
        "Ukuran file melebihi 20 MB. Kecilkan file lalu unggah ulang.",
    };
  }

  if (!cekIsiFileSesuaiEkstensi(buffer, ekstensi)) {
    return {
      ok: false,
      pesan:
        "Format file tidak didukung. Pilih file dengan format dokumen kantor yang didukung.",
    };
  }

  const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
  const tipeMime = MIME_PER_EKSTENSI[ekstensi] ?? "application/octet-stream";

  const sekarang = new Date();
  const subFolder = path.join(
    String(sekarang.getFullYear()),
    String(sekarang.getMonth() + 1).padStart(2, "0"),
  );
  const namaAcak = `${crypto.randomUUID()}.${ekstensi}`;
  const pathRelatif = path.posix.join(
    String(sekarang.getFullYear()),
    String(sekarang.getMonth() + 1).padStart(2, "0"),
    namaAcak,
  );

  const rootDir = getStorageDir();
  const targetDir = path.join(/*turbopackIgnore: true*/ rootDir, subFolder);
  const targetFile = path.join(/*turbopackIgnore: true*/ targetDir, namaAcak);

  try {
    await fs.mkdir(targetDir, { recursive: true });
    await fs.writeFile(targetFile, buffer, { flag: "wx" });
  } catch (err) {
    console.error("Gagal menyimpan file ke STORAGE_DIR:", err);
    return {
      ok: false,
      pesan: "Dokumen gagal disimpan, coba lagi",
    };
  }

  return {
    ok: true,
    data: {
      namaFileAsli: namaAsli,
      pathPenyimpanan: pathRelatif,
      tipeMime,
      ukuranByte: buffer.length,
      sha256,
    },
  };
}

/** Menyelesaikan path penyimpanan relatif menjadi path absolut yang terjamin di dalam STORAGE_DIR. */
export function selesaikanPathPenyimpanan(pathRelatif: string): string {
  const rootDir = path.resolve(/*turbopackIgnore: true*/ getStorageDir());
  const resolved = path.resolve(/*turbopackIgnore: true*/ rootDir, pathRelatif);
  if (
    resolved !== rootDir &&
    !resolved.startsWith(`${rootDir}${path.sep}`)
  ) {
    throw new Error("Path penyimpanan tidak valid.");
  }
  return resolved;
}

export async function bacaFilePenyimpanan(pathRelatif: string): Promise<Buffer> {
  const fullPath = selesaikanPathPenyimpanan(pathRelatif);
  return fs.readFile(fullPath);
}

export async function hapusFilePenyimpanan(pathRelatif: string): Promise<void> {
  try {
    const fullPath = selesaikanPathPenyimpanan(pathRelatif);
    await fs.unlink(fullPath);
  } catch (err) {
    console.error("Gagal menghapus file sementara/rollback:", err);
  }
}
