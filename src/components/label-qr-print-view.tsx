"use client";

import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { LabelQrCard } from "@/components/label-qr-card";
import { Button } from "@/components/ui/button";
import type { DokumenItem } from "@/lib/types";

export function LabelQrPrintView({
  dokumen,
  tautanQr,
}: {
  dokumen: DokumenItem;
  tautanQr: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <Link
            href={`/dokumen/${dokumen.id}`}
            className="inline-flex items-center gap-1.5 rounded-[4px] text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Kembali ke Detail Dokumen</span>
          </Link>
          <h1 className="h1-page mt-3">Cetak Label QR Arsip</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Gunakan tombol Cetak Label untuk mencetak stiker tempel map fisik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button asChild variant="outline">
            <a href={`/api/dokumen/${dokumen.id}/qr?download=1`}>
              <Download className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Unduh QR (.svg)</span>
            </a>
          </Button>
          <Button type="button" onClick={() => window.print()}>
            <Printer className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span>Cetak Label</span>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-lg print:max-w-none">
        <LabelQrCard dokumen={dokumen} tautanQr={tautanQr} />
      </div>
    </div>
  );
}
