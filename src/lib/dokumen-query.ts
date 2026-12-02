import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  isNull,
  like,
  lt,
  lte,
  sql,
  type SQL,
} from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { db } from "@/db";
import {
  dokumen,
  dokumenVersi,
  kriteria,
  logAktivitas,
  lokasiArsip,
  notifikasi,
  pengguna,
  unit,
} from "@/db/schema";
import { bolehLihatDokumen, kondisiAksesDokumen } from "@/lib/akses";
import { buatTagFotoProfil } from "@/lib/auth";
import { tambahHariIso, tanggalHariIniIso } from "@/lib/masa-berlaku";
import type {
  DokumenItem,
  DokumenVersiItem,
  FilterStatusBerlaku,
  JenisSurat,
  KriteriaItem,
  KriteriaStatItem,
  LogAktivitasItem,
  LokasiArsipItem,
  LokasiArsipStatItem,
  NotifikasiItem,
  PenggunaItem,
  UnitItem,
  UnitStatItem,
} from "@/lib/types";

export interface FilterDokumenQuery {
  jenis?: JenisSurat | "";
  kriteriaId?: number | null;
  lokasiId?: number | null;
  statusBerlaku?: FilterStatusBerlaku;
  nomorSurat?: string;
  pengirim?: string;
  tanggalDari?: string;
  tanggalSampai?: string;
  kataKunci?: string;
}

/** Mengambil daftar dokumen dengan versi aktifnya sesuai kondisi WHERE dan urutan yang diberikan. */
export async function kueriDaftarDokumen(
  kondisi: SQL[],
  urutkan: SQL[],
  batas: number,
): Promise<DokumenItem[]> {
  const pengunggah = alias(pengguna, "pengunggah");
  const penerima = alias(pengguna, "penerima");
  const pengunggahVersi = alias(pengguna, "pengunggah_versi");

  const kondisiLengkap: SQL[] = [
    sql`${dokumenVersi.versiKe} = (SELECT MAX(dv2.versi_ke) FROM dokumen_versi dv2 WHERE dv2.dokumen_id = ${dokumen.id})`,
    ...kondisi,
  ];

  const rows = await db
    .select({
      dokId: dokumen.id,
      jenis: dokumen.jenis,
      kriteriaId: dokumen.kriteriaId,
      kriteriaKode: kriteria.kode,
      kriteriaNama: kriteria.nama,
      nomorSurat: dokumen.nomorSurat,
      tanggalSurat: dokumen.tanggalSurat,
      berlakuSampai: dokumen.berlakuSampai,
      pengirim: dokumen.pengirim,
      perihal: dokumen.perihal,
      unitId: dokumen.unitId,
      unitKode: unit.kode,
      unitNama: unit.nama,
      lokasiId: dokumen.lokasiId,
      lokasiKode: lokasiArsip.kode,
      lokasiNama: lokasiArsip.nama,
      lokasiRuangan: lokasiArsip.ruangan,
      kodeMap: dokumen.kodeMap,
      pengunggahId: dokumen.pengunggahId,
      namaPengunggah: pengunggah.namaLengkap,
      penerimaId: dokumen.penerimaId,
      namaPenerima: penerima.namaLengkap,
      dibuatPada: dokumen.dibuatPada,
      diubahPada: dokumen.diubahPada,
      versiId: dokumenVersi.id,
      versiKe: dokumenVersi.versiKe,
      namaFileAsli: dokumenVersi.namaFileAsli,
      tipeMime: dokumenVersi.tipeMime,
      ukuranByte: dokumenVersi.ukuranByte,
      sha256: dokumenVersi.sha256,
      catatan: dokumenVersi.catatan,
      teksOcr: dokumenVersi.teksOcr,
      statusOcr: dokumenVersi.statusOcr,
      pesanOcr: dokumenVersi.pesanOcr,
      diunggahOleh: dokumenVersi.diunggahOleh,
      namaPengunggahVersi: pengunggahVersi.namaLengkap,
      diunggahPada: dokumenVersi.diunggahPada,
    })
    .from(dokumen)
    .innerJoin(kriteria, eq(dokumen.kriteriaId, kriteria.id))
    .innerJoin(unit, eq(dokumen.unitId, unit.id))
    .leftJoin(lokasiArsip, eq(dokumen.lokasiId, lokasiArsip.id))
    .innerJoin(pengunggah, eq(dokumen.pengunggahId, pengunggah.id))
    .leftJoin(penerima, eq(dokumen.penerimaId, penerima.id))
    .innerJoin(dokumenVersi, eq(dokumen.id, dokumenVersi.dokumenId))
    .innerJoin(pengunggahVersi, eq(dokumenVersi.diunggahOleh, pengunggahVersi.id))
    .where(and(...kondisiLengkap))
    .orderBy(...urutkan)
    .limit(batas);

  return rows.map((r) => ({
    id: r.dokId,
    jenis: r.jenis,
    kriteriaId: r.kriteriaId,
    kriteriaKode: r.kriteriaKode,
    kriteriaNama: r.kriteriaNama,
    nomorSurat: r.nomorSurat,
    tanggalSurat: r.tanggalSurat,
    berlakuSampai: r.berlakuSampai ?? null,
    pengirim: r.pengirim,
    perihal: r.perihal,
    unitId: r.unitId,
    unitKode: r.unitKode,
    unitNama: r.unitNama,
    lokasiId: r.lokasiId,
    lokasiKode: r.lokasiKode ?? null,
    lokasiNama: r.lokasiNama ?? null,
    lokasiRuangan: r.lokasiRuangan ?? null,
    kodeMap: r.kodeMap ?? null,
    pengunggahId: r.pengunggahId,
    namaPengunggah: r.namaPengunggah,
    penerimaId: r.penerimaId,
    namaPenerima: r.namaPenerima ?? null,
    dibuatPada: r.dibuatPada.toISOString(),
    diubahPada: r.diubahPada.toISOString(),
    versiAktif: {
      id: r.versiId,
      dokumenId: r.dokId,
      versiKe: r.versiKe,
      namaFileAsli: r.namaFileAsli,
      tipeMime: r.tipeMime,
      ukuranByte: r.ukuranByte,
      sha256: r.sha256,
      catatan: r.catatan,
      teksOcr: r.teksOcr,
      statusOcr: r.statusOcr,
      pesanOcr: r.pesanOcr,
      diunggahOleh: r.diunggahOleh,
      namaPengunggah: r.namaPengunggahVersi,
      diunggahPada: r.diunggahPada.toISOString(),
    },
  }));
}

