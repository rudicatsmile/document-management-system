import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument, StandardFonts } from "pdf-lib";
import sharp from "sharp";
import * as XLSX from "xlsx";
import { ekstrakTeksDokumen } from "@/lib/ocr-extractor";
import { buatSalinanBerwatermark } from "@/lib/watermark";

function buatZipStored(entries: Array<{ nama: string; isi: string }>): Buffer {
  const lokalParts: Buffer[] = [];
  const cdParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const namaBuf = Buffer.from(entry.nama, "utf8");
    const dataBuf = Buffer.from(entry.isi, "utf8");

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(namaBuf.length, 26);

    lokalParts.push(localHeader, namaBuf, dataBuf);

    const cdHeader = Buffer.alloc(46);
    cdHeader.writeUInt32LE(0x02014b50, 0);
    cdHeader.writeUInt16LE(20, 4);
    cdHeader.writeUInt16LE(20, 6);
    cdHeader.writeUInt16LE(0, 10);
    cdHeader.writeUInt32LE(dataBuf.length, 20);
    cdHeader.writeUInt32LE(dataBuf.length, 24);
    cdHeader.writeUInt16LE(namaBuf.length, 28);
    cdHeader.writeUInt32LE(offset, 42);

    cdParts.push(cdHeader, namaBuf);
    offset += localHeader.length + namaBuf.length + dataBuf.length;
  }

  const cdSize = cdParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdSize, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...lokalParts, ...cdParts, eocd]);
}

test("ekstraksi teks TXT, XLSX, PPTX, ODT, dan PDF berteks", async () => {
  const txt = await ekstrakTeksDokumen(
    Buffer.from("Permohonan pencairan dana operasional", "utf8"),
    "catatan.txt",
    "eng",
  );
  assert.match(txt, /pencairan dana operasional/i);

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ["Nomor", "Perihal", "Anggaran"],
    ["KU.04.01/118/V/2025", "Operasional Mei", "48500000"],
  ]);
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  const xlsxBuf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
  const xlsxText = await ekstrakTeksDokumen(xlsxBuf, "anggaran.xlsx", "eng");
  assert.match(xlsxText, /Operasional Mei/);

  const pptxBuf = buatZipStored([
    {
      nama: "ppt/slides/slide1.xml",
      isi: "<p:sld><a:t>Rapat Koordinasi Triwulan II</a:t></p:sld>",
    },
  ]);
  const pptxText = await ekstrakTeksDokumen(pptxBuf, "materi.pptx", "eng");
  assert.match(pptxText, /Rapat Koordinasi Triwulan II/);

  const odtBuf = buatZipStored([
    {
      nama: "content.xml",
      isi: "<office:document-content><text:p>Berita acara arsip kantor</text:p></office:document-content>",
    },
  ]);
  const odtText = await ekstrakTeksDokumen(odtBuf, "berita.odt", "eng");
  assert.match(odtText, /Berita acara arsip kantor/);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const page = pdfDoc.addPage([595, 842]);
  page.drawText("Surat Undangan Rapat Anggaran 2025", {
    x: 60,
    y: 760,
    size: 14,
    font,
  });
  const pdfBuf = Buffer.from(await pdfDoc.save());
  const pdfText = await ekstrakTeksDokumen(pdfBuf, "undangan.pdf", "eng");
  assert.match(pdfText, /Rapat Anggaran 2025/);

  await assert.rejects(() =>
    ekstrakTeksDokumen(Buffer.from("binary"), "lama.doc", "eng"),
  );
});

test("OCR gambar PNG dan PDF hasil scan dengan tesseract.js (ind+eng)", async () => {
  const svgTeks = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="220">
    <rect width="800" height="220" fill="#FFFFFF" />
    <text x="40" y="120" font-family="Arial, sans-serif" font-size="44" font-weight="bold" fill="#000000">ARSIP SURAT RESMI 2025</text>
  </svg>`;
  const pngTeks = await sharp(Buffer.from(svgTeks)).png().toBuffer();

  const teksGambar = await ekstrakTeksDokumen(pngTeks, "scan.png", "ind+eng");
  assert.match(teksGambar.toUpperCase(), /ARSIP/);

  const pdfScan = await PDFDocument.create();
  const embedded = await pdfScan.embedPng(pngTeks);
  const page = pdfScan.addPage([600, 400]);
  page.drawImage(embedded, { x: 20, y: 200, width: 560, height: 154 });
  const pdfScanBuf = Buffer.from(await pdfScan.save());

  const teksPdfScan = await ekstrakTeksDokumen(pdfScanBuf, "scan.pdf", "ind+eng");
  assert.match(teksPdfScan.toUpperCase(), /ARSIP/);
});

test("watermark pada PDF dan gambar mempertahankan format dan ukuran gambar", async () => {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.addPage([595, 842]);
  const pdfBuf = Buffer.from(await pdfDoc.save());

  const pdfWm = await buatSalinanBerwatermark(
    pdfBuf,
    "dokumen.pdf",
    "Siti Nurhaliza",
    "siti.nurhaliza@arsip.test",
  );
  const loaded = await PDFDocument.load(pdfWm);
  assert.equal(loaded.getPageCount(), 1);

  const imgBuf = await sharp({
    create: {
      width: 640,
      height: 480,
      channels: 3,
      background: { r: 248, g: 250, b: 252 },
    },
  })
    .jpeg()
    .toBuffer();

  const imgWm = await buatSalinanBerwatermark(
    imgBuf,
    "scan.jpg",
    "Dedi Kurniawan",
    "dedi.kurniawan@arsip.test",
  );
  const meta = await sharp(imgWm).metadata();
  assert.equal(meta.format, "jpeg");
  assert.equal(meta.width, 640);
  assert.equal(meta.height, 480);
});
