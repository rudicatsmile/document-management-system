"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Pencil,
  QrCode,
  Upload,
} from "lucide-react";
import { DokumenMetadataCard } from "@/components/dokumen-metadata-card";
import { DokumenRiwayatDanLog } from "@/components/dokumen-riwayat-log";
import {
  BadgeJenisSurat,
  BadgeStatusBerlaku,
  BadgeStatusOcr,
} from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import type {
  DokumenItem,
  DokumenVersiItem,
  KriteriaItem,
  LogAktivitasItem,
  LokasiArsipItem,
  PenggunaItem,
} from "@/lib/types";

const DokumenPratinjauPanel = dynamic(
  () =>
    import("@/components/dokumen-pratinjau-panel").then(
      (mod) => mod.DokumenPratinjauPanel,
    ),
  {
    loading: () => (
      <div className="h-[400px] rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-6" />
    ),
  },
);

const UbahSuratDialog = dynamic(
  () =>
    import("@/components/ubah-surat-dialog").then((mod) => mod.UbahSuratDialog),
);

const LabelQrDialog = dynamic(
  () =>
    import("@/components/label-qr-dialog").then((mod) => mod.LabelQrDialog),
);

export function DokumenDetailView({
  dokumen,
  daftarVersi,
  daftarLog,
  bolehUbah,
  daftarPengguna,
  daftarKriteria,
  daftarLokasi,
  tautanQr,
  notifikasiBaruDibaca = false,
}: {
  dokumen: DokumenItem;
  daftarVersi: DokumenVersiItem[];
  daftarLog: LogAktivitasItem[];
  bolehUbah: boolean;
  daftarPengguna: PenggunaItem[];
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  tautanQr: string;
  notifikasiBaruDibaca?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  React.useEffect(() => {
    if (notifikasiBaruDibaca) {
      router.refresh();
    }
  }, [notifikasiBaruDibaca, router]);

  const [dialogUbahTerbuka, setDialogUbahTerbuka] = React.useState(false);
  const [dialogQrTerbuka, setDialogQrTerbuka] = React.useState(false);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(() => {
    if (searchParams.get("baru") === "1") {
      return "Dokumen berhasil disimpan. OCR sedang berjalan di latar belakang.";
    }
    if (searchParams.get("versiBaru") === "1") {
      return "Versi baru dokumen berhasil diunggah. OCR sedang berjalan di latar belakang.";
    }
    return null;
  });

  function unduhVersi(versi: DokumenVersiItem) {
    const tautan = document.createElement("a");
    tautan.href = `/api/dokumen/${dokumen.id}/unduh?versiId=${versi.id}`;
    tautan.download = versi.namaFileAsli;
    tautan.click();
    setTimeout(() => {
      router.refresh();
    }, 600);
  }

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="space-y-4">
        <Link
          href="/dokumen"
          className="inline-flex items-center gap-1.5 rounded-[4px] text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Kembali ke Daftar Dokumen</span>
        </Link>

        {pesanSukses && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-[6px] border border-[#BBF7D0] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{pesanSukses}</span>
          </div>
        )}

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="break-all font-mono text-sm font-medium text-[var(--color-primary)]">
                {dokumen.nomorSurat}
              </span>
              <BadgeJenisSurat jenis={dokumen.jenis} />
              {dokumen.berlakuSampai && (
                <BadgeStatusBerlaku berlakuSampai={dokumen.berlakuSampai} />
              )}
              <span className="text-sm font-medium text-[var(--color-text-muted)]">
                {dokumen.kriteriaNama}
              </span>
              <BadgeStatusOcr status={dokumen.versiAktif.statusOcr} />
            </div>
            <h1 className="h1-page break-words">{dokumen.perihal}</h1>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 lg:shrink-0">
            <Button
              type="button"
              onClick={() => unduhVersi(dokumen.versiAktif)}
              className="w-full sm:w-auto"
            >
              <Download className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span>Unduh Dokumen</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogQrTerbuka(true)}
              className="w-full sm:w-auto"
            >
              <QrCode className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Label QR</span>
            </Button>

            {bolehUbah && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogUbahTerbuka(true)}
                  className="w-full sm:w-auto"
                >
                  <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Ubah Data Dokumen</span>
                </Button>
                <Button asChild variant="outline" className="w-full sm:w-auto">
                  <Link href={`/dokumen/${dokumen.id}/versi/baru`}>
                    <Upload className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    <span>Unggah Versi Baru</span>
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <DokumenMetadataCard dokumen={dokumen} />

      <DokumenPratinjauPanel
        dokumenId={dokumen.id}
        versiId={dokumen.versiAktif.id}
        nomorSurat={dokumen.nomorSurat}
        namaFileAsli={dokumen.versiAktif.namaFileAsli}
        onUnduh={() => unduhVersi(dokumen.versiAktif)}
      />

      <DokumenRiwayatDanLog
        dokumenId={dokumen.id}
        versiAktifKe={dokumen.versiAktif.versiKe}
        daftarVersi={daftarVersi}
        daftarLog={daftarLog}
        bisaUbah={bolehUbah}
        onUnduhVersi={unduhVersi}
      />

      <LabelQrDialog
        dokumen={dokumen}
        tautanQr={tautanQr}
        terbuka={dialogQrTerbuka}
        onOpenChange={setDialogQrTerbuka}
      />

      {bolehUbah && (
        <UbahSuratDialog
          dokumen={dokumen}
          daftarPengguna={daftarPengguna}
          daftarKriteria={daftarKriteria}
          daftarLokasi={daftarLokasi}
          terbuka={dialogUbahTerbuka}
          onOpenChange={setDialogUbahTerbuka}
          onBerhasil={() => setPesanSukses("Data dokumen berhasil diperbarui.")}
        />
      )}
    </div>
  );
}