export async function cariDokumenUntukPengguna(
  penggunaAktif: PenggunaItem,
  filter: FilterDokumenQuery,
): Promise<{ items: DokumenItem[]; melebihiBatas: boolean }> {
  const kondisi: SQL[] = [];

  const aksesSql = kondisiAksesDokumen(penggunaAktif);
  if (aksesSql) kondisi.push(aksesSql);

  if (
    filter.jenis === "MASUK" ||
    filter.jenis === "KELUAR" ||
    filter.jenis === "ARSIP"
  ) {
    kondisi.push(eq(dokumen.jenis, filter.jenis));
  }

  if (
    filter.kriteriaId &&
    Number.isInteger(filter.kriteriaId) &&
    filter.kriteriaId > 0
  ) {
    kondisi.push(eq(dokumen.kriteriaId, filter.kriteriaId));
  }

  if (
    filter.lokasiId &&
    Number.isInteger(filter.lokasiId) &&
    filter.lokasiId > 0
  ) {
    kondisi.push(eq(dokumen.lokasiId, filter.lokasiId));
  }

  const hariIni = tanggalHariIniIso();
  const h30 = tambahHariIso(hariIni, 30);
  const h90 = tambahHariIso(hariIni, 90);

  if (filter.statusBerlaku === "PERMANEN") {
    kondisi.push(isNull(dokumen.berlakuSampai));
  } else if (filter.statusBerlaku === "KEDALUWARSA") {
    kondisi.push(lt(dokumen.berlakuSampai, hariIni));
  } else if (filter.statusBerlaku === "SEGERA_HABIS") {
    kondisi.push(
      gte(dokumen.berlakuSampai, hariIni),
      lte(dokumen.berlakuSampai, h30),
    );
  } else if (filter.statusBerlaku === "PERHATIAN") {
    kondisi.push(
      gt(dokumen.berlakuSampai, h30),
      lte(dokumen.berlakuSampai, h90),
    );
  } else if (filter.statusBerlaku === "PERLU_PERHATIAN") {
    kondisi.push(lte(dokumen.berlakuSampai, h90));
  } else if (filter.statusBerlaku === "AKTIF") {
    kondisi.push(gt(dokumen.berlakuSampai, h90));
  }

  const nomor = filter.nomorSurat?.trim();
  if (nomor) {
    kondisi.push(like(dokumen.nomorSurat, `%${nomor}%`));
  }

  const pengirim = filter.pengirim?.trim();
  if (pengirim) {
    kondisi.push(like(dokumen.pengirim, `%${pengirim}%`));
  }

  if (filter.tanggalDari) {
    kondisi.push(gte(dokumen.tanggalSurat, filter.tanggalDari));
  }

  if (filter.tanggalSampai) {
    kondisi.push(lte(dokumen.tanggalSurat, filter.tanggalSampai));
  }

  const kataKunci = filter.kataKunci?.trim();
  if (kataKunci && kataKunci.length >= 3) {
    kondisi.push(
      sql`MATCH(${dokumenVersi.teksOcr}) AGAINST (${kataKunci} IN NATURAL LANGUAGE MODE)`,
    );
  }

  const filterMendesak =
    filter.statusBerlaku === "KEDALUWARSA" ||
    filter.statusBerlaku === "SEGERA_HABIS" ||
    filter.statusBerlaku === "PERHATIAN" ||
    filter.statusBerlaku === "PERLU_PERHATIAN";

  const urutkan = filterMendesak
    ? [asc(dokumen.berlakuSampai), asc(dokumen.id)]
    : [desc(dokumen.tanggalSurat), desc(dokumen.id)];

  const rows = await kueriDaftarDokumen(kondisi, urutkan, 101);
  return {
    items: rows.slice(0, 100),
    melebihiBatas: rows.length > 100,
  };
}

