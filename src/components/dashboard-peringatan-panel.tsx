import Link from "next/link";
import { CalendarCheck2, ClockAlert } from "lucide-react";
import { BadgeStatusBerlaku } from "@/components/status-badge";
import { evaluasiStatusBerlaku } from "@/lib/masa-berlaku";
import type { DokumenItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

export function DashboardPeringatanPanel({
  items,
  jumlahKedaluwarsa,
  jumlahSegeraHabis,
  jumlahPerhatian,
}: {
  items: DokumenItem[];
  jumlahKedaluwarsa: number;
  jumlahSegeraHabis: number;
  jumlahPerhatian: number;
}) {
  const totalPeringatan =
    jumlahKedaluwarsa + jumlahSegeraHabis + jumlahPerhatian;

  return (
    <section
      aria-labelledby="judul-peringatan-berlaku"
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <ClockAlert
            className="h-5 w-5 text-[var(--color-primary)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div>
            <h2 id="judul-peringatan-berlaku" className="h3-card">
              Pengingat Masa Berlaku Dokumen
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] tabular-nums">
              {jumlahKedaluwarsa} kedaluwarsa, {jumlahSegeraHabis} habis dalam
              30 hari, {jumlahPerhatian} perhatian (31-90 hari).
            </p>
          </div>
        </div>
        {totalPeringatan > 0 && (
          <Link
            href="/dokumen?berlaku=PERLU_PERHATIAN"
            className="text-sm font-medium text-[var(--color-primary)] hover:underline"
          >
            Lihat semua ({totalPeringatan})
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-success)]">
            <CalendarCheck2
              className="h-5 w-5"
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </span>
          <p className="mt-3 text-sm font-medium text-[var(--color-text)]">
            Tidak Ada Dokumen Mendekati Kedaluwarsa
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Seluruh dokumen berbatas waktu aman di luar rentang pengingat 90
            hari.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--color-border)]">
          {items.map((dok) => {
            const info = evaluasiStatusBerlaku(dok.berlakuSampai);
            return (
              <li key={dok.id}>
                <Link
                  href={`/dokumen/${dok.id}`}
                  className="flex flex-col gap-2 px-5 py-3.5 transition-colors duration-150 hover:bg-[var(--color-primary-50)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-medium text-[var(--color-primary)]">
                        {dok.nomorSurat}
                      </span>
                      <span className="text-xs text-[var(--color-text-muted)]">
                        {dok.kriteriaNama} ({dok.unitKode})
                      </span>
                    </div>
                    <p className="truncate text-sm font-medium text-[var(--color-text)]">
                      {dok.perihal}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end sm:gap-1">
                    <BadgeStatusBerlaku berlakuSampai={dok.berlakuSampai} />
                    <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
                      {dok.berlakuSampai
                        ? `${formatTanggal(dok.berlakuSampai)} (${info.keterangan})`
                        : info.keterangan}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
