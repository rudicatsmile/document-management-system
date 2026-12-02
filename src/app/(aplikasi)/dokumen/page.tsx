import type { Metadata } from "next";
import { DokumenListView } from "@/components/dokumen-list-view";
import { wajibLogin } from "@/lib/auth";
import {
  ambilDaftarKriteria,
  ambilDaftarLokasiArsip,
  cariDokumenUntukPengguna,
} from "@/lib/dokumen-query";
import { parseFilterStatusBerlaku } from "@/lib/masa-berlaku";
import type { JenisSurat } from "@/lib/types";

export const metadata: Metadata = {
  title: "Daftar Dokumen",
  description:
    "Cari dan buka surat masuk, surat keluar, dan arsip dokumen kantor.",
};

function parseJenisParam(val: unknown): JenisSurat | "" {
  if (val === "MASUK" || val === "KELUAR" || val === "ARSIP") {
    return val;
  }
  return "";
}

export default async function DokumenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const penggunaAktif = await wajibLogin();
  const params = await searchParams;

  const jenis = parseJenisParam(params.jenis);
  const statusBerlaku = parseFilterStatusBerlaku(params.berlaku);
  const rawKriteria =
    typeof params.kriteria === "string" ? params.kriteria.trim() : "";
  const kriteriaNum = Number(rawKriteria);
  const kriteriaId =
    Number.isInteger(kriteriaNum) && kriteriaNum > 0 ? kriteriaNum : null;

  const rawLokasi =
    typeof params.lokasi === "string" ? params.lokasi.trim() : "";
  const lokasiNum = Number(rawLokasi);
  const lokasiId =
    Number.isInteger(lokasiNum) && lokasiNum > 0 ? lokasiNum : null;

  const filterUi = {
    jenis,
    kriteriaId: kriteriaId ? String(kriteriaId) : "",
    lokasiId: lokasiId ? String(lokasiId) : "",
    statusBerlaku,
    nomorSurat: typeof params.nomor === "string" ? params.nomor : "",
    pengirim: typeof params.pengirim === "string" ? params.pengirim : "",
    tanggalDari: typeof params.dari === "string" ? params.dari : "",
    tanggalSampai: typeof params.sampai === "string" ? params.sampai : "",
    kataKunci: typeof params.kata === "string" ? params.kata : "",
  };

  const [{ items, melebihiBatas }, daftarKriteria, daftarLokasi] =
    await Promise.all([
      cariDokumenUntukPengguna(penggunaAktif, {
        ...filterUi,
        kriteriaId,
        lokasiId,
      }),
      ambilDaftarKriteria(),
      ambilDaftarLokasiArsip(),
    ]);

  return (
    <DokumenListView
      key={JSON.stringify(filterUi)}
      items={items}
      melebihiBatas={melebihiBatas}
      daftarKriteria={daftarKriteria}
      daftarLokasi={daftarLokasi}
      filterAwal={filterUi}
    />
  );
}
