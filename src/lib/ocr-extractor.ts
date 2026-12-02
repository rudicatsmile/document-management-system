import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import sharp from "sharp";
import { createWorker } from "tesseract.js";
import * as XLSX from "xlsx";
import { ekstrakTeksOpenDocument, ekstrakTeksPptx } from "@/lib/zip-text";

const MAKS_KARAKTER_OCR = 2_000_000;
const MAKS_HALAMAN_OCR_PDF = 25;

function direktoriCacheOcr(): string {
  const dir = path.join(/*turbopackIgnore: true*/ os.tmpdir(), "arsip-tesseract-cache");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

async function ocrBufferGambar(
  gambarBuffer: Buffer | Uint8Array,
  bahasa: string,
): Promise<string> {
  const worker = await createWorker(bahasa, undefined, {
    cachePath: direktoriCacheOcr(),
  });
  try {
    const { data } = await worker.recognize(Buffer.from(gambarBuffer));
    return data.text.trim();
  } finally {
    await worker.terminate();
  }
}

async function ekstrakPdf(buffer: Buffer, bahasa: string): Promise<string> {
  const parser = new PDFParse({ data: buffer });
  try {
    const textResult = await parser.getText();
    const teksLangsung = textResult.text.trim();
    if (teksLangsung.length >= 20) {
      return teksLangsung;
    }

    const totalHalaman = Math.min(textResult.total || 1, MAKS_HALAMAN_OCR_PDF);
    const halamanList = Array.from({ length: totalHalaman }, (_, i) => i + 1);
    const screenshot = await parser.getScreenshot({
      partial: halamanList,
      imageBuffer: true,
      scale: 2,
    });

    if (screenshot.pages.length === 0) {
      return teksLangsung;
    }

    const worker = await createWorker(bahasa, undefined, {
      cachePath: direktoriCacheOcr(),
    });
    const hasilHalaman: string[] = [];
    try {
      for (const page of screenshot.pages) {
        if (page.data && page.data.length > 0) {
          const { data } = await worker.recognize(Buffer.from(page.data));
          if (data.text.trim()) {
            hasilHalaman.push(data.text.trim());
          }
        }
      }
    } finally {
      await worker.terminate();
    }

    return hasilHalaman.join("\n\n") || teksLangsung;
  } finally {
    await parser.destroy();
  }
}

function ekstrakSpreadsheet(buffer: Buffer): string {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const hasil: string[] = [];
  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const csv = XLSX.utils.sheet_to_csv(sheet, { blankrows: false }).trim();
    if (csv) {
      hasil.push(csv);
    }
  }
  return hasil.join("\n\n");
}

/** Mengekstrak isi teks dari file dokumen kantor atau gambar sesuai Bab 6 bagian C. */
export async function ekstrakTeksDokumen(
  buffer: Buffer,
  namaFileAsli: string,
  bahasa: string,
): Promise<string> {
  const ekstensi = namaFileAsli.split(".").pop()?.toLowerCase() ?? "";
  let teks = "";

  switch (ekstensi) {
    case "txt":
      teks = buffer.toString("utf8");
      break;
    case "pdf":
      teks = await ekstrakPdf(buffer, bahasa);
      break;
    case "jpg":
    case "jpeg":
    case "png":
    case "tif":
    case "tiff": {
      const pngBuffer = await sharp(buffer).rotate().png().toBuffer();
      teks = await ocrBufferGambar(pngBuffer, bahasa);
      break;
    }
    case "docx": {
      const res = await mammoth.extractRawText({ buffer });
      teks = res.value;
      break;
    }
    case "xlsx":
    case "ods":
    case "xls":
      teks = ekstrakSpreadsheet(buffer);
      break;
    case "pptx":
      teks = ekstrakTeksPptx(buffer);
      break;
    case "odt":
    case "odp":
      teks = ekstrakTeksOpenDocument(buffer);
      break;
    case "doc":
    case "ppt":
      throw new Error(
        `Format lama (.${ekstensi}) tidak dapat diekstrak secara otomatis.`,
      );
    default:
      throw new Error(`Format file .${ekstensi} tidak didukung untuk ekstraksi teks.`);
  }

  const bersih = teks.trim();
  if (bersih.length > MAKS_KARAKTER_OCR) {
    console.warn(
      `[OCR] Teks pada ${namaFileAsli} melebihi 2 juta karakter (${bersih.length}), dipotong menjadi 2.000.000 karakter.`,
    );
    return bersih.slice(0, MAKS_KARAKTER_OCR);
  }

  return bersih;
}
