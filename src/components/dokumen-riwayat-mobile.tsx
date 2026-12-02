"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { BadgeAksiLog, BadgeStatusOcr } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DokumenVersiItem, LogAktivitasItem } from "@/lib/types";
import { formatTanggalWaktu, formatUkuranFile } from "@/lib/utils";

const BATAS_LOG_MOBILE = 5;

/** Merender riwayat versi sebagai daftar kartu vertikal pada layar di bawah breakpoint lg. */
export function RiwayatVersiMobileList({
  versiList,
  versiAktifKe,
  onUnduhVersi,
}: {
  versiList: DokumenVersiItem[];
  versiAktifKe: number;
  onUnduhVersi: (versi: DokumenVersiItem) => void;
}) {
  return (
    <ul aria-label="Daftar kartu riwayat versi" className="space-y-3 lg:hidden">
      {versiList.map((v) => (
        <li
          key={v.id}
          className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className="text-sm font-semibold tabular-nums text-[var(--color-text)]">
                v{v.versiKe}
              </span>
              {v.versiKe === versiAktifKe && <Badge variant="brand">Aktif</Badge>}
              <BadgeStatusOcr status={v.statusOcr} />
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onUnduhVersi(v)}
              className="shrink-0"
            >
              <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Unduh</span>
            </Button>
          </div>

          <p className="mt-2.5 break-all font-mono text-xs font-medium text-[var(--color-text)]">
            {v.namaFileAsli}
          </p>

          {v.catatan && (
            <p className="mt-1 break-words text-xs text-[var(--color-text-muted)]">
              {v.catatan}
            </p>
          )}

          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[var(--color-border)] pt-3 text-xs">
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Ukuran</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[var(--color-text)]">
                {formatUkuranFile(v.ukuranByte)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Pengunggah</dt>
              <dd className="mt-0.5 truncate text-[var(--color-text)]">
                {v.namaPengunggah}
              </dd>
            </div>
            <div className="col-span-2 min-w-0">
              <dt className="text-[var(--color-text-muted)]">Tanggal Unggah</dt>
              <dd className="mt-0.5 tabular-nums text-[var(--color-text)]">
                {formatTanggalWaktu(v.diunggahPada)}
              </dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}

/** Merender log aktivitas sebagai kartu ringkas di bawah breakpoint lg dengan pembatasan awal 5 log terbaru. */
export function LogAktivitasMobileList({
  logList,
}: {
  logList: LogAktivitasItem[];
}) {
  const [tampilkanSemuaLog, setTampilkanSemuaLog] = React.useState(false);

  if (logList.length === 0) {
    return (
      <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-4 py-8 text-center text-sm text-[var(--color-text-muted)] lg:hidden">
        Belum ada catatan aktivitas untuk dokumen ini.
      </div>
    );
  }

  const logTampil = tampilkanSemuaLog
    ? logList
    : logList.slice(0, BATAS_LOG_MOBILE);
  const adaSisaLog = logList.length > BATAS_LOG_MOBILE;

  return (
    <div className="space-y-3 lg:hidden">
      <ul aria-label="Daftar kartu log aktivitas" className="space-y-2.5">
        {logTampil.map((log) => (
          <li
            key={log.id}
            className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 break-words text-sm font-medium text-[var(--color-text)]">
                {log.namaPengguna}
              </p>
              <BadgeAksiLog aksi={log.aksi} />
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
              <span className="tabular-nums">
                {formatTanggalWaktu(log.dibuatPada)}
              </span>
              <span className="break-all font-mono">
                IP: {log.ipAddress ?? "-"}
              </span>
            </div>
          </li>
        ))}
      </ul>

      {adaSisaLog && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTampilkanSemuaLog((v) => !v)}
          aria-expanded={tampilkanSemuaLog}
          className="w-full"
        >
          {tampilkanSemuaLog
            ? "Ringkas log aktivitas"
            : `Lihat semua log (${logList.length})`}
        </Button>
      )}
    </div>
  );
}
