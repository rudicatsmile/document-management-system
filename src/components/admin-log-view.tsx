import Link from "next/link";
import { History } from "lucide-react";
import { AdminLogMobileList } from "@/components/admin-log-mobile";
import { BadgeAksiLog } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LogAktivitasItem } from "@/lib/types";
import { formatTanggalWaktu } from "@/lib/utils";

export function AdminLogView({
  daftarLog,
}: {
  daftarLog: LogAktivitasItem[];
}) {
  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="min-w-0">
        <h1 className="h1-page">Log Aktivitas</h1>
        <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
          Catatan seluruh pembukaan pratinjau, pengunduhan, pengubahan, dan
          pengunggahan dokumen dari yang terbaru.
        </p>
      </div>

      {daftarLog.length === 0 ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
              <History className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h2 className="h3-card mt-4">Belum Ada Log Aktivitas</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Aktivitas unggah, buka, unduh, dan ubah dokumen akan tercatat
              secara otomatis di halaman ini.
            </p>
            <Button asChild variant="outline" className="mt-5 w-full sm:w-auto">
              <Link href="/dokumen">Kembali ke Daftar Dokumen</Link>
            </Button>
          </div>
        </section>
      ) : (
        <>
          <AdminLogMobileList daftarLog={daftarLog} />
          <section
            aria-label="Tabel log aktivitas seluruh dokumen"
            className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block"
          >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Nomor Surat</TableHead>
                <TableHead>Alamat IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {daftarLog.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {formatTanggalWaktu(log.dibuatPada)}
                  </TableCell>
                  <TableCell className="font-medium">
                    {log.namaPengguna}
                  </TableCell>
                  <TableCell>
                    <BadgeAksiLog aksi={log.aksi} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-mono text-xs">
                    {log.dokumenId && log.nomorSurat ? (
                      <Link
                        href={`/dokumen/${log.dokumenId}`}
                        className="rounded-[4px] font-medium text-[var(--color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
                      >
                        {log.nomorSurat}
                      </Link>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[var(--color-text-muted)]">
                    {log.ipAddress ?? "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
        </>
      )}
    </div>
  );
}
