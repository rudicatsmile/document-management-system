import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import { bolehLihatDokumen, bolehUbahDokumen } from "@/lib/akses";
import { periksaRateLimitUnggah } from "@/lib/rate-limit";
import {
  hapusFilePenyimpanan,
  selesaikanPathPenyimpanan,
  simpanFilePrivat,
} from "@/lib/storage";
import type { PenggunaItem } from "@/lib/types";
import {
  formatTanggal,
  formatWatermarkText,
  MAKS_UKURAN_FILE_BYTE,
  validasiFileDokumen,
} from "@/lib/utils";

const ADMIN: PenggunaItem = {
  id: 1,
  email: "admin@arsip.test",
  namaLengkap: "Admin",
  peran: "ADMIN",
  unitId: null,
  unitKode: null,
  unitNama: null,
  fotoVersi: null,
  gagalLogin: 0,
  terkunciSampai: null,
  dibuatPada: "2025-01-01T00:00:00.000Z",
};

const MANAJER_KEU: PenggunaItem = {
  ...ADMIN,
  id: 2,
  peran: "MANAJER",
  unitId: 2,
  unitKode: "KEUANGAN",
};

const STAF_UMUM: PenggunaItem = {
  ...ADMIN,
  id: 3,
  peran: "STAF",
  unitId: 1,
  unitKode: "UMUM",
};

test("kontrol akses berjenjang Admin, Manajer, dan Staf sesuai Bab 5", () => {
  const dokUnitUmumOlehOrangLain = {
    unitId: 1,
    pengunggahId: 99,
    penerimaId: null,
  };
  const dokUnitUmumUntukStaf = {
    unitId: 1,
    pengunggahId: 99,
    penerimaId: 3,
  };
  const dokUnitKeuangan = {
    unitId: 2,
    pengunggahId: 4,
    penerimaId: null,
  };

  assert.equal(bolehLihatDokumen(ADMIN, dokUnitUmumOlehOrangLain), true);
  assert.equal(bolehUbahDokumen(ADMIN, dokUnitUmumOlehOrangLain), true);

  assert.equal(bolehLihatDokumen(MANAJER_KEU, dokUnitKeuangan), true);
  assert.equal(bolehUbahDokumen(MANAJER_KEU, dokUnitKeuangan), true);
  assert.equal(bolehLihatDokumen(MANAJER_KEU, dokUnitUmumUntukStaf), false);

  assert.equal(bolehLihatDokumen(STAF_UMUM, dokUnitUmumOlehOrangLain), false);
  assert.equal(bolehLihatDokumen(STAF_UMUM, dokUnitUmumUntukStaf), true);
  assert.equal(bolehUbahDokumen(STAF_UMUM, dokUnitUmumUntukStaf), false);
  assert.equal(
    bolehUbahDokumen(STAF_UMUM, { unitId: 1, pengunggahId: 3 }),
    true,
  );
});

test("format tanggal dan teks watermark sesuai Bab 6", () => {
  assert.equal(formatTanggal("2025-05-12"), "12/05/2025");
  const waktu = new Date(2025, 4, 12, 9, 5);
  assert.equal(
    formatWatermarkText("Rina Oktaviani", "rina.oktaviani@arsip.test", waktu),
    "Diunduh oleh Rina Oktaviani (rina.oktaviani@arsip.test) pada 12/05/2025 09:05",
  );
});

test("validasi file dokumen menolak ekstensi terlarang dan ukuran > 20 MB", () => {
  assert.match(
    validasiFileDokumen(new File(["x"], "skrip.exe")) ?? "",
    /Format file tidak didukung/,
  );

  const fileBesar = new File(["a"], "besar.pdf", { type: "application/pdf" });
  Object.defineProperty(fileBesar, "size", {
    value: MAKS_UKURAN_FILE_BYTE + 1,
  });
  assert.match(
    validasiFileDokumen(fileBesar) ?? "",
    /Ukuran file melebihi 20 MB/,
  );

  assert.equal(validasiFileDokumen(new File(["abc"], "surat.pdf")), null);
});

test("penyimpanan privat menolak spoofing isi file, mencegah path traversal, dan menyimpan PDF asli", async () => {
  assert.throws(() => selesaikanPathPenyimpanan("../../.env"));

  const pdfPalsu = new File(["bukan pdf sungguhan"], "palsu.pdf", {
    type: "application/pdf",
  });
  const tolak = await simpanFilePrivat(pdfPalsu);
  assert.equal(tolak.ok, false);

  const pdfDoc = await PDFDocument.create();
  pdfDoc.addPage();
  const bytes = Buffer.from(await pdfDoc.save());
  const pdfAsli = new File([bytes], "resmi.pdf", { type: "application/pdf" });

  const simpan = await simpanFilePrivat(pdfAsli);
  assert.equal(simpan.ok, true);
  if (simpan.ok) {
    assert.equal(simpan.data.sha256.length, 64);
    assert.equal(simpan.data.tipeMime, "application/pdf");
    await hapusFilePenyimpanan(simpan.data.pathPenyimpanan);
  }
});

test("rate limit unggah membatasi maksimal 20 unggahan per jendela", () => {
  const userIdUji = 99991;
  for (let i = 0; i < 20; i++) {
    assert.equal(periksaRateLimitUnggah(userIdUji), true);
  }
  assert.equal(periksaRateLimitUnggah(userIdUji), false);
});
