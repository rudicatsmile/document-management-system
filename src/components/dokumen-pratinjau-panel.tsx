"use client";

import { Download, ExternalLink, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apakahGambar, apakahPdf } from "@/lib/utils";

/** Menampilkan panel pratinjau PDF atau gambar ber-watermark beserta tombol Buka Penuh yang nyaman di HP. */
export function DokumenPratinjauPanel({
  dokumenId,
  versiId,
  nomorSurat,
  namaFileAsli,
  onUnduh,
}: {
  dokumenId: number;
  versiId: number;
  nomorSurat: string;
  namaFileAsli: string;
  onUnduh: () => void;
}) {
  const ekstensi = namaFileAsli.split(".").pop()?.toLowerCase() ?? "";
  const isPdf = apakahPdf(namaFileAsli);
  const isGambarPratinjau =
    apakahGambar(namaFileAsli) && ekstensi !== "tif" && ekstensi !== "tiff";
  const bisaPratinjauLangsung = isPdf || isGambarPratinjau;
  const sumberPratinjau = `/api/dokumen/${dokumenId}/pratinjau?versiId=${versiId}`;

  return (
    <section
      aria-labelledby="judul-pratinjau"
      className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4 sm:p-5 md:p-6"
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 id="judul-pratinjau" className="h2-section">
            Pratinjau Dokumen
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Pratinjau menampilkan versi aktif dengan watermark nama dan waktu
            pengakses.
          </p>
        </div>
        {bisaPratinjauLangsung && (
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full sm:w-auto sm:shrink-0"
          >
            <a href={sumberPratinjau} target="_blank" rel="noopener noreferrer">
              <ExternalLink
                className="h-4 w-4"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Buka Penuh</span>
            </a>
          </Button>
        )}
      </div>

      {isPdf ? (
        <div className="overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)]">
          <iframe
            src={sumberPratinjau}
            title={`Pratinjau halaman pertama surat ${nomorSurat}`}
            className="h-[360px] w-full bg-white sm:h-[460px] lg:h-[520px]"
          />
        </div>
      ) : isGambarPratinjau ? (
        <div className="flex justify-center overflow-hidden rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] p-2.5 sm:p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={sumberPratinjau}
            alt={`Pratinjau halaman pertama surat ${nomorSurat}`}
            className="h-auto max-h-[420px] w-auto max-w-full rounded-[6px] border border-[var(--color-border)] bg-white object-contain sm:max-h-[560px]"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-10 text-center sm:px-6 sm:py-12">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text-muted)]">
            <FileText className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium text-[var(--color-text)]">
            Pratinjau belum tersedia untuk format ini
          </p>
          <p className="mt-1 break-all font-mono text-xs text-[var(--color-text-muted)]">
            {namaFileAsli}
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={onUnduh}
            className="mt-4 w-full sm:w-auto"
          >
            <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Unduh Dokumen</span>
          </Button>
        </div>
      )}
    </section>
  );
}
