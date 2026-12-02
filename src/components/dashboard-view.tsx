import Link from "next/link";
import { AlertTriangle, FolderSearch, Upload } from "lucide-react";
import { DashboardPeringatanPanel } from "@/components/dashboard-peringatan-panel";
import { DashboardStatistikPanel } from "@/components/dashboard-statistik-panel";
import { BadgeJenisSurat, BadgeStatusOcr } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type { DashboardRingkasan, PenggunaItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

function keteranganCakupan(pengguna: PenggunaItem): string {
  if (pengguna.peran === "ADMIN") {
    return "Menampilkan ringkasan seluruh arsip dari semua unit kerja.";
  }
  if (pengguna.peran === "MANAJER") {
    return `Menampilkan ringkasan arsip unit ${pengguna.unitKode ?? "-"}.`;
  }
  return "Menampilkan ringkasan dokumen yang Anda unggah atau ditujukan kepada Anda.";
}

export function DashboardView({
  penggunaAktif,
  ringkasan,
}: {
  penggunaAktif: PenggunaItem;
  ringkasan: DashboardRingkasan;
}) {
  const totalPerluPerhatian =
    ringkasan.jumlahKedaluwarsa +
    ringkasan.jumlahSegeraHabis +
    ringkasan.jumlahPerhatian;

  const kartuMetrik = [
    {
      judul: "Total Dokumen",
      nilai: ringkasan.totalDokumen,
      href: "/dokumen",
      aksen: false,
    },
    {
      judul: "Surat Masuk",
      nilai: ringkasan.jumlahMasuk,
      href: "/dokumen?jenis=MASUK",
      aksen: false,
    },
    {
      judul: "Surat Keluar",
      nilai: ringkasan.jumlahKeluar,
      href: "/dokumen?jenis=KELUAR",
      aksen: false,
    },
    {
      judul: "Arsip Tetap",
      nilai: ringkasan.jumlahArsip,
      href: "/dokumen?jenis=ARSIP",
      aksen: false,
    },
    {
      judul: "Perlu Perhatian (<= 90 Hari)",
      nilai: totalPerluPerhatian,
      href: "/dokumen?berlaku=PERLU_PERHATIAN",
      aksen: totalPerluPerhatian > 0,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="h1-page">Dashboard Arsip</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            {keteranganCakupan(penggunaAktif)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild>
            <Link href="/dokumen/baru">
              <Upload className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span>Unggah Dokumen</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dokumen">
              <FolderSearch
                className="h-5 w-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Daftar Dokumen</span>
            </Link>
          </Button>
        </div>
      </div>

      {(ringkasan.jumlahOcrGagal > 0 || ringkasan.jumlahOcrMenunggu > 0) && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-page)] px-4 py-3 text-sm text-[var(--color-text-muted)]"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span className="tabular-nums">
            Status ekstraksi OCR dokumen aktif: {ringkasan.jumlahOcrMenunggu}{" "}
            menunggu antrean worker dan {ringkasan.jumlahOcrGagal} gagal diproses.
          </span>
        </div>
      )}

      <section
        aria-label="Ringkasan jumlah dokumen"
        className="grid grid-cols-2 gap-4 lg:grid-cols-5"
      >
        {kartuMetrik.map((k) => (
          <Link
            key={k.judul}
            href={k.href}
            className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4 transition-colors duration-150 hover:bg-[var(--color-primary-50)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {k.judul}
            </p>
            <p
              className={
                k.aksen
                  ? "mt-2 text-2xl font-semibold tabular-nums text-[var(--color-warning)]"
                  : "mt-2 text-2xl font-semibold tabular-nums text-[var(--color-text)]"
              }
            >
              {k.nilai}
            </p>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <DashboardPeringatanPanel
            items={ringkasan.dokumenPeringatanBerlaku}
            jumlahKedaluwarsa={ringkasan.jumlahKedaluwarsa}
            jumlahSegeraHabis={ringkasan.jumlahSegeraHabis}
            jumlahPerhatian={ringkasan.jumlahPerhatian}
          />

          <section
            aria-labelledby="judul-dokumen-terbaru"
            className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-4">
              <h2 id="judul-dokumen-terbaru" className="h3-card">
                Dokumen Terbaru
              </h2>
              <Link
                href="/dokumen"
                className="text-sm font-medium text-[var(--color-primary)] hover:underline"
              >
                Semua dokumen
              </Link>
            </div>
            {ringkasan.dokumenTerbaru.length === 0 ? (
              <p className="px-5 py-6 text-sm text-[var(--color-text-muted)]">
                Belum ada dokumen yang tersimpan.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--color-border)]">
                {ringkasan.dokumenTerbaru.map((dok) => (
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
                          <BadgeJenisSurat jenis={dok.jenis} />
                          <span className="text-xs text-[var(--color-text-muted)]">
                            {dok.kriteriaNama}
                          </span>
                        </div>
                        <p className="truncate text-sm font-medium text-[var(--color-text)]">
                          {dok.perihal}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5 sm:flex-col sm:items-end sm:gap-1">
                        <BadgeStatusOcr status={dok.versiAktif.statusOcr} />
                        <span className="text-xs tabular-nums text-[var(--color-text-muted)]">
                          {formatTanggal(dok.tanggalSurat)}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="lg:col-span-5">
          <DashboardStatistikPanel
            totalDokumen={ringkasan.totalDokumen}
            statistikKriteria={ringkasan.statistikKriteria}
            statistikUnit={ringkasan.statistikUnit}
          />
        </div>
      </div>
    </div>
  );
}
