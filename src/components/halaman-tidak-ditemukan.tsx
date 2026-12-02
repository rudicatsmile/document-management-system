import Link from "next/link";
import { FileSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HalamanTidakDitemukan({
  judul = "Dokumen tidak ditemukan",
  pesan = "Dokumen tidak ditemukan atau Anda tidak memiliki akses ke dokumen ini.",
}: {
  judul?: string;
  pesan?: string;
}) {
  return (
    <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
      <div className="mx-auto flex max-w-md flex-col items-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
          <FileSearch className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <h1 className="h2-section mt-4">{judul}</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">{pesan}</p>
        <Button asChild className="mt-6">
          <Link href="/dokumen">Kembali ke Daftar Dokumen</Link>
        </Button>
      </div>
    </section>
  );
}
