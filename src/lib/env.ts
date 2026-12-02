import { existsSync } from "node:fs";
import path from "node:path";

if (
  typeof process.loadEnvFile === "function" &&
  !process.env.DATABASE_URL &&
  existsSync(/*turbopackIgnore: true*/ ".env")
) {
  try {
    process.loadEnvFile(".env");
  } catch (err) {
    console.warn("Peringatan saat membaca .env:", err);
  }
}

function bacaAngkaEnv(nama: string, defaultNilai: number): number {
  const nilai = Number(process.env[nama]);
  return Number.isFinite(nilai) && nilai > 0 ? nilai : defaultNilai;
}

export function getDatabaseUrl(): string {
  return (
    process.env.DATABASE_URL ??
    "mysql://root@localhost:3306/arsip_kantor"
  );
}

export function getAppUrl(): string {
  return process.env.APP_URL ?? "http://localhost:3000";
}

export function getStorageDir(): string {
  const dir = process.env.STORAGE_DIR ?? "./storage-privat";
  return path.isAbsolute(dir)
    ? dir
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), dir);
}

export function getMaxUploadBytes(): number {
  return bacaAngkaEnv("MAX_UPLOAD_MB", 20) * 1024 * 1024;
}

export function getSessionTtlHours(): number {
  return bacaAngkaEnv("SESSION_TTL_HOURS", 8);
}

export function getOcrBahasa(): string {
  return process.env.OCR_BAHASA ?? "ind+eng";
}

export function getOcrTimeoutDetik(): number {
  return bacaAngkaEnv("OCR_TIMEOUT_DETIK", 300);
}