export async function ambilDetailDokumenUntukPengguna(
  penggunaAktif: PenggunaItem,
  dokumenId: number,
): Promise<{
  dokumen: DokumenItem;
  daftarVersi: DokumenVersiItem[];
  daftarLog: LogAktivitasItem[];
} | null> {
  if (!Number.isInteger(dokumenId) || dokumenId <= 0) return null;

  const pengunggah = alias(pengguna, "pengunggah");
  const penerima = alias(pengguna, "penerima");

  const dokRows = await db
    .select({
      id: dokumen.id,
      jenis: dokumen.jenis,
      kriteriaId: dokumen.kriteriaId,
      kriteriaKode: kriteria.kode,
      kriteriaNama: kriteria.nama,
      nomorSurat: dokumen.nomorSurat,
      tanggalSurat: dokumen.tanggalSurat,
      berlakuSampai: dokumen.berlakuSampai,
      pengirim: dokumen.pengirim,
      perihal: dokumen.perihal,
      unitId: dokumen.unitId,
      unitKode: unit.kode,
      unitNama: unit.nama,
      lokasiId: dokumen.lokasiId,
      lokasiKode: lokasiArsip.kode,
      lokasiNama: lokasiArsip.nama,
      lokasiRuangan: lokasiArsip.ruangan,
      kodeMap: dokumen.kodeMap,
      pengunggahId: dokumen.pengunggahId,
      namaPengunggah: pengunggah.namaLengkap,
      penerimaId: dokumen.penerimaId,
      namaPenerima: penerima.namaLengkap,
      dibuatPada: dokumen.dibuatPada,
      diubahPada: dokumen.diubahPada,
    })
    .from(dokumen)
    .innerJoin(kriteria, eq(dokumen.kriteriaId, kriteria.id))
    .innerJoin(unit, eq(dokumen.unitId, unit.id))
    .leftJoin(lokasiArsip, eq(dokumen.lokasiId, lokasiArsip.id))
    .innerJoin(pengunggah, eq(dokumen.pengunggahId, pengunggah.id))
    .leftJoin(penerima, eq(dokumen.penerimaId, penerima.id))
    .where(eq(dokumen.id, dokumenId))
    .limit(1);

  const dok = dokRows[0];
  if (!dok || !bolehLihatDokumen(penggunaAktif, dok)) {
    return null;
  }

  const versiRows = await db
    .select({
      id: dokumenVersi.id,
      dokumenId: dokumenVersi.dokumenId,
      versiKe: dokumenVersi.versiKe,
      namaFileAsli: dokumenVersi.namaFileAsli,
      tipeMime: dokumenVersi.tipeMime,
      ukuranByte: dokumenVersi.ukuranByte,
      sha256: dokumenVersi.sha256,
      catatan: dokumenVersi.catatan,
      teksOcr: dokumenVersi.teksOcr,
      statusOcr: dokumenVersi.statusOcr,
      pesanOcr: dokumenVersi.pesanOcr,
      diunggahOleh: dokumenVersi.diunggahOleh,
      namaPengunggah: pengguna.namaLengkap,
      diunggahPada: dokumenVersi.diunggahPada,
    })
    .from(dokumenVersi)
    .innerJoin(pengguna, eq(dokumenVersi.diunggahOleh, pengguna.id))
    .where(eq(dokumenVersi.dokumenId, dok.id))
    .orderBy(desc(dokumenVersi.versiKe));

  if (versiRows.length === 0) return null;

  const daftarVersi: DokumenVersiItem[] = versiRows.map((v) => ({
    id: v.id,
    dokumenId: v.dokumenId,
    versiKe: v.versiKe,
    namaFileAsli: v.namaFileAsli,
    tipeMime: v.tipeMime,
    ukuranByte: v.ukuranByte,
    sha256: v.sha256,
    catatan: v.catatan,
    teksOcr: v.teksOcr,
    statusOcr: v.statusOcr,
    pesanOcr: v.pesanOcr,
    diunggahOleh: v.diunggahOleh,
    namaPengunggah: v.namaPengunggah,
    diunggahPada: v.diunggahPada.toISOString(),
  }));

  const logRows = await db
    .select({
      id: logAktivitas.id,
      penggunaId: logAktivitas.penggunaId,
      namaPengguna: pengguna.namaLengkap,
      dokumenId: logAktivitas.dokumenId,
      aksi: logAktivitas.aksi,
      ipAddress: logAktivitas.ipAddress,
      dibuatPada: logAktivitas.dibuatPada,
    })
    .from(logAktivitas)
    .innerJoin(pengguna, eq(logAktivitas.penggunaId, pengguna.id))
    .where(eq(logAktivitas.dokumenId, dok.id))
    .orderBy(desc(logAktivitas.dibuatPada), desc(logAktivitas.id))
    .limit(100);

  const daftarLog: LogAktivitasItem[] = logRows.map((l) => ({
    id: l.id,
    penggunaId: l.penggunaId,
    namaPengguna: l.namaPengguna,
    dokumenId: l.dokumenId,
    nomorSurat: dok.nomorSurat,
    aksi: l.aksi,
    ipAddress: l.ipAddress,
    dibuatPada: l.dibuatPada.toISOString(),
  }));

  return {
    dokumen: {
      id: dok.id,
      jenis: dok.jenis,
      kriteriaId: dok.kriteriaId,
      kriteriaKode: dok.kriteriaKode,
      kriteriaNama: dok.kriteriaNama,
      nomorSurat: dok.nomorSurat,
      tanggalSurat: dok.tanggalSurat,
      berlakuSampai: dok.berlakuSampai ?? null,
      pengirim: dok.pengirim,
      perihal: dok.perihal,
      unitId: dok.unitId,
      unitKode: dok.unitKode,
      unitNama: dok.unitNama,
      lokasiId: dok.lokasiId,
      lokasiKode: dok.lokasiKode ?? null,
      lokasiNama: dok.lokasiNama ?? null,
      lokasiRuangan: dok.lokasiRuangan ?? null,
      kodeMap: dok.kodeMap ?? null,
      pengunggahId: dok.pengunggahId,
      namaPengunggah: dok.namaPengunggah,
      penerimaId: dok.penerimaId,
      namaPenerima: dok.namaPenerima ?? null,
      dibuatPada: dok.dibuatPada.toISOString(),
      diubahPada: dok.diubahPada.toISOString(),
      versiAktif: daftarVersi[0],
    },
    daftarVersi,
    daftarLog,
  };
}

