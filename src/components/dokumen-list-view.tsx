"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import {
  DokumenFilterPanel,
  FILTER_KOSONG,
  type FilterPencarian,
} from "@/components/dokumen-filter-panel";
import { DokumenTable } from "@/components/dokumen-table";
import { Button } from "@/components/ui/button";
import type { DokumenItem, KriteriaItem, LokasiArsipItem } from "@/lib/types";

export function DokumenListView({
  items,
  melebihiBatas,
  daftarKriteria,
  daftarLokasi,
  filterAwal,
}: {
  items: DokumenItem[];
  melebihiBatas: boolean;
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  filterAwal: FilterPencarian;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const [draftFilter, setDraftFilter] =
    React.useState<FilterPencarian>(filterAwal);
  const [errorFilter, setErrorFilter] = React.useState<string | null>(null);

  const jumlahFilterAktif = [
    filterAwal.jenis,
    filterAwal.kriteriaId,
    filterAwal.lokasiId,
    filterAwal.statusBerlaku,
    filterAwal.nomorSurat,
    filterAwal.pengirim,
    filterAwal.tanggalDari,
    filterAwal.tanggalSampai,
    filterAwal.kataKunci,
  ].filter(Boolean).length;
  const adaFilterAktif = jumlahFilterAktif > 0;

  function tanganiCari(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorFilter(null);

    if (
      draftFilter.tanggalDari &&
      draftFilter.tanggalSampai &&
      draftFilter.tanggalDari > draftFilter.tanggalSampai
    ) {
      setErrorFilter("Tanggal dari tidak boleh lebih besar dari tanggal sampai.");
      return;
    }

    const kata = draftFilter.kataKunci.trim();
    if (kata.length > 0 && kata.length < 3) {
      setErrorFilter("Kata kunci isi dokumen minimal 3 karakter.");
      return;
    }

    const params = new URLSearchParams();
    if (draftFilter.jenis) {
      params.set("jenis", draftFilter.jenis);
    }
    if (draftFilter.kriteriaId) {
      params.set("kriteria", draftFilter.kriteriaId);
    }
    if (draftFilter.lokasiId) {
      params.set("lokasi", draftFilter.lokasiId);
    }
    if (draftFilter.statusBerlaku) {
      params.set("berlaku", draftFilter.statusBerlaku);
    }
    if (draftFilter.nomorSurat.trim()) {
      params.set("nomor", draftFilter.nomorSurat.trim());
    }
    if (draftFilter.pengirim.trim()) {
      params.set("pengirim", draftFilter.pengirim.trim());
    }
    if (draftFilter.tanggalDari) {
      params.set("dari", draftFilter.tanggalDari);
    }
    if (draftFilter.tanggalSampai) {
      params.set("sampai", draftFilter.tanggalSampai);
    }
    if (kata) {
      params.set("kata", kata);
    }

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/dokumen?${qs}` : "/dokumen");
    });
  }

  function aturUlangPencarian() {
    setErrorFilter(null);
    setDraftFilter(FILTER_KOSONG);
    startTransition(() => {
      router.push("/dokumen");
    });
  }

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="h1-page">Daftar Dokumen</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            Cari surat dan arsip dokumen kantor berdasarkan jenis, kriteria,
            nomor, pengirim, rentang tanggal, atau kata kunci isi dokumen.
          </p>
        </div>
        <Button asChild className="w-full sm:w-auto sm:shrink-0">
          <Link href="/dokumen/baru">
            <Upload className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span>Unggah Dokumen</span>
          </Link>
        </Button>
      </div>

      <DokumenFilterPanel
        draftFilter={draftFilter}
        daftarKriteria={daftarKriteria}
        daftarLokasi={daftarLokasi}
        adaFilterAktif={adaFilterAktif}
        jumlahFilterAktif={jumlahFilterAktif}
        errorFilter={errorFilter}
        sedangMencari={isPending}
        onUbahDraft={setDraftFilter}
        onSubmit={tanganiCari}
        onReset={aturUlangPencarian}
      />

      <DokumenTable
        barisTampil={items}
        adaFilterAktif={adaFilterAktif}
        sedangMencari={isPending}
        melebihiBatas={melebihiBatas}
        onResetFilter={aturUlangPencarian}
      />
    </div>
  );
}
