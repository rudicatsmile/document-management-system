"use client";

import Link from "next/link";
import { Download, Plus } from "lucide-react";
import {
  LogAktivitasMobileList,
  RiwayatVersiMobileList,
} from "@/components/dokumen-riwayat-mobile";
import { BadgeAksiLog, BadgeStatusOcr } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DokumenVersiItem, LogAktivitasItem } from "@/lib/types";
import { formatTanggalWaktu, formatUkuranFile } from "@/lib/utils";

/** Menampilkan riwayat versi dan log aktivitas dengan kartu mobile di < lg dan tabel di >= lg. */
export function DokumenRiwayatDanLog({
  dokumenId,
  versiAktifKe,
  daftarVersi,
  daftarLog,
  bisaUbah,
  onUnduhVersi,
}: {
  dokumenId: number;
  versiAktifKe: number;
  daftarVersi: DokumenVersiItem[];
  daftarLog: LogAktivitasItem[];
  bisaUbah: boolean;
  onUnduhVersi: (versi: DokumenVersiItem) => void;
}) {
  const versiUrutTerbaru = [...daftarVersi].sort((a, b) => b.versiKe - a.versiKe);
  const logTerbaru = daftarLog.slice(0, 100);

  return (
    <div className="min-w-0 space-y-8">
      <section aria-labelledby="judul-riwayat-versi" className="min-w-0 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 id="judul-riwayat-versi" className="h2-section">
              Riwayat Versi
            </h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              Setiap pembaruan file disimpan sebagai versi baru tanpa menghapus
              versi lama.
            </p>
          </div>
          {bisaUbah && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full sm:w-auto sm:shrink-0"
            >
              <Link href={`/dokumen/${dokumenId}/versi/baru`}>
                <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Unggah Versi Baru</span>
              </Link>
            </Button>
          )}
        </div>

        <RiwayatVersiMobileList
          versiList={versiUrutTerbaru}
          versiAktifKe={versiAktifKe}
          onUnduhVersi={onUnduhVersi}
        />

        <div className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Versi</TableHead>
                <TableHead>Nama File</TableHead>
                <TableHead>Ukuran</TableHead>
                <TableHead>Status OCR</TableHead>
                <TableHead>Catatan</TableHead>
                <TableHead>Pengunggah</TableHead>
                <TableHead>Tanggal Unggah</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {versiUrutTerbaru.map((v) => (
                <TableRow key={v.id}>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-medium tabular-nums">v{v.versiKe}</span>
                      {v.versiKe === versiAktifKe && (
                        <Badge variant="brand">Aktif</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate font-mono text-xs">
                    {v.namaFileAsli}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {formatUkuranFile(v.ukuranByte)}
                  </TableCell>
                  <TableCell>
                    <BadgeStatusOcr status={v.statusOcr} />
                  </TableCell>
                  <TableCell className="max-w-[240px] text-[var(--color-text-muted)]">
                    {v.catatan ?? "-"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {v.namaPengunggah}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {formatTanggalWaktu(v.diunggahPada)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onUnduhVersi(v)}
                    >
                      <Download
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>Unduh</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section aria-labelledby="judul-log-dokumen" className="min-w-0 space-y-4">
        <div className="min-w-0">
          <h2 id="judul-log-dokumen" className="h2-section">
            Log Aktivitas
          </h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Catatan pengunggahan, pembukaan pratinjau, pengunduhan, dan
            perubahan dokumen ini.
          </p>
        </div>

        <LogAktivitasMobileList logList={logTerbaru} />

        <div className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Alamat IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logTerbaru.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-8 text-center text-sm text-[var(--color-text-muted)]"
                  >
                    Belum ada catatan aktivitas untuk dokumen ini.
                  </TableCell>
                </TableRow>
              ) : (
                logTerbaru.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                      {formatTanggalWaktu(log.dibuatPada)}
                    </TableCell>
                    <TableCell>{log.namaPengguna}</TableCell>
                    <TableCell>
                      <BadgeAksiLog aksi={log.aksi} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[var(--color-text-muted)]">
                      {log.ipAddress ?? "-"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
