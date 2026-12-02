import { evaluasiStatusBerlaku } from "@/lib/masa-berlaku";
import type { DokumenItem } from "@/lib/types";
import {
  formatTanggal,
  formatTanggalWaktu,
  formatUkuranFile,
  labelJenisDokumen,
} from "@/lib/utils";

/** Menampilkan kartu informasi metadata dokumen dengan tata letak grid aman untuk layar kecil. */
export function DokumenMetadataCard({ dokumen }: { dokumen: DokumenItem }) {
  const infoBerlaku = evaluasiStatusBerlaku(dokumen.berlakuSampai);

  return (
    <section
      aria-labelledby="judul-data-surat"
      className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4 sm:p-5 md:p-6"
    >
      <h2 id="judul-data-surat" className="h2-section mb-5">
        Data Dokumen
      </h2>
      <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Jenis Dokumen
          </dt>
          <dd className="mt-1 text-base font-medium">
            {labelJenisDokumen(dokumen.jenis)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">Kriteria</dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.kriteriaKode} ({dokumen.kriteriaNama})
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Tanggal Dokumen
          </dt>
          <dd className="mt-1 text-base font-medium tabular-nums">
            {formatTanggal(dokumen.tanggalSurat)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Masa Berlaku
          </dt>
          <dd className="mt-1 break-words text-base font-medium tabular-nums">
            {dokumen.berlakuSampai
              ? `${formatTanggal(dokumen.berlakuSampai)} (${infoBerlaku.keterangan})`
              : "Berlaku Tetap"}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Pengirim / Penerbit
          </dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.pengirim}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Unit Kerja
          </dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.unitKode} ({dokumen.unitNama})
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Lokasi Arsip Fisik
          </dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.lokasiKode
              ? `${dokumen.lokasiKode} (${dokumen.lokasiNama}${dokumen.lokasiRuangan ? `, ${dokumen.lokasiRuangan}` : ""})${dokumen.kodeMap ? ` - ${dokumen.kodeMap}` : ""}`
              : dokumen.kodeMap ?? "Digital saja (belum dicatat lokasi fisik)"}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">Pengunggah</dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.namaPengunggah}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">Penerima</dt>
          <dd className="mt-1 break-words text-base font-medium">
            {dokumen.namaPenerima ?? "-"}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Versi Aktif
          </dt>
          <dd className="mt-1 break-words text-sm">
            <span className="font-medium tabular-nums">
              v{dokumen.versiAktif.versiKe}
            </span>{" "}
            <span className="break-all font-mono text-xs text-[var(--color-text-muted)]">
              ({dokumen.versiAktif.namaFileAsli},{" "}
              {formatUkuranFile(dokumen.versiAktif.ukuranByte)})
            </span>
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-sm text-[var(--color-text-muted)]">
            Diperbarui Pada
          </dt>
          <dd className="mt-1 text-sm tabular-nums text-[var(--color-text-muted)]">
            {formatTanggalWaktu(dokumen.diubahPada)}
          </dd>
        </div>
        {dokumen.versiAktif.statusOcr === "GAGAL" &&
          dokumen.versiAktif.pesanOcr && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-sm text-[var(--color-text-muted)]">
                Keterangan OCR
              </dt>
              <dd className="mt-1 break-words text-sm text-[var(--color-error)]">
                {dokumen.versiAktif.pesanOcr}
              </dd>
            </div>
          )}
      </dl>
      <p className="mt-5 border-t border-[var(--color-border)] pt-4 text-sm text-[var(--color-text-muted)]">
        Setiap unduhan dan pratinjau PDF atau gambar diberi watermark dengan
        nama dan waktu pengunduh.
      </p>
    </section>
  );
}
