import Link from "next/link";
import { Bell, ClockAlert, Mail } from "lucide-react";
import { BadgeStatusBerlaku } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { evaluasiStatusBerlaku } from "@/lib/masa-berlaku";
import type { DokumenItem, NotifikasiItem } from "@/lib/types";
import { formatTanggal, formatTanggalWaktu } from "@/lib/utils";

export function NotifikasiView({
  daftarNotifikasi,
  daftarPeringatanBerlaku,
}: {
  daftarNotifikasi: NotifikasiItem[];
  daftarPeringatanBerlaku: DokumenItem[];
}) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="h1-page">Notifikasi</h1>
        <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
          Pantau peringatan masa berlaku dokumen serta surat masuk baru yang
          ditujukan kepada Anda. Membuka surat otomatis menandai notifikasi
          surat masuk telah dibuka.
        </p>
      </div>

      {daftarPeringatanBerlaku.length > 0 && (
        <section aria-labelledby="judul-notif-berlaku" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="judul-notif-berlaku" className="h2-section">
              Peringatan Masa Berlaku ({daftarPeringatanBerlaku.length})
            </h2>
            <Link
              href="/dokumen?berlaku=PERLU_PERHATIAN"
              className="text-sm font-medium text-[var(--color-primary)] hover:underline"
            >
              Filter di Daftar Dokumen
            </Link>
          </div>
          <div className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]">
            {daftarPeringatanBerlaku.map((dok) => {
              const info = evaluasiStatusBerlaku(dok.berlakuSampai);
              return (
                <Link
                  key={dok.id}
                  href={`/dokumen/${dok.id}`}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors duration-150 hover:bg-[var(--color-primary-50)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
                      <ClockAlert
                        className="h-5 w-5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[var(--color-text)]">
                        {dok.perihal}
                      </p>
                      <p className="text-xs tabular-nums text-[var(--color-text-muted)]">
                        {dok.nomorSurat} ({dok.kriteriaNama}) - Berlaku hingga{" "}
                        {dok.berlakuSampai
                          ? `${formatTanggal(dok.berlakuSampai)} (${info.keterangan})`
                          : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 pl-12 sm:pl-0">
                    <BadgeStatusBerlaku berlakuSampai={dok.berlakuSampai} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section aria-labelledby="judul-notif-masuk" className="space-y-3">
        <h2 id="judul-notif-masuk" className="h2-section">
          Surat Masuk Baru
        </h2>

        {daftarNotifikasi.length === 0 ? (
          <div className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
                <Bell className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3 className="h3-card mt-4">Belum Ada Notifikasi Surat Masuk</h3>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                Belum ada surat masuk baru yang ditujukan kepada Anda.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/dokumen">Lihat Daftar Dokumen</Link>
              </Button>
            </div>
          </div>
        ) : (
          <div
            aria-label="Daftar notifikasi surat masuk"
            className="divide-y divide-[var(--color-border)] overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]"
          >
            {daftarNotifikasi.map((item) => {
              const belumDibuka = item.dibacaPada === null;
              return (
                <Link
                  key={item.id}
                  href={`/dokumen/${item.dokumenId}`}
                  className="flex flex-col gap-3 px-5 py-4 transition-colors duration-150 hover:bg-[var(--color-primary-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary)] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={
                        belumDibuka
                          ? "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                          : "mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[var(--color-surface)] text-[var(--color-text-muted)]"
                      }
                    >
                      <Mail
                        className="h-5 w-5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </span>
                    <div className="space-y-1">
                      <p
                        className={
                          belumDibuka
                            ? "text-sm font-semibold text-[var(--color-text)]"
                            : "text-sm font-normal text-[var(--color-text)]"
                        }
                      >
                        {item.pesan}
                      </p>
                      <p className="text-xs tabular-nums text-[var(--color-text-muted)]">
                        Diterima: {formatTanggalWaktu(item.dibuatPada)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pl-12 sm:pl-0">
                    {belumDibuka ? (
                      <Badge variant="brand">Belum dibuka</Badge>
                    ) : (
                      <span className="text-xs text-[var(--color-text-muted)]">
                        Sudah dibuka
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
