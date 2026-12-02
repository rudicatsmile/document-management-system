import { existsSync } from "node:fs";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import { kriteria, lokasiArsip, pengguna, unit } from "./schema";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const KRITERIA_AWAL = [
  {
    kode: "SURAT",
    nama: "Surat Menyurat",
    deskripsi: "Surat masuk dan surat keluar resmi antar instansi atau unit kerja.",
  },
  {
    kode: "KEPEGAWAIAN",
    nama: "Kepegawaian & SK",
    deskripsi: "Surat pengangkatan pegawai, SK jabatan, mutasi, kontrak kerja, dan cuti.",
  },
  {
    kode: "IJAZAH",
    nama: "Ijazah & Pendidikan",
    deskripsi: "Ijazah, transkrip nilai, sertifikat pelatihan, dan dokumen pendidikan.",
  },
  {
    kode: "AKREDITASI",
    nama: "Akreditasi & Perizinan",
    deskripsi: "Surat akreditasi, sertifikat akreditasi, izin operasional, dan SK pendirian.",
  },
  {
    kode: "ASET",
    nama: "Aset, Tanah & Bangunan",
    deskripsi: "Sertifikat tanah dan bangunan, IMB, akta hibah, serta kepemilikan aset.",
  },
  {
    kode: "KEUANGAN",
    nama: "Keuangan & Anggaran",
    deskripsi: "Laporan keuangan, SPK, faktur, kuitansi, dan dokumen perpajakan.",
  },
  {
    kode: "LAINNYA",
    nama: "Dokumen Lainnya",
    deskripsi: "Arsip dokumen lain di luar kategori utama.",
  },
] as const;

const LOKASI_AWAL = [
  {
    kode: "LEM-A-R1",
    nama: "Lemari A - Rak 1",
    ruangan: "Ruang Tata Usaha",
    keterangan: "Surat menyurat dan ordner arsip aktif tahun berjalan.",
  },
  {
    kode: "LEM-B-R1",
    nama: "Lemari B - Rak 1",
    ruangan: "Ruang Tata Usaha",
    keterangan: "Berkas kepegawaian, SK pengangkatan pegawai, dan salinan ijazah.",
  },
  {
    kode: "BRK-01",
    nama: "Brankas Aset 01",
    ruangan: "Ruang Pimpinan",
    keterangan: "Dokumen vital asli: sertifikat tanah/bangunan dan sertifikat akreditasi.",
  },
  {
    kode: "RAK-INAKTIF",
    nama: "Rak Arsip Inaktif",
    ruangan: "Gudang Arsip",
    keterangan: "Boks dokumen keuangan dan arsip tahun sebelumnya.",
  },
] as const;

const UNIT_AWAL = [
  { kode: "UMUM", nama: "Bagian Umum" },
  { kode: "KEUANGAN", nama: "Bagian Keuangan" },
  { kode: "SDM", nama: "Bagian Sumber Daya Manusia" },
] as const;

const PENGGUNA_AWAL = [
  {
    email: "siti.nurhaliza@arsip.test",
    namaLengkap: "Siti Nurhaliza",
    peran: "ADMIN" as const,
    unitKode: null,
  },
  {
    email: "dedi.kurniawan@arsip.test",
    namaLengkap: "Dedi Kurniawan",
    peran: "MANAJER" as const,
    unitKode: "KEUANGAN",
  },
  {
    email: "rina.oktaviani@arsip.test",
    namaLengkap: "Rina Oktaviani",
    peran: "STAF" as const,
    unitKode: "UMUM",
  },
  {
    email: "agus.setiawan@arsip.test",
    namaLengkap: "Agus Setiawan",
    peran: "STAF" as const,
    unitKode: "KEUANGAN",
  },
] as const;

async function jalankanSeed(): Promise<void> {
  const unitIdMap = new Map<string, number>();

  for (const item of UNIT_AWAL) {
    const existing = await db
      .select({ id: unit.id })
      .from(unit)
      .where(eq(unit.kode, item.kode))
      .limit(1);

    if (existing.length > 0) {
      unitIdMap.set(item.kode, existing[0].id);
    } else {
      const [inserted] = await db
        .insert(unit)
        .values({ kode: item.kode, nama: item.nama });
      unitIdMap.set(item.kode, inserted.insertId);
    }
  }

  const kataSandiDefaultHash = await bcrypt.hash("Arsip2025!", 12);

  for (const u of PENGGUNA_AWAL) {
    const existing = await db
      .select({ id: pengguna.id })
      .from(pengguna)
      .where(eq(pengguna.email, u.email))
      .limit(1);

    if (existing.length === 0) {
      const unitId = u.unitKode ? (unitIdMap.get(u.unitKode) ?? null) : null;
      await db.insert(pengguna).values({
        email: u.email,
        namaLengkap: u.namaLengkap,
        kataSandiHash: kataSandiDefaultHash,
        peran: u.peran,
        unitId,
      });
    }
  }

  for (const item of KRITERIA_AWAL) {
    const existing = await db
      .select({ id: kriteria.id })
      .from(kriteria)
      .where(eq(kriteria.kode, item.kode))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(kriteria).values({
        kode: item.kode,
        nama: item.nama,
        deskripsi: item.deskripsi,
      });
    }
  }

  for (const item of LOKASI_AWAL) {
    const existing = await db
      .select({ id: lokasiArsip.id })
      .from(lokasiArsip)
      .where(eq(lokasiArsip.kode, item.kode))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(lokasiArsip).values({
        kode: item.kode,
        nama: item.nama,
        ruangan: item.ruangan,
        keterangan: item.keterangan,
      });
    }
  }

  console.info(
    "Seed selesai: 3 unit, 7 kriteria, 4 lokasi arsip, dan 4 pengguna awal siap digunakan.",
  );
}

jalankanSeed()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
