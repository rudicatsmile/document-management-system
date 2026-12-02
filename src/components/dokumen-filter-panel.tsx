"use client";

import * as React from "react";
import {
  AlertCircle,
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  DokumenFilterFields,
  FILTER_KOSONG,
  type FilterPencarian,
} from "@/components/dokumen-filter-fields";
import { Button } from "@/components/ui/button";
import type { KriteriaItem, LokasiArsipItem } from "@/lib/types";
import { cn } from "@/lib/utils";

export { FILTER_KOSONG, type FilterPencarian };

/** Panel pencarian dokumen yang otomatis terlipat di layar HP dan terbuka penuh di desktop. */
export function DokumenFilterPanel({
  draftFilter,
  daftarKriteria,
  daftarLokasi,
  adaFilterAktif,
  jumlahFilterAktif,
  errorFilter,
  sedangMencari,
  onUbahDraft,
  onSubmit,
  onReset,
}: {
  draftFilter: FilterPencarian;
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  adaFilterAktif: boolean;
  jumlahFilterAktif: number;
  errorFilter: string | null;
  sedangMencari: boolean;
  onUbahDraft: (next: FilterPencarian) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}) {
  const [terbukaMobile, setTerbukaMobile] = React.useState(false);

  const adaIsianDraft = Boolean(
    adaFilterAktif ||
      draftFilter.jenis ||
      draftFilter.kriteriaId ||
      draftFilter.lokasiId ||
      draftFilter.statusBerlaku ||
      draftFilter.nomorSurat ||
      draftFilter.pengirim ||
      draftFilter.tanggalDari ||
      draftFilter.tanggalSampai ||
      draftFilter.kataKunci,
  );

  const tampilFormMobile = Boolean(errorFilter) || terbukaMobile;

  return (
    <section
      aria-label="Pencarian dokumen"
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-3.5 sm:p-5 md:p-6"
    >
      <div className="flex items-center justify-between gap-2 md:hidden">
        <button
          type="button"
          aria-expanded={tampilFormMobile}
          aria-controls="form-filter-dokumen"
          onClick={() => setTerbukaMobile((v) => !v)}
          className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-[6px] px-1 text-left text-sm font-medium text-[var(--color-text)] transition-colors duration-150 hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <span className="flex min-w-0 items-center gap-2">
            <SlidersHorizontal
              className="h-4 w-4 shrink-0 text-[var(--color-primary)]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span className="truncate">Filter Pencarian</span>
            {jumlahFilterAktif > 0 && (
              <span className="shrink-0 text-xs font-medium tabular-nums text-[var(--color-primary)]">
                ({jumlahFilterAktif} aktif)
              </span>
            )}
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 motion-reduce:transition-none",
              tampilFormMobile && "rotate-180",
            )}
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </button>

        {adaIsianDraft && !tampilFormMobile && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="shrink-0"
          >
            Atur Ulang
          </Button>
        )}
      </div>

      <form
        id="form-filter-dokumen"
        onSubmit={onSubmit}
        className={cn(
          "space-y-4",
          tampilFormMobile ? "mt-4 block md:mt-0" : "hidden md:block",
        )}
      >
        <DokumenFilterFields
          draftFilter={draftFilter}
          daftarKriteria={daftarKriteria}
          daftarLokasi={daftarLokasi}
          onUbahDraft={onUbahDraft}
        />

        <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
          <Button
            type="submit"
            disabled={sedangMencari}
            className="w-full sm:w-auto"
          >
            <Search className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            <span>Cari</span>
          </Button>
          {adaIsianDraft && (
            <Button
              type="button"
              variant="outline"
              onClick={onReset}
              className="w-full sm:w-auto"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Atur Ulang</span>
            </Button>
          )}
        </div>

        {errorFilter && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-sm text-[var(--color-error)]"
          >
            <AlertCircle
              className="h-5 w-5 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{errorFilter}</span>
          </div>
        )}
      </form>
    </section>
  );
}
