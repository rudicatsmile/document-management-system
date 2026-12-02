import zlib from "node:zlib";

interface ZipEntry {
  nama: string;
  metodeKompresi: number;
  ukuranTerkompresi: number;
  offsetHeaderLokal: number;
}

function cariEndOfCentralDirectory(buf: Buffer): number {
  const minOffset = Math.max(0, buf.length - 65557);
  for (let i = buf.length - 22; i >= minOffset; i--) {
    if (
      buf[i] === 0x50 &&
      buf[i + 1] === 0x4b &&
      buf[i + 2] === 0x05 &&
      buf[i + 3] === 0x06
    ) {
      return i;
    }
  }
  return -1;
}

function bacaDaftarEntryZip(buf: Buffer): ZipEntry[] {
  const eocdOffset = cariEndOfCentralDirectory(buf);
  if (eocdOffset < 0) {
    throw new Error("Arsip dokumen ZIP tidak valid.");
  }

  const jumlahEntry = buf.readUInt16LE(eocdOffset + 10);
  let cdOffset = buf.readUInt32LE(eocdOffset + 16);
  const entries: ZipEntry[] = [];

  for (let i = 0; i < jumlahEntry; i++) {
    if (cdOffset + 46 > buf.length || buf.readUInt32LE(cdOffset) !== 0x02014b50) {
      break;
    }
    const metodeKompresi = buf.readUInt16LE(cdOffset + 10);
    const ukuranTerkompresi = buf.readUInt32LE(cdOffset + 20);
    const panjangNama = buf.readUInt16LE(cdOffset + 28);
    const panjangEkstra = buf.readUInt16LE(cdOffset + 30);
    const panjangKomentar = buf.readUInt16LE(cdOffset + 32);
    const offsetHeaderLokal = buf.readUInt32LE(cdOffset + 42);
    const nama = buf
      .subarray(cdOffset + 46, cdOffset + 46 + panjangNama)
      .toString("utf8");

    entries.push({
      nama,
      metodeKompresi,
      ukuranTerkompresi,
      offsetHeaderLokal,
    });

    cdOffset += 46 + panjangNama + panjangEkstra + panjangKomentar;
  }

  return entries;
}

function ekstrakIsiEntryZip(buf: Buffer, entry: ZipEntry): Buffer {
  const pos = entry.offsetHeaderLokal;
  if (pos + 30 > buf.length || buf.readUInt32LE(pos) !== 0x04034b50) {
    throw new Error(`Header entry ZIP rusak: ${entry.nama}`);
  }
  const panjangNama = buf.readUInt16LE(pos + 26);
  const panjangEkstra = buf.readUInt16LE(pos + 28);
  const dataStart = pos + 30 + panjangNama + panjangEkstra;
  const dataEnd = dataStart + entry.ukuranTerkompresi;
  if (dataEnd > buf.length) {
    throw new Error(`Ukuran data entry ZIP melebihi batas: ${entry.nama}`);
  }
  const rawSlice = buf.subarray(dataStart, dataEnd);
  if (entry.metodeKompresi === 0) return rawSlice;
  if (entry.metodeKompresi === 8) return zlib.inflateRawSync(rawSlice);
  throw new Error(`Metode kompresi ZIP tidak didukung (${entry.metodeKompresi}).`);
}

function bersihkanXmlKeTeks(xml: string): string {
  return xml
    .replace(/<\/(a:p|text:p|text:h|w:p|p|tr|row)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}

/** Mengekstrak teks dari seluruh slide PPTX (ppt/slides/slide*.xml). */
export function ekstrakTeksPptx(buffer: Buffer): string {
  const entries = bacaDaftarEntryZip(buffer)
    .filter((e) => /^ppt\/slides\/slide\d+\.xml$/i.test(e.nama))
    .sort((a, b) => a.nama.localeCompare(b.nama, undefined, { numeric: true }));

  if (entries.length === 0) {
    throw new Error("Slide teks tidak ditemukan di dalam file PPTX.");
  }

  const bagian = entries.map((entry) =>
    bersihkanXmlKeTeks(ekstrakIsiEntryZip(buffer, entry).toString("utf8")),
  );
  return bagian.filter(Boolean).join("\n\n");
}

/** Mengekstrak teks dari dokumen OpenDocument ODT atau ODP (content.xml). */
export function ekstrakTeksOpenDocument(buffer: Buffer): string {
  const entries = bacaDaftarEntryZip(buffer);
  const contentEntry = entries.find((e) => e.nama === "content.xml");
  if (!contentEntry) {
    throw new Error("Konten teks (content.xml) tidak ditemukan di file OpenDocument.");
  }
  const xml = ekstrakIsiEntryZip(buffer, contentEntry).toString("utf8");
  return bersihkanXmlKeTeks(xml);
}
