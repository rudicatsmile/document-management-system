import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { buatTagFotoProfil } from "@/lib/auth";
import { cekMagicBytesFoto, simpanFotoProfilPrivat } from "@/lib/avatar-storage";
import {
  gantiKataSandiSchema,
  MAKS_UKURAN_FOTO_BYTE,
  profilNamaSchema,
  validasiFileFotoClient,
} from "@/lib/profil-validation";
import { hapusFilePenyimpanan } from "@/lib/storage";

test("validasiFileFotoClient menerima JPG/PNG/WebP <= 2 MB dan menolak format/ukuran lain", () => {
  assert.equal(validasiFileFotoClient(null), "Pilih file foto terlebih dahulu.");
  assert.match(
    validasiFileFotoClient(new File(["x"], "animasi.gif")) ?? "",
    /Format foto harus JPG, PNG, atau WebP/,
  );

  const besar = new File(["a"], "foto.png", { type: "image/png" });
  Object.defineProperty(besar, "size", { value: MAKS_UKURAN_FOTO_BYTE + 1 });
  assert.match(validasiFileFotoClient(besar) ?? "", /maksimal 2 MB/);

  assert.equal(
    validasiFileFotoClient(new File(["abc"], "avatar.webp", { type: "image/webp" })),
    null,
  );
});

test("profilNamaSchema dan gantiKataSandiSchema menerapkan aturan keamanan sandi", () => {
  const namaValid = profilNamaSchema.safeParse({ namaLengkap: "  Rina Oktaviani  " });
  assert.equal(namaValid.success, true);
  if (namaValid.success) {
    assert.equal(namaValid.data.namaLengkap, "Rina Oktaviani");
  }

  const lemah = gantiKataSandiSchema.safeParse({
    kataSandiLama: "Arsip2025!",
    kataSandiBaru: "abcdefg",
    konfirmasiKataSandi: "abcdefg",
  });
  assert.equal(lemah.success, false);

  const sama = gantiKataSandiSchema.safeParse({
    kataSandiLama: "Arsip2025!",
    kataSandiBaru: "Arsip2025!",
    konfirmasiKataSandi: "Arsip2025!",
  });
  assert.equal(sama.success, false);

  const tidakCocok = gantiKataSandiSchema.safeParse({
    kataSandiLama: "Arsip2025!",
    kataSandiBaru: "Baru2026!",
    konfirmasiKataSandi: "Beda2026!",
  });
  assert.equal(tidakCocok.success, false);

  const valid = gantiKataSandiSchema.safeParse({
    kataSandiLama: "Arsip2025!",
    kataSandiBaru: "Baru2026!",
    konfirmasiKataSandi: "Baru2026!",
  });
  assert.equal(valid.success, true);
});

test("simpanFotoProfilPrivat menolak spoofing dan menyimpan PNG asli sebagai WebP 256x256 privat", async () => {
  const palsu = new File(["bukan gambar"], "palsu.png", { type: "image/png" });
  const tolak = await simpanFotoProfilPrivat(palsu);
  assert.equal(tolak.ok, false);
  assert.equal(cekMagicBytesFoto(Buffer.from("bukan gambar"), "png"), false);

  const pngAsli = await sharp({
    create: {
      width: 400,
      height: 300,
      channels: 3,
      background: { r: 37, g: 99, b: 235 },
    },
  })
    .png()
    .toBuffer();

  assert.equal(cekMagicBytesFoto(pngAsli, "png"), true);

  const fileAsli = new File([new Uint8Array(pngAsli)], "foto.png", {
    type: "image/png",
  });
  const hasil = await simpanFotoProfilPrivat(fileAsli);
  assert.equal(hasil.ok, true);
  if (hasil.ok) {
    assert.match(hasil.pathPenyimpanan, /^avatars\/.+\.webp$/);
    const tag = buatTagFotoProfil(hasil.pathPenyimpanan);
    assert.ok(tag && !tag.includes("avatars"));
    assert.equal(buatTagFotoProfil(null), null);
    await hapusFilePenyimpanan(hasil.pathPenyimpanan);
  }
});
