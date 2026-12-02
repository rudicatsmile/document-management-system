import assert from "node:assert/strict";
import test from "node:test";
import { validasiMetadataDokumenKlien } from "@/lib/dokumen-validation";
import {
  cekRelasiHapusLokasi,
  lokasiInputSchema,
  normalisasiKodeLokasi,
} from "@/lib/lokasi-validation";
import {
  buatMatriksQr,
  buatQrSvg,
  gfEvalPoly,
  QR_VERSI_M_SPECS,
  rsComputeEc,
} from "@/lib/qr-code";

test("normalisasi, validasi, dan safe-delete lokasi arsip fisik sesuai skema lokasi_arsip", () => {
  assert.equal(normalisasiKodeLokasi("  lem-b_02 "), "LEM-B_02");

  const valid = lokasiInputSchema.safeParse({
    kode: " brk_aset-1 ",
    nama: "  Brankas Aset Utama ",
    ruangan: "  Ruang Pimpinan  ",
    keterangan: "   ",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.kode, "BRK_ASET-1");
    assert.equal(valid.data.nama, "Brankas Aset Utama");
    assert.equal(valid.data.ruangan, "Ruang Pimpinan");
    assert.equal(valid.data.keterangan, null);
  }

  const spasi = lokasiInputSchema.safeParse({
    kode: "LEMARI A",
    nama: "Lemari A",
  });
  assert.equal(spasi.success, false);

  assert.equal(cekRelasiHapusLokasi(0), null);
  assert.equal(
    cekRelasiHapusLokasi(5),
    "Lokasi arsip tidak dapat dihapus karena masih digunakan oleh 5 dokumen.",
  );

  const metaErr = validasiMetadataDokumenKlien({
    jenis: "ARSIP",
    kriteriaId: "5",
    nomorSurat: "SHM-001",
    tanggalSurat: "2026-12-01",
    berlakuSampai: "",
    kodeMap: "x".repeat(101),
    pengirim: "BPN",
    perihal: "Sertifikat Tanah",
    penerimaId: "",
  });
  assert.match(metaErr.kodeMap ?? "", /maksimal 100 karakter/);
});

test("Reed-Solomon GF(256) menghasilkan sisa pembagian 0 untuk seluruh akar generator", () => {
  const data = [0x40, 0xd2, 0x75, 0x47, 0x76, 0x17, 0x32, 0x06, 0x27, 0x26, 0x96, 0xc6, 0xc6, 0x96, 0x70, 0xec];
  const ecLen = 10;
  const ec = rsComputeEc(data, ecLen);
  assert.equal(ec.length, ecLen);

  const combined = [...data, ...ec];
  let alpha = 1;
  for (let i = 0; i < ecLen; i++) {
    assert.equal(
      gfEvalPoly(combined, alpha),
      0,
      `Syndrome gagal pada alpha^${i}`,
    );
    alpha <<= 1;
    if (alpha & 0x100) alpha ^= 0x11d;
  }
});

test("QR Code matriks dan SVG valid secara geometris untuk URL pendek hingga Versi 10", () => {
  const sampel = [
    "https://a.id/1",
    "https://arsip.kantor.example.id/dokumen/12345",
    `https://arsip.kantor-cabang.example.id/dokumen/${"9".repeat(65)}`,
    `https://arsip.panjang.example.id/dokumen/${"a".repeat(150)}`,
  ];

  for (const teks of sampel) {
    const qr = buatMatriksQr(teks);
    const spec = QR_VERSI_M_SPECS.find((s) => s.version === qr.version);
    assert.ok(spec, `Spec tidak ditemukan untuk versi ${qr.version}`);
    assert.equal(qr.size, 4 * qr.version + 17);

    // Periksa modul gelap wajib di (size - 8, 8) & pola timing baris/kolom 6
    assert.equal(qr.modules[qr.size - 8][8], true);
    assert.equal(qr.modules[6][8], true);
    assert.equal(qr.modules[6][9], false);
    assert.equal(qr.modules[8][6], true);
    assert.equal(qr.modules[9][6], false);

    // Hitung sisa modul data dan verifikasi sesuai kapasitas ISO 18004
    let dataModules = 0;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (!qr.isFunction[r][c]) dataModules++;
      }
    }
    assert.equal(
      dataModules,
      spec.totalCodewords * 8 + spec.remainderBits,
      `Jumlah modul data tidak cocok pada versi ${qr.version}`,
    );

    const svg = buatQrSvg(teks, 4);
    assert.ok(svg.startsWith("<svg "));
    assert.ok(svg.includes(`viewBox="0 0 ${qr.size + 8} ${qr.size + 8}"`));
    assert.ok(svg.endsWith("</svg>"));
  }
});
