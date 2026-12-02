const globalForLimiter = globalThis as unknown as {
  uploadBuckets?: Map<number, number[]>;
};

const uploadBuckets =
  globalForLimiter.uploadBuckets ?? new Map<number, number[]>();

if (process.env.NODE_ENV !== "production") {
  globalForLimiter.uploadBuckets = uploadBuckets;
}

const JENDELA_MS = 10 * 60 * 1000;
const MAKS_UNGGAH_PER_JENDELA = 20;

/** Membatasi jumlah unggahan file per pengguna dalam jendela waktu 10 menit sesuai Bab 8. */
export function periksaRateLimitUnggah(penggunaId: number): boolean {
  const sekarang = Date.now();
  const riwayat = (uploadBuckets.get(penggunaId) ?? []).filter(
    (t) => sekarang - t < JENDELA_MS,
  );

  if (riwayat.length >= MAKS_UNGGAH_PER_JENDELA) {
    uploadBuckets.set(penggunaId, riwayat);
    return false;
  }

  riwayat.push(sekarang);
  uploadBuckets.set(penggunaId, riwayat);
  return true;
}