/** Mengisi kolom dibaca_pada otomatis saat penerima membuka dokumen sesuai Bab 2 dan Bab 6 bagian H. */
export async function tandaiNotifikasiDibaca(
  penggunaId: number,
  dokumenId: number,
): Promise<boolean> {
  const [res] = await db
    .update(notifikasi)
    .set({ dibacaPada: new Date() })
    .where(
      and(
        eq(notifikasi.penerimaId, penggunaId),
        eq(notifikasi.dokumenId, dokumenId),
        isNull(notifikasi.dibacaPada),
      ),
    );
  return res.affectedRows > 0;
}

export async function hitungNotifikasiBelumDibaca(
  penggunaId: number,
): Promise<number> {
  const rows = await db
    .select({ total: count() })
    .from(notifikasi)
    .where(
      and(
        eq(notifikasi.penerimaId, penggunaId),
        isNull(notifikasi.dibacaPada),
      ),
    );
  return Number(rows[0]?.total ?? 0);
}

export async function ambilNotifikasiUntukPengguna(
  penggunaId: number,
): Promise<NotifikasiItem[]> {
  const rows = await db
    .select({
      id: notifikasi.id,
      penerimaId: notifikasi.penerimaId,
      dokumenId: notifikasi.dokumenId,
      nomorSurat: dokumen.nomorSurat,
      pesan: notifikasi.pesan,
      dibuatPada: notifikasi.dibuatPada,
      dibacaPada: notifikasi.dibacaPada,
    })
    .from(notifikasi)
    .innerJoin(dokumen, eq(notifikasi.dokumenId, dokumen.id))
    .where(eq(notifikasi.penerimaId, penggunaId))
    .orderBy(desc(notifikasi.dibuatPada), desc(notifikasi.id))
    .limit(100);

  return rows.map((r) => ({
    id: r.id,
    penerimaId: r.penerimaId,
    dokumenId: r.dokumenId,
    nomorSurat: r.nomorSurat,
    pesan: r.pesan,
    dibuatPada: r.dibuatPada.toISOString(),
    dibacaPada: r.dibacaPada ? r.dibacaPada.toISOString() : null,
  }));
}

