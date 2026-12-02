import assert from "node:assert/strict";
import test from "node:test";
import { validasiRentangBerlaku } from "@/lib/dokumen-validation";
import {
  evaluasiStatusBerlaku,
  hitungSisaHariBerlaku,
  parseFilterStatusBerlaku,
  tambahHariIso,
} from "@/lib/masa-berlaku";

test("hitungSisaHariBerlaku dan tambahHariIso akurat lintas bulan dan tahun", () => {
  assert.equal(tambahHariIso("2026-12-01", 30), "2026-12-31");
  assert.equal(tambahHariIso("2026-12-01", 90), "2027-03-01");
  assert.equal(hitungSisaHariBerlaku("2026-12-01", "2026-12-01"), 0);
  assert.equal(hitungSisaHariBerlaku("2026-11-28", "2026-12-01"), -3);
  assert.equal(hitungSisaHariBerlaku("2026-12-31", "2026-12-01"), 30);
});

test("evaluasiStatusBerlaku menghasilkan status bertingkat permanen, kedaluwarsa, <= 30, <= 90, dan > 90 hari", () => {
  const ref = "2026-12-01";

  const permanen = evaluasiStatusBerlaku(null, ref);
  assert.equal(permanen.status, "PERMANEN");
  assert.equal(permanen.label, "Berlaku Tetap");

  const lewat = evaluasiStatusBerlaku("2026-11-20", ref);
  assert.equal(lewat.status, "KEDALUWARSA");
  assert.equal(lewat.keterangan, "Terlewat 11 hari");

  const hariIni = evaluasiStatusBerlaku("2026-12-01", ref);
  assert.equal(hariIni.status, "SEGERA_HABIS");
  assert.equal(hariIni.keterangan, "Berakhir hari ini");

  const h30 = evaluasiStatusBerlaku("2026-12-31", ref);
  assert.equal(h30.status, "SEGERA_HABIS");
  assert.equal(h30.keterangan, "Sisa 30 hari");

  const h31 = evaluasiStatusBerlaku("2027-01-01", ref);
  assert.equal(h31.status, "PERHATIAN");
  assert.equal(h31.keterangan, "Sisa 31 hari");

  const h90 = evaluasiStatusBerlaku("2027-03-01", ref);
  assert.equal(h90.status, "PERHATIAN");

  const h91 = evaluasiStatusBerlaku("2027-03-02", ref);
  assert.equal(h91.status, "AKTIF");
});

test("parseFilterStatusBerlaku dan validasiRentangBerlaku menolak input tidak valid", () => {
  assert.equal(parseFilterStatusBerlaku("PERLU_PERHATIAN"), "PERLU_PERHATIAN");
  assert.equal(parseFilterStatusBerlaku("TIDAK_ADA"), "");
  assert.equal(validasiRentangBerlaku("2026-12-01", "2026-12-01"), null);
  assert.equal(validasiRentangBerlaku("2026-12-01", null), null);
  assert.match(
    validasiRentangBerlaku("2026-12-01", "2026-11-30") ?? "",
    /lebih awal/,
  );
});
