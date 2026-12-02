"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  BadgeJenisSurat,
  BadgeStatusBerlaku,
  BadgeStatusOcr,
} from "@/components/status-badge";
import { evaluasiStatusBerlaku } from "@/lib/masa-berlaku";
import type { DokumenItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

/** Menampilkan kode lokasi arsip fisik dan kode map secara ringkas untuk tabel maupun kartu. */
export function InfoLokasiRingkas({
  lokasiKode,
  kodeMap,
}: {
  lokasiKode: string | null;
  kodeMap: string | null;
}) {
  if (!lokasiKode) {
    return (
      <span className="block truncate text-xs text-[var(--color-text-muted)]">
        {kodeMap ?? "-"}
      </span>
    );
  }

  return (
    <div className="min-w-0 truncate">
      <span className="font-mono text-xs font-medium text-[var(--color-text)]">
        {lokasiKode}
      </span>
      {kodeMap && (
        <span className="block truncate text-xs text-[var(--color-text-muted)]">
          {kodeMap}
        </span>
      )}
    </div>
  );
}

/** Menampilkan status masa berlaku beserta tanggal jatuh tempo secara ringkas. */
export function InfoMasaBerlakuRingkas({
  berlakuSampai,
}: {
  berlakuSampai: string | null;
}) {
  const infoBerlaku = evaluasiStatusBerlaku(berlakuSampai);
  const perluSorot =
    infoBerlaku.status === "KEDALUWARSA" ||
    infoBerlaku.status === "SEGERA_HABIS" ||
    infoBerlaku.status === "PERHATIAN";

  if (perluSorot) {
    return (
      <div className="flex flex-wrap items-center gap-1.5 lg:flex-col lg:items-start lg:gap-0.5">
        <BadgeStatusBerlaku berlakuSampai={berlakuSampai} />
        {berlakuSampai && (
          <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
            {formatTanggal(berlakuSampai)}
          </span>
        )}
      </div>
    );
  }

  return (
    <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
      {berlakuSampai ? formatTanggal(berlakuSampai) : "Tetap"}
    </span>
  );
}

/** Merender daftar dokumen sebagai kartu vertikal bebas scroll horizontal untuk layar di bawah breakpoint lg. */
export function DokumenMobileCards({
  barisTampil,
}: {
  barisTampil: DokumenItem[];
}) {
  return (
    <ul aria-label="Daftar kartu dokumen" className="space-y-3 lg:hidden">
      {barisTampil.map((dok) => (
        <li key={dok.id} className="min-w-0">
          <Link
            href={`/dokumen/${dok.id}`}
            className="block min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4 transition-colors duration-150 hover:border-[var(--color-primary-200)] hover:bg-[var(--color-primary-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] active:bg-[var(--color-primary-50)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="break-all font-mono text-xs font-medium text-[var(--color-primary)]">
                    {dok.nomorSurat}
                  </span>
                  <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
                    (v{dok.versiAktif.versiKe})
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <BadgeJenisSurat jenis={dok.jenis} />
                  <BadgeStatusOcr status={dok.versiAktif.statusOcr} />
                </div>
                <p className="line-clamp-2 break-words pt-0.5 text-sm font-semibold text-[var(--color-text)]">
                  {dok.perihal}
                </p>
              </div>
              <ChevronRight
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-text-muted)]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--color-border)] pt-3 text-xs">
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Kriteria</dt>
                <dd className="mt-0.5 truncate font-medium text-[var(--color-text)]">
                  {dok.kriteriaNama}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Tanggal</dt>
                <dd className="mt-0.5 font-medium tabular-nums text-[var(--color-text)]">
                  {formatTanggal(dok.tanggalSurat)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">
                  Pengirim / Penerbit
                </dt>
                <dd className="mt-0.5 truncate text-[var(--color-text)]">
                  {dok.pengirim}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Unit</dt>
                <dd className="mt-0.5 truncate text-[var(--color-text)]">
                  {dok.unitKode}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Lokasi Fisik</dt>
                <dd className="mt-0.5 min-w-0">
                  <InfoLokasiRingkas
                    lokasiKode={dok.lokasiKode}
                    kodeMap={dok.kodeMap}
                  />
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Masa Berlaku</dt>
                <dd className="mt-0.5 min-w-0">
                  <InfoMasaBerlakuRingkas berlakuSampai={dok.berlakuSampai} />
                </dd>
              </div>
            </dl>
          </Link>
        </li>
      ))}
    </ul>
  );
}
