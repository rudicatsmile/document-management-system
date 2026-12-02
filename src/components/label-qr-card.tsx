import type { DokumenItem } from "@/lib/types";
import { formatTanggal, labelJenisDokumenRingkas } from "@/lib/utils";

export function LabelQrCard({
  dokumen,
  tautanQr,
}: {
  dokumen: DokumenItem;
  tautanQr: string;
}) {
  const lokasiTeks = dokumen.lokasiKode
    ? `${dokumen.lokasiKode} - ${dokumen.lokasiNama}${dokumen.lokasiRuangan ? ` (${dokumen.lokasiRuangan})` : ""}`
    : "Digital saja (belum dicatat lokasi fisik)";

  return (
    <div className="rounded-[10px] border-2 border-[var(--color-text)] bg-white p-4 text-[var(--color-text)]">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div className="shrink-0 rounded-[6px] border border-[var(--color-border)] bg-white p-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/dokumen/${dokumen.id}/qr`}
            alt={`Kode QR dokumen ${dokumen.nomorSurat}`}
            className="h-36 w-36"
          />
        </div>

        <div className="w-full min-w-0 flex-1 space-y-2 text-left">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Arsip Kantor
            </span>
            <span className="text-xs font-medium text-[var(--color-text-muted)]">
              {labelJenisDokumenRingkas(dokumen.jenis)}
            </span>
          </div>

          <p className="font-mono text-sm font-semibold text-[var(--color-primary)] break-all">
            {dokumen.nomorSurat}
          </p>
          <p className="line-clamp-2 text-sm font-medium leading-snug">
            {dokumen.perihal}
          </p>

          <dl className="grid grid-cols-1 gap-1 pt-1 text-xs text-[var(--color-text-muted)]">
            <div>
              <span className="font-medium text-[var(--color-text)]">
                Kriteria:
              </span>{" "}
              {dokumen.kriteriaNama} ({dokumen.unitKode})
            </div>
            <div>
              <span className="font-medium text-[var(--color-text)]">
                Tanggal:
              </span>{" "}
              <span className="tabular-nums">
                {formatTanggal(dokumen.tanggalSurat)}
              </span>
            </div>
            <div>
              <span className="font-medium text-[var(--color-text)]">
                Lokasi Fisik:
              </span>{" "}
              {lokasiTeks}
            </div>
            {dokumen.kodeMap && (
              <div>
                <span className="font-medium text-[var(--color-text)]">
                  Map / Boks:
                </span>{" "}
                {dokumen.kodeMap}
              </div>
            )}
          </dl>

          <p className="truncate border-t border-[var(--color-border)] pt-1.5 font-mono text-[10px] text-[var(--color-text-muted)]">
            {tautanQr}
          </p>
        </div>
      </div>
    </div>
  );
}
