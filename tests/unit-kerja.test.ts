import assert from "node:assert/strict";
import test from "node:test";
import {
  cekRelasiHapusUnit,
  normalisasiKodeUnit,
  unitInputSchema,
} from "@/lib/unit-validation";

test("normalisasi dan validasi input unit kerja sesuai skema tabel unit", () => {
  assert.equal(normalisasiKodeUnit("  humas-01  "), "HUMAS-01");

  const valid = unitInputSchema.safeParse({
    kode: "  humas_it ",
    nama: "  Bagian Hubungan Masyarakat  ",
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.kode, "HUMAS_IT");
    assert.equal(valid.data.nama, "Bagian Hubungan Masyarakat");
  }

  const spasi = unitInputSchema.safeParse({
    kode: "BAGIAN UMUM",
    nama: "Bagian Umum",
  });
  assert.equal(spasi.success, false);

  const terlaluPanjang = unitInputSchema.safeParse({
    kode: "A".repeat(21),
    nama: "Unit Panjang",
  });
  assert.equal(terlaluPanjang.success, false);

  const namaKosong = unitInputSchema.safeParse({
    kode: "IT",
    nama: "   ",
  });
  assert.equal(namaKosong.success, false);
});

test("cekRelasiHapusUnit memblokir penghapusan unit yang masih dipakai", () => {
  assert.equal(cekRelasiHapusUnit(0, 0), null);
  assert.equal(
    cekRelasiHapusUnit(2, 0),
    "Unit kerja tidak dapat dihapus karena masih digunakan oleh 2 pengguna.",
  );
  assert.equal(
    cekRelasiHapusUnit(0, 3),
    "Unit kerja tidak dapat dihapus karena masih digunakan oleh 3 dokumen.",
  );
  assert.equal(
    cekRelasiHapusUnit(2, 3),
    "Unit kerja tidak dapat dihapus karena masih digunakan oleh 2 pengguna dan 3 dokumen.",
  );
});
