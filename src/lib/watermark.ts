import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import sharp from "sharp";
import { formatWatermarkText } from "@/lib/utils";

function escapeXml(teks: string): string {
  return teks
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sanitasiTeksPdf(teks: string): string {
  return teks.replace(/[^\x20-\x7E]/g, "?");
}

async function watermarkPdf(buffer: Buffer, teksWatermark: string): Promise<Buffer> {
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const teksAman = sanitasiTeksPdf(teksWatermark);
  const warna = rgb(71 / 255, 85 / 255, 105 / 255);

  for (const page of pdfDoc.getPages()) {
    const { width, height } = page.getSize();
    const diagonalTarget = Math.hypot(width, height) * 0.65;
    let ukuranFont = 16;
    while (
      ukuranFont > 8 &&
      font.widthOfTextAtSize(teksAman, ukuranFont) > diagonalTarget
    ) {
      ukuranFont -= 1;
    }

    const lebarTeks = font.widthOfTextAtSize(teksAman, ukuranFont);
    const sudutRad = (35 * Math.PI) / 180;
    const x = width / 2 - (lebarTeks / 2) * Math.cos(sudutRad);
    const y = height / 2 - (lebarTeks / 2) * Math.sin(sudutRad);

    page.drawText(teksAman, {
      x,
      y,
      size: ukuranFont,
      font,
      color: warna,
      opacity: 0.15,
      rotate: degrees(35),
    });
  }

  return Buffer.from(await pdfDoc.save());
}

async function watermarkGambar(
  buffer: Buffer,
  ekstensi: string,
  teksWatermark: string,
): Promise<Buffer> {
  const baseImage = sharp(buffer).rotate();
  const meta = await baseImage.metadata();
  const lebar = Math.max(meta.width ?? 800, 200);
  const tinggi = Math.max(meta.height ?? 600, 200);
  const ukuranFont = Math.max(
    14,
    Math.min(36, Math.floor((Math.hypot(lebar, tinggi) * 0.65) / (teksWatermark.length * 0.55))),
  );

  const svgOverlay = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${lebar}" height="${tinggi}" viewBox="0 0 ${lebar} ${tinggi}">
      <g transform="translate(${lebar / 2}, ${tinggi / 2}) rotate(-35)" opacity="0.15">
        <text x="0" y="0" text-anchor="middle" dominant-baseline="middle" font-family="Arial, Helvetica, sans-serif" font-size="${ukuranFont}" font-weight="600" fill="#475569">${escapeXml(teksWatermark)}</text>
      </g>
    </svg>`,
  );

  const hasil = baseImage.composite([
    { input: svgOverlay, top: 0, left: 0 },
  ]);

  if (ekstensi === "jpg" || ekstensi === "jpeg") {
    return hasil.jpeg({ quality: 90 }).toBuffer();
  }
  if (ekstensi === "tif" || ekstensi === "tiff") {
    return hasil.tiff().toBuffer();
  }
  return hasil.png().toBuffer();
}

/** Membuat salinan sementara berwatermark di folder temp sistem, membacanya ke buffer respons, lalu langsung menghapus salinan sementara. */
export async function buatSalinanBerwatermark(
  bufferAsli: Buffer,
  namaFileAsli: string,
  namaPengguna: string,
  emailPengguna: string,
): Promise<Buffer> {
  const ekstensi = namaFileAsli.split(".").pop()?.toLowerCase() ?? "";
  const teksWatermark = formatWatermarkText(namaPengguna, emailPengguna);
  const tempPath = path.join(
    os.tmpdir(),
    `arsip-wm-${crypto.randomUUID()}.${ekstensi || "bin"}`,
  );

  try {
    let hasilBuffer: Buffer;
    if (ekstensi === "pdf") {
      hasilBuffer = await watermarkPdf(bufferAsli, teksWatermark);
    } else if (["jpg", "jpeg", "png", "tif", "tiff"].includes(ekstensi)) {
      hasilBuffer = await watermarkGambar(bufferAsli, ekstensi, teksWatermark);
    } else {
      hasilBuffer = bufferAsli;
    }

    await fs.writeFile(tempPath, hasilBuffer);
    return await fs.readFile(tempPath);
  } finally {
    await fs.unlink(tempPath).catch((err) => {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        console.error("Gagal menghapus file sementara watermark:", err);
      }
    });
  }
}