export async function ambilDaftarUnit(): Promise<UnitItem[]> {
  return db
    .select({ id: unit.id, kode: unit.kode, nama: unit.nama })
    .from(unit)
    .orderBy(unit.id);
}

export async function ambilDaftarUnitDenganStatistik(): Promise<UnitStatItem[]> {
  const [unitRows, penggunaCounts, dokumenCounts] = await Promise.all([
    ambilDaftarUnit(),
    db
      .select({ unitId: pengguna.unitId, total: count() })
      .from(pengguna)
      .groupBy(pengguna.unitId),
    db
      .select({ unitId: dokumen.unitId, total: count() })
      .from(dokumen)
      .groupBy(dokumen.unitId),
  ]);

  const mapPengguna = new Map<number, number>();
  for (const row of penggunaCounts) {
    if (row.unitId !== null) {
      mapPengguna.set(row.unitId, Number(row.total));
    }
  }

  const mapDokumen = new Map<number, number>();
  for (const row of dokumenCounts) {
    mapDokumen.set(row.unitId, Number(row.total));
  }

  return unitRows.map((u) => ({
    ...u,
    jumlahPengguna: mapPengguna.get(u.id) ?? 0,
    jumlahDokumen: mapDokumen.get(u.id) ?? 0,
  }));
}

export async function ambilDaftarKriteria(): Promise<KriteriaItem[]> {
  return db
    .select({
      id: kriteria.id,
      kode: kriteria.kode,
      nama: kriteria.nama,
      deskripsi: kriteria.deskripsi,
    })
    .from(kriteria)
    .orderBy(kriteria.id);
}

export async function ambilDaftarKriteriaDenganStatistik(): Promise<
  KriteriaStatItem[]
