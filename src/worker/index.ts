import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { and, asc, eq } from "drizzle-orm";
import { db, pool } from "@/db";
import { dokumenVersi } from "@/db/schema";
import { getOcrBahasa, getOcrTimeoutDetik } from "@/lib/env";
import { ekstrakTeksDokumen } from "@/lib/ocr-extractor";
import { bacaFilePenyimpanan } from "@/lib/storage";

function siapkanWorkingDirDanEnv(): void {
  const scriptDir = process.argv[1] ? path.dirname(path.resolve(process.argv[1])) : process.cwd();
  const envDiCwd = path.resolve(process.cwd(), ".env");
  const envDiScriptDir = path.resolve(scriptDir, ".env");

  if (!fs.existsSync(envDiCwd) && fs.existsSync(envDiScriptDir)) {
    process.chdir(scriptDir);
  }
  const targetEnv = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(targetEnv)) {
    process.loadEnvFile(targetEnv);
  }
}

siapkanWorkingDirDanEnv();

const INTERVAL_POLLING_MS = 3000;
const LOCK_FILE = path.join(os.tmpdir(), "arsip-kantor-worker.lock");
let berhenti = false;

function pasangLockOnce(): boolean {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const stat = fs.statSync(LOCK_FILE);
      const usiaDetik = (Date.now() - stat.mtimeMs) / 1000;
      const batasStale = getOcrTimeoutDetik() + 60;
      if (usiaDetik < batasStale) {
        return false;
      }
      fs.unlinkSync(LOCK_FILE);
    }
    fs.writeFileSync(LOCK_FILE, String(process.pid), { flag: "wx" });
    return true;
  } catch {
    return false;
  }
}

function lepasLockOnce(): void {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      fs.unlinkSync(LOCK_FILE);
    }
  } catch (err) {
    console.error("[Worker OCR] Gagal melepas lock file:", err);
  }
}

async function jalankanDenganBatasWaktu<T>(
  tugas: Promise<T>,
  batasDetik: number,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Waktu proses OCR habis"));
    }, batasDetik * 1000);
  });

  try {
    return await Promise.race([tugas, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function prosesSatuAntrean(): Promise<boolean> {
  const kandidat = await db
    .select()
    .from(dokumenVersi)
    .where(eq(dokumenVersi.statusOcr, "MENUNGGU"))
    .orderBy(asc(dokumenVersi.id))
    .limit(1);

  const versi = kandidat[0];
  if (!versi) return false;

  const [klaim] = await db
    .update(dokumenVersi)
    .set({ statusOcr: "PROSES", pesanOcr: null })
    .where(
      and(
        eq(dokumenVersi.id, versi.id),
        eq(dokumenVersi.statusOcr, "MENUNGGU"),
      ),
    );

  if (klaim.affectedRows === 0) {
    return true;
  }

  const bahasa = getOcrBahasa();
  const batasDetik = getOcrTimeoutDetik();

  try {
    const fileBuffer = await bacaFilePenyimpanan(versi.pathPenyimpanan);
    const hasilTeks = await jalankanDenganBatasWaktu(
      ekstrakTeksDokumen(fileBuffer, versi.namaFileAsli, bahasa),
      batasDetik,
    );

    await db
      .update(dokumenVersi)
      .set({
        teksOcr: hasilTeks,
        statusOcr: "SELESAI",
        pesanOcr: null,
      })
      .where(eq(dokumenVersi.id, versi.id));

    console.info(
      `[Worker OCR] Selesai memproses versi #${versi.id} (${versi.namaFileAsli}, ${hasilTeks.length} karakter).`,
    );
  } catch (err) {
    const pesan =
      err instanceof Error
        ? err.message
        : "Gagal mengekstrak teks dokumen.";
    const pesanRingkas = pesan.slice(0, 255);

    await db
      .update(dokumenVersi)
      .set({
        statusOcr: "GAGAL",
        pesanOcr: pesanRingkas,
      })
      .where(eq(dokumenVersi.id, versi.id));

    console.error(
      `[Worker OCR] Gagal memproses versi #${versi.id} (${versi.namaFileAsli}): ${pesanRingkas}`,
    );
  }

  return true;
}

async function mulaiWorker(): Promise<void> {
  const modeSekali = process.argv.includes("--once");
  if (modeSekali && !pasangLockOnce()) {
    console.info("[Worker OCR] Proses lain sedang berjalan, melewati siklus ini.");
    await pool.end();
    return;
  }

  console.info(
    modeSekali
      ? "[Worker OCR] Menjalankan pemrosesan antrean sekali jalan (--once)."
      : "[Worker OCR] Worker OCR aktif dan memantau antrean MENUNGGU.",
  );

  try {
    do {
      try {
        let adaLagi = true;
        while (!berhenti && adaLagi) {
          adaLagi = await prosesSatuAntrean();
        }
      } catch (err) {
        console.error("[Worker OCR] Kesalahan loop worker:", err);
      }

      if (modeSekali || berhenti) break;

      await new Promise((resolve) => setTimeout(resolve, INTERVAL_POLLING_MS));
    } while (!berhenti);
  } finally {
    if (modeSekali) {
      lepasLockOnce();
    }
    await pool.end();
  }
}

process.on("SIGINT", () => {
  berhenti = true;
});

process.on("SIGTERM", () => {
  berhenti = true;
});

mulaiWorker().catch(async (err) => {
  console.error("[Worker OCR] Worker berhenti karena error fatal:", err);
  lepasLockOnce();
  await pool.end();
  process.exit(1);
});
