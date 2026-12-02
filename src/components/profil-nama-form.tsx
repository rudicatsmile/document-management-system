"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { profilNamaSchema } from "@/lib/profil-validation";
import type { PenggunaItem } from "@/lib/types";

export function ProfilNamaForm({ pengguna }: { pengguna: PenggunaItem }) {
  const router = useRouter();
  const [namaLengkap, setNamaLengkap] = React.useState(pengguna.namaLengkap);
  const [errorNama, setErrorNama] = React.useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorNama(null);
    setPesanSukses(null);

    const parsed = profilNamaSchema.safeParse({ namaLengkap });
    if (!parsed.success) {
      setErrorNama(parsed.error.issues[0]?.message ?? "Nama lengkap tidak valid.");
      return;
    }

    setSedangSimpan(true);
    try {
      const res = await fetch("/api/profil", {
        method: "PATCH",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        setErrorNama(hasil.pesan ?? "Gagal memperbarui nama lengkap.");
        return;
      }

      setPesanSukses("Nama lengkap berhasil diperbarui.");
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrorNama("Gagal memperbarui nama lengkap. Periksa koneksi Anda.");
    }
  }

  return (
    <section
      aria-labelledby="judul-data-profil"
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-5 md:p-6"
    >
      <h2 id="judul-data-profil" className="h2-section">
        Informasi Dasar
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Nama lengkap ditampilkan di menu akun, log aktivitas, dan watermark
        dokumen yang Anda unduh.
      </p>

      {errorNama && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{errorNama}</span>
        </div>
      )}

      {pesanSukses && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2 rounded-[6px] border border-[#BBF7D0] bg-[var(--color-success-bg)] px-3 py-2.5 text-sm text-[var(--color-success)]"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{pesanSukses}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} noValidate className="mt-5 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="profil-nama">Nama Lengkap</Label>
          <Input
            id="profil-nama"
            value={namaLengkap}
            maxLength={120}
            onChange={(e) => setNamaLengkap(e.target.value)}
            disabled={sedangSimpan}
            aria-invalid={Boolean(errorNama)}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              "Simpan Nama"
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