> {
  const [kriteriaRows, dokumenCounts] = await Promise.all([
    ambilDaftarKriteria(),
    db
      .select({ kriteriaId: dokumen.kriteriaId, total: count() })
      .from(dokumen)
      .groupBy(dokumen.kriteriaId),
  ]);

  const mapDokumen = new Map<number, number>();
  for (const row of dokumenCounts) {
    mapDokumen.set(row.kriteriaId, Number(row.total));
  }

  return kriteriaRows.map((k) => ({
    ...k,
    jumlahDokumen: mapDokumen.get(k.id) ?? 0,
  }));
}

export async function ambilDaftarLokasiArsip(): Promise<LokasiArsipItem[]> {
  return db
    .select({
      id: lokasiArsip.id,
      kode: lokasiArsip.kode,
      nama: lokasiArsip.nama,
      ruangan: lokasiArsip.ruangan,
      keterangan: lokasiArsip.keterangan,
    })
    .from(lokasiArsip)
    .orderBy(lokasiArsip.id);
}

export async function ambilDaftarLokasiDenganStatistik(): Promise<
  LokasiArsipStatItem[]
> {
  const [lokasiRows, dokumenCounts] = await Promise.all([
    ambilDaftarLokasiArsip(),
    db
      .select({ lokasiId: dokumen.lokasiId, total: count() })
      .from(dokumen)
      .groupBy(dokumen.lokasiId),
  ]);

  const mapDokumen = new Map<number, number>();
  for (const row of dokumenCounts) {
    if (row.lokasiId !== null) {
      mapDokumen.set(row.lokasiId, Number(row.total));
    }
  }

  return lokasiRows.map((l) => ({
    ...l,
    jumlahDokumen: mapDokumen.get(l.id) ?? 0,
  }));
}

export async function ambilDaftarPengguna(): Promise<PenggunaItem[]> {
  const rows = await db
    .select({
      id: pengguna.id,
      email: pengguna.email,
      namaLengkap: pengguna.namaLengkap,
      fotoProfil: pengguna.fotoProfil,
      peran: pengguna.peran,
      unitId: pengguna.unitId,
      unitKode: unit.kode,
      unitNama: unit.nama,
      gagalLogin: pengguna.gagalLogin,
      terkunciSampai: pengguna.terkunciSampai,
      dibuatPada: pengguna.dibuatPada,
    })
    .from(pengguna)
    .leftJoin(unit, eq(pengguna.unitId, unit.id))
    .orderBy(pengguna.id);

  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    namaLengkap: r.namaLengkap,
    peran: r.peran,
    unitId: r.unitId,
    unitKode: r.unitKode ?? null,
    unitNama: r.unitNama ?? null,
    fotoVersi: buatTagFotoProfil(r.fotoProfil),
    gagalLogin: r.gagalLogin,
    terkunciSampai: r.terkunciSampai ? r.terkunciSampai.toISOString() : null,
    dibuatPada: r.dibuatPada.toISOString(),
  }));
}

export async function ambilLogAktivitasGlobal(): Promise<LogAktivitasItem[]> {
  const rows = await db
    .select({
      id: logAktivitas.id,
      penggunaId: logAktivitas.penggunaId,
      namaPengguna: pengguna.namaLengkap,
      dokumenId: logAktivitas.dokumenId,
      nomorSurat: dokumen.nomorSurat,
      aksi: logAktivitas.aksi,
      ipAddress: logAktivitas.ipAddress,
      dibuatPada: logAktivitas.dibuatPada,
    })
    .from(logAktivitas)
    .innerJoin(pengguna, eq(logAktivitas.penggunaId, pengguna.id))
    .leftJoin(dokumen, eq(logAktivitas.dokumenId, dokumen.id))
    .orderBy(desc(logAktivitas.dibuatPada), desc(logAktivitas.id))
    .limit(100);

  return rows.map((l) => ({
    id: l.id,
    penggunaId: l.penggunaId,
    namaPengguna: l.namaPengguna,
    dokumenId: l.dokumenId,
    nomorSurat: l.nomorSurat ?? null,
    aksi: l.aksi,
    ipAddress: l.ipAddress,
    dibuatPada: l.dibuatPada.toISOString(),
  }));
}
