"use client";

import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[1120px] items-center justify-center px-4 py-12 md:px-8">
      <section className="w-full max-w-md rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-6 text-center md:p-8">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#FECACA] bg-[var(--color-error-bg)] text-[var(--color-error)]">
          <AlertCircle className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <h1 className="h2-section mt-4">Terjadi Gangguan Sistem</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Permintaan Anda tidak dapat diproses saat ini. Muat ulang halaman atau
          kembali ke halaman masuk.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Button type="button" onClick={() => reset()}>
            Muat Ulang Halaman
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">Ke Halaman Masuk</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
