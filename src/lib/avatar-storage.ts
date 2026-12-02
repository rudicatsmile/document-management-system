import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getStorageDir } from "@/lib/env";
import {
  EKSTENSI_FOTO_DITERIMA,
  MAKS_UKURAN_FOTO_BYTE,
} from "@/lib/profil-validation";
import { selesaikanPathPenyimpanan } from "@/lib/storage";

/** Memeriksa magic bytes gambar PNG, JPG/JPEG, atau WebP agar terhindar dari spoofing ekstensi. */
export function cekMagicBytesFoto(buffer: Buffer, ekstensi: string): boolean {
  if (buffer.length < 4) return false;

  if (ekstensi === "jpg" || ekstensi === "jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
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
  if (ekstensi === "webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export type SimpanFotoResult =
  | { ok: true; pathPenyimpanan: string }
  | { ok: false; pesan: string };

/** Memvalidasi foto profil, menormalkan ke WebP 256x256 (menghapus EXIF), dan menyimpan ke STORAGE_DIR/avatars. */
export async function simpanFotoProfilPrivat(
  file: File,
): Promise<SimpanFotoResult> {
  const ekstensi =
    path.basename(file.name).split(".").pop()?.toLowerCase() ?? "";
  if (!(EKSTENSI_FOTO_DITERIMA as readonly string[]).includes(ekstensi)) {
    return { ok: false, pesan: "Format foto harus JPG, PNG, atau WebP." };
  }

  if (file.size <= 0 || file.size > MAKS_UKURAN_FOTO_BYTE) {
    return { ok: false, pesan: "Ukuran foto maksimal 2 MB." };
  }

  const bufferMentah = Buffer.from(await file.arrayBuffer());
  if (
    bufferMentah.length === 0 ||
    bufferMentah.length > MAKS_UKURAN_FOTO_BYTE
  ) {
    return { ok: false, pesan: "Ukuran foto maksimal 2 MB." };
  }

  if (!cekMagicBytesFoto(bufferMentah, ekstensi)) {
    return {
      ok: false,
      pesan: "Isi file tidak cocok dengan format foto JPG, PNG, atau WebP.",
    };
  }

  let bufferWebp: Buffer;
  try {
    bufferWebp = await sharp(bufferMentah)
      .rotate()
      .resize(256, 256, { fit: "cover", position: "center" })
      .webp({ quality: 84 })
      .toBuffer();
  } catch (err) {
    console.error("[PROFIL] Gagal memproses foto profil dengan sharp:", err);
    return {
      ok: false,
      pesan: "File foto rusak atau tidak dapat diproses.",
    };
  }

  const namaFile = `${crypto.randomUUID()}.webp`;
  const pathRelatif = path.posix.join("avatars", namaFile);
  const fullPath = selesaikanPathPenyimpanan(pathRelatif);
  const dirAvatars = path.join(/*turbopackIgnore: true*/ getStorageDir(), "avatars");

  try {
    await fs.mkdir(dirAvatars, { recursive: true });
    await fs.writeFile(fullPath, bufferWebp, { flag: "wx" });
    return { ok: true, pathPenyimpanan: pathRelatif };
  } catch (err) {
    console.error("[PROFIL] Gagal menyimpan foto profil ke STORAGE_DIR:", err);
    return {
      ok: false,
      pesan: "Foto profil gagal disimpan, coba lagi.",
    };
  }
}
