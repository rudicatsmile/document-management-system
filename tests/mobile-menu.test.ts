import assert from "node:assert/strict";
import test from "node:test";
import {
  ambilMenuMobilePeran,
  apakahTautanMobileAktif,
} from "@/lib/mobile-menu";

test("konfigurasi menu mobile membedakan hak akses dan keperluan ADMIN, MANAJER, dan STAF", () => {
  const admin = ambilMenuMobilePeran("ADMIN");
  const manajer = ambilMenuMobilePeran("MANAJER");
  const staf = ambilMenuMobilePeran("STAF");

  assert.deepEqual(
    admin.pintasanBawah.map((i) => i.href),
    ["/dashboard", "/dokumen", "/admin/log"],
  );
  assert.deepEqual(
    manajer.pintasanBawah.map((i) => i.href),
    ["/dashboard", "/dokumen", "/dokumen?berlaku=PERLU_PERHATIAN"],
  );
  assert.deepEqual(
    staf.pintasanBawah.map((i) => i.href),
    ["/dokumen", "/dokumen/baru", "/notifikasi"],
  );

  const semuaHrefAdmin = admin.grupSheet.flatMap((g) =>
    g.items.map((i) => i.href),
  );
  for (const routeAdmin of [
    "/admin/pengguna",
    "/admin/unit",
    "/admin/kriteria",
    "/admin/lokasi",
    "/admin/log",
  ]) {
    assert.ok(
      semuaHrefAdmin.includes(routeAdmin),
      `Menu ADMIN harus menyertakan ${routeAdmin}`,
    );
  }

  for (const nonAdmin of [manajer, staf]) {
    const semuaHref = nonAdmin.grupSheet.flatMap((g) =>
      g.items.map((i) => i.href),
    );
    assert.equal(
      semuaHref.some((h) => h.startsWith("/admin")),
      false,
      "Menu MANAJER dan STAF tidak boleh memuat tautan /admin/*",
    );
  }
});

test("apakahTautanMobileAktif mengenali rute dasar, detail dokumen, dan filter kueri secara akurat", () => {
  assert.equal(
    apakahTautanMobileAktif("/dokumen", "/dokumen", new URLSearchParams()),
    true,
  );
  assert.equal(
    apakahTautanMobileAktif("/dokumen", "/dokumen/4", new URLSearchParams()),
    true,
  );
  assert.equal(
    apakahTautanMobileAktif(
      "/dokumen",
      "/dokumen/baru",
      new URLSearchParams(),
    ),
    false,
  );
  assert.equal(
    apakahTautanMobileAktif(
      "/dokumen/baru",
      "/dokumen/baru",
      new URLSearchParams(),
    ),
    true,
  );
  assert.equal(
    apakahTautanMobileAktif(
      "/dokumen",
      "/dokumen",
      new URLSearchParams("jenis=ARSIP"),
    ),
    false,
  );
  assert.equal(
    apakahTautanMobileAktif(
      "/dokumen?jenis=ARSIP",
      "/dokumen",
      new URLSearchParams("jenis=ARSIP"),
    ),
    true,
  );
  assert.equal(
    apakahTautanMobileAktif(
      "/dokumen?berlaku=PERLU_PERHATIAN",
      "/dokumen",
      new URLSearchParams("berlaku=PERLU_PERHATIAN"),
    ),
    true,
  );
});
