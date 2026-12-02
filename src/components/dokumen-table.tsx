"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import {
  DokumenMobileCards,
  InfoLokasiRingkas,
  InfoMasaBerlakuRingkas,
} from "@/components/dokumen-mobile-cards";
import { BadgeJenisSurat, BadgeStatusOcr } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DokumenItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

/** Menampilkan daftar dokumen sebagai kartu di layar < lg dan tabel 11 kolom di layar >= lg. */
export function DokumenTable({
  barisTampil,
  adaFilterAktif,
  sedangMencari,
  melebihiBatas,
  onResetFilter,
}: {
  barisTampil: DokumenItem[];
  adaFilterAktif: boolean;
  sedangMencari: boolean;
  melebihiBatas: boolean;
  onResetFilter: () => void;
}) {
  const router = useRouter();

  return (
    <section aria-label="Hasil pencarian dokumen" className="min-w-0 space-y-3">
      {melebihiBatas && (
        <p className="text-sm text-[var(--color-text-muted)]">
          Menampilkan 100 hasil teratas, persempit pencarian.
        </p>
      )}

      {sedangMencari ? (
        <>
          <div aria-busy="true" className="space-y-3 lg:hidden">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-40 w-full rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
              >
                <div className="h-full w-full rounded-[6px] bg-[var(--color-surface)]" />
              </div>
            ))}
          </div>
          <div
            aria-busy="true"
            className="hidden space-y-3 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4 lg:block"
          >
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-12 w-full rounded-[6px] bg-[var(--color-surface)]"
              />
            ))}
          </div>
        </>
      ) : barisTampil.length === 0 ? (
        <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
              <FileText
                className="h-6 w-6"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            {adaFilterAktif ? (
              <>
                <h2 className="h3-card mt-4">Dokumen Tidak Ditemukan</h2>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  Tidak ada dokumen yang cocok dengan pencarian ini.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onResetFilter}
                  className="mt-5 w-full sm:w-auto"
                >
                  Atur Ulang Pencarian
                </Button>
              </>
            ) : (
              <>
                <h2 className="h3-card mt-4">Belum Ada Dokumen</h2>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  Belum ada dokumen yang bisa Anda lihat. Unggah surat pertama
                  Anda lewat tombol Unggah Dokumen.
                </p>
                <Button asChild className="mt-5 w-full sm:w-auto">
                  <Link href="/dokumen/baru">Unggah Dokumen</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      ) : (
        <>
          <DokumenMobileCards barisTampil={barisTampil} />

          <div className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nomor</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Kriteria</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Masa Berlaku</TableHead>
                  <TableHead>Pengirim / Penerbit</TableHead>
                  <TableHead>Perihal</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Lokasi Fisik</TableHead>
                  <TableHead>Status OCR</TableHead>
                  <TableHead>Versi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {barisTampil.map((dok) => (
                  <TableRow
                    key={dok.id}
                    onClick={() => router.push(`/dokumen/${dok.id}`)}
                    className="cursor-pointer hover:bg-[var(--color-primary-50)]"
                  >
                    <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[var(--color-primary)]">
                      <Link
                        href={`/dokumen/${dok.id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-[4px] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                      >
                        {dok.nomorSurat}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <BadgeJenisSurat jenis={dok.jenis} />
                    </TableCell>
                    <TableCell className="max-w-[180px] truncate text-sm text-[var(--color-text)]">
                      {dok.kriteriaNama}
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                      {formatTanggal(dok.tanggalSurat)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <InfoMasaBerlakuRingkas
                        berlakuSampai={dok.berlakuSampai}
                      />
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {dok.pengirim}
                    </TableCell>
                    <TableCell className="max-w-[260px]">
                      <span className="line-clamp-2">{dok.perihal}</span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-[var(--color-text-muted)]">
                      {dok.unitKode}
                    </TableCell>
                    <TableCell className="max-w-[160px]">
                      <InfoLokasiRingkas
                        lokasiKode={dok.lokasiKode}
                        kodeMap={dok.kodeMap}
                      />
                    </TableCell>
                    <TableCell>
                      <BadgeStatusOcr status={dok.versiAktif.statusOcr} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                      v{dok.versiAktif.versiKe}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </section>
  );
}
