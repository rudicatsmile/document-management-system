"use client";

import * as React from "react";
import Link from "next/link";
import { BadgeAksiLog } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { LogAktivitasItem } from "@/lib/types";
import { formatTanggalWaktu } from "@/lib/utils";

const BATAS_LOG_ADMIN_MOBILE = 20;

/** Merender log aktivitas global sebagai kartu vertikal di bawah breakpoint lg dengan batas awal 20 item. */
export function AdminLogMobileList({
  daftarLog,
}: {
  daftarLog: LogAktivitasItem[];
}) {
  const [tampilkanSemua, setTampilkanSemua] = React.useState(false);

  const logTampil = tampilkanSemua
    ? daftarLog
    : daftarLog.slice(0, BATAS_LOG_ADMIN_MOBILE);
  const adaSisa = daftarLog.length > BATAS_LOG_ADMIN_MOBILE;

  return (
    <div className="space-y-3 lg:hidden">
      <ul
        aria-label="Daftar kartu log aktivitas global"
        className="space-y-2.5"
      >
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

            <div className="mt-2 min-w-0 text-xs">
              <span className="text-[var(--color-text-muted)]">Nomor Surat: </span>
              {log.dokumenId && log.nomorSurat ? (
                <Link
                  href={`/dokumen/${log.dokumenId}`}
                  className="break-all font-mono font-medium text-[var(--color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                >
                  {log.nomorSurat}
                </Link>
              ) : (
                <span className="text-[var(--color-text-muted)]">-</span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[var(--color-border)] pt-2 text-xs text-[var(--color-text-muted)]">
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

      {adaSisa && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setTampilkanSemua((v) => !v)}
          aria-expanded={tampilkanSemua}
          className="w-full"
        >
          {tampilkanSemua
            ? "Ringkas log aktivitas"
            : `Lihat semua log (${daftarLog.length})`}
        </Button>
      )}
    </div>
  );
}
