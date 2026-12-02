import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  lt,
  lte,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import { dokumen, dokumenVersi, kriteria, unit } from "@/db/schema";
import { kondisiAksesDokumen } from "@/lib/akses";
import { kueriDaftarDokumen } from "@/lib/dokumen-query";
import { tambahHariIso, tanggalHariIniIso } from "@/lib/masa-berlaku";
import type {
  DashboardRingkasan,
  DokumenItem,
  PenggunaItem,
  StatistikUnitItem,
} from "@/lib/types";

/** Mengambil daftar dokumen yang kedaluwarsa atau berakhir dalam 90 hari ke depan sesuai hak akses pengguna. */
export async function ambilDokumenPeringatanBerlaku(
  penggunaAktif: PenggunaItem,
  batas = 20,
): Promise<DokumenItem[]> {
  const hariIni = tanggalHariIniIso();
  const h90 = tambahHariIso(hariIni, 90);
  const kondisi: SQL[] = [lte(dokumen.berlakuSampai, h90)];

  const aksesSql = kondisiAksesDokumen(penggunaAktif);
  if (aksesSql) kondisi.push(aksesSql);

  return kueriDaftarDokumen(
    kondisi,
    [asc(dokumen.berlakuSampai), asc(dokumen.id)],
    batas,
  );
}

/** Menghitung ringkasan dashboard arsip dan pengingat masa berlaku sesuai peran pengguna. */
export async function ambilRingkasanDashboard(
  penggunaAktif: PenggunaItem,
): Promise<DashboardRingkasan> {
  const aksesSql = kondisiAksesDokumen(penggunaAktif);
  const whereAkses = aksesSql ? aksesSql : undefined;

  const hariIni = tanggalHariIniIso();
  const h30 = tambahHariIso(hariIni, 30);
  const h90 = tambahHariIso(hariIni, 90);

  const filterAndAkses = (...conds: SQL[]): SQL | undefined => {
    const semua = aksesSql ? [aksesSql, ...conds] : conds;
    return semua.length > 0 ? and(...semua) : undefined;
  };

  const kondisiOcrAktif = [
    sql`${dokumenVersi.versiKe} = (SELECT MAX(dv2.versi_ke) FROM dokumen_versi dv2 WHERE dv2.dokumen_id = ${dokumen.id})`,
  ];

  const [
    jenisCounts,
    kedaluwarsaRows,
    segeraHabisRows,
    perhatianRows,
    ocrMenungguRows,
    ocrGagalRows,
    dokumenPeringatanBerlaku,
    statistikKriteriaRows,
    statistikUnitRows,
    dokumenTerbaru,
  ] = await Promise.all([
    db
      .select({ jenis: dokumen.jenis, total: count() })
      .from(dokumen)
      .where(whereAkses)
      .groupBy(dokumen.jenis),
    db
      .select({ total: count() })
      .from(dokumen)
      .where(filterAndAkses(lt(dokumen.berlakuSampai, hariIni))),
    db
      .select({ total: count() })
      .from(dokumen)
      .where(
        filterAndAkses(
          gte(dokumen.berlakuSampai, hariIni),
          lte(dokumen.berlakuSampai, h30),
        ),
      ),
    db
      .select({ total: count() })
      .from(dokumen)
      .where(
        filterAndAkses(
          gt(dokumen.berlakuSampai, h30),
          lte(dokumen.berlakuSampai, h90),
        ),
      ),
    db
      .select({ total: count() })
      .from(dokumen)
      .innerJoin(dokumenVersi, eq(dokumen.id, dokumenVersi.dokumenId))
      .where(
        filterAndAkses(
          ...kondisiOcrAktif,
          inArray(dokumenVersi.statusOcr, ["MENUNGGU", "PROSES"]),
        ),
      ),
    db
      .select({ total: count() })
      .from(dokumen)
      .innerJoin(dokumenVersi, eq(dokumen.id, dokumenVersi.dokumenId))
      .where(
        filterAndAkses(...kondisiOcrAktif, eq(dokumenVersi.statusOcr, "GAGAL")),
      ),
    ambilDokumenPeringatanBerlaku(penggunaAktif, 8),
    db
      .select({
        kriteriaId: kriteria.id,
        kriteriaKode: kriteria.kode,
        kriteriaNama: kriteria.nama,
        total: count(),
      })
      .from(dokumen)
      .innerJoin(kriteria, eq(dokumen.kriteriaId, kriteria.id))
      .where(whereAkses)
      .groupBy(kriteria.id, kriteria.kode, kriteria.nama)
      .orderBy(desc(count()), asc(kriteria.id)),
    penggunaAktif.peran === "ADMIN"
      ? db
          .select({
            unitId: unit.id,
            unitKode: unit.kode,
            unitNama: unit.nama,
            total: count(),
          })
          .from(dokumen)
          .innerJoin(unit, eq(dokumen.unitId, unit.id))
          .groupBy(unit.id, unit.kode, unit.nama)
          .orderBy(desc(count()), asc(unit.id))
      : Promise.resolve([]),
    kueriDaftarDokumen(
      aksesSql ? [aksesSql] : [],
      [desc(dokumen.dibuatPada), desc(dokumen.id)],
      5,
    ),
  ]);

  let jumlahMasuk = 0;
  let jumlahKeluar = 0;
  let jumlahArsip = 0;
  for (const row of jenisCounts) {
    const n = Number(row.total);
    if (row.jenis === "MASUK") jumlahMasuk = n;
    else if (row.jenis === "KELUAR") jumlahKeluar = n;
    else if (row.jenis === "ARSIP") jumlahArsip = n;
  }

  const statistikUnit: StatistikUnitItem[] = statistikUnitRows.map((r) => ({
    unitId: r.unitId,
    unitKode: r.unitKode,
    unitNama: r.unitNama,
    jumlahDokumen: Number(r.total),
  }));

  return {
    totalDokumen: jumlahMasuk + jumlahKeluar + jumlahArsip,
    jumlahMasuk,
    jumlahKeluar,
    jumlahArsip,
    jumlahKedaluwarsa: Number(kedaluwarsaRows[0]?.total ?? 0),
    jumlahSegeraHabis: Number(segeraHabisRows[0]?.total ?? 0),
    jumlahPerhatian: Number(perhatianRows[0]?.total ?? 0),
    jumlahOcrMenunggu: Number(ocrMenungguRows[0]?.total ?? 0),
    jumlahOcrGagal: Number(ocrGagalRows[0]?.total ?? 0),
    dokumenPeringatanBerlaku,
    statistikKriteria: statistikKriteriaRows.map((r) => ({
      kriteriaId: r.kriteriaId,
      kriteriaKode: r.kriteriaKode,
      kriteriaNama: r.kriteriaNama,
      jumlahDokumen: Number(r.total),
    })),
    statistikUnit,
    dokumenTerbaru,
  };
}
