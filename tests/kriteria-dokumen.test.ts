import assert from "node:assert/strict";
import test from "node:test";
import {
  JENIS_DOKUMEN_VALUES,
  validasiMetadataDokumenKlien,
} from "@/lib/dokumen-validation";
import {
  cekRelasiHapusKriteria,
  kriteriaInputSchema,
  normalisasiKodeKriteria,
} from "@/lib/kriteria-validation";
import { labelJenisDokumen, labelJenisDokumenRingkas } from "@/lib/utils";

test("normalisasi dan validasi input kriteria sesuai skema tabel kriteria", () => {
  assert.equal(normalisasiKodeKriteria("  aset-01  "), "ASET-01");

  const valid = kriteriaInputSchema.safeParse({
    kode: "  sk_pegawai ",
    nama: "  Kepegawaian & SK  ",
    deskripsi: "   ",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.kode, "SK_PEGAWAI");
    assert.equal(valid.data.nama, "Kepegawaian & SK");
    assert.equal(valid.data.deskripsi, null);
  }

  const denganDeskripsi = kriteriaInputSchema.safeParse({
    kode: "IJAZAH",
    nama: "Ijazah & Pendidikan",
    deskripsi: "  Ijazah, transkrip, sertifikat pelatihan  ",
  });
  assert.equal(denganDeskripsi.success, true);
  if (denganDeskripsi.success) {
    assert.equal(
      denganDeskripsi.data.deskripsi,
      "Ijazah, transkrip, sertifikat pelatihan",
    );
  }

  const spasi = kriteriaInputSchema.safeParse({
    kode: "SURAT TANAH",
    nama: "Aset Tanah",
  });
  assert.equal(spasi.success, false);

  const terlaluPanjang = kriteriaInputSchema.safeParse({
    kode: "K".repeat(21),
    nama: "Kriteria Panjang",
  });
  assert.equal(terlaluPanjang.success, false);

  const namaKosong = kriteriaInputSchema.safeParse({
    kode: "ASET",
    nama: "   ",
  });
  assert.equal(namaKosong.success, false);
});

test("cekRelasiHapusKriteria memblokir penghapusan kriteria yang masih dipakai dokumen", () => {
  assert.equal(cekRelasiHapusKriteria(0), null);
  assert.equal(
    cekRelasiHapusKriteria(4),
    "Kriteria dokumen tidak dapat dihapus karena masih digunakan oleh 4 dokumen.",
  );
});

test("urutan dan label jenis dokumen menempatkan Arsip / Dokumen Tetap di posisi pertama", () => {
  assert.deepEqual([...JENIS_DOKUMEN_VALUES], ["ARSIP", "MASUK", "KELUAR"]);
  assert.equal(labelJenisDokumen("MASUK"), "Surat Masuk");
  assert.equal(labelJenisDokumen("KELUAR"), "Surat Keluar");
  assert.equal(labelJenisDokumen("ARSIP"), "Arsip / Dokumen Tetap");

  assert.equal(labelJenisDokumenRingkas("MASUK"), "Surat Masuk");
  assert.equal(labelJenisDokumenRingkas("KELUAR"), "Surat Keluar");
  assert.equal(labelJenisDokumenRingkas("ARSIP"), "Arsip Tetap");
});

test("validasi metadata dokumen mewajibkan kriteria dan membolehkan penerima kosong untuk ARSIP", () => {
  const errorMasuk = validasiMetadataDokumenKlien({
    jenis: "MASUK",
    kriteriaId: "",
    nomorSurat: "001/TEST",
    tanggalSurat: "2026-12-01",
    berlakuSampai: "",
    pengirim: "Dinas",
    perihal: "Undangan",
    penerimaId: "",
  });
  assert.equal(errorMasuk.kriteriaId, "Kriteria dokumen wajib dipilih.");
  assert.equal(
    errorMasuk.penerimaId,
    "Penerima wajib dipilih untuk surat masuk.",
  );

  const errorTanggal = validasiMetadataDokumenKlien({
    jenis: "ARSIP",
    kriteriaId: "4",
    nomorSurat: "AKR-001",
    tanggalSurat: "2026-12-01",
    berlakuSampai: "2026-11-30",
    pengirim: "BAN-PT",
    perihal: "Surat Akreditasi",
    penerimaId: "",
  });
  assert.equal(
    errorTanggal.berlakuSampai,
    "Tanggal berlaku tidak boleh lebih awal dari tanggal dokumen.",
  );

  const validArsip = validasiMetadataDokumenKlien({
    jenis: "ARSIP",
    kriteriaId: "5",
    nomorSurat: "SHM-001",
    tanggalSurat: "2026-12-01",
    berlakuSampai: "",
    pengirim: "BPN",
    perihal: "Sertifikat Tanah",
    penerimaId: "",
  });
  assert.deepEqual(validArsip, {});
});
