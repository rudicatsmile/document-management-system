"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { gantiKataSandiSchema } from "@/lib/profil-validation";

interface SandiErrors {
  kataSandiLama?: string;
  kataSandiBaru?: string;
  konfirmasiKataSandi?: string;
  umum?: string;
}

function InputKataSandi({
  id,
  label,
  value,
  error,
  disabled,
  autoComplete,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  disabled: boolean;
  autoComplete: string;
  onChange: (val: string) => void;
}) {
  const [tampil, setTampil] = React.useState(false);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={tampil ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="pr-10"
        />
        <button
          type="button"
          aria-label={tampil ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
          onClick={() => setTampil((v) => !v)}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[var(--color-text-muted)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] cursor-pointer"
        >
          {tampil ? (
            <EyeOff className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>
      {error && <p className="text-sm text-[var(--color-error)]">{error}</p>}
    </div>
  );
}

export function ProfilKataSandiForm() {
  const [kataSandiLama, setKataSandiLama] = React.useState("");
  const [kataSandiBaru, setKataSandiBaru] = React.useState("");
  const [konfirmasiKataSandi, setKonfirmasiKataSandi] = React.useState("");
  const [errors, setErrors] = React.useState<SandiErrors>({});
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrors({});
    setPesanSukses(null);

    const parsed = gantiKataSandiSchema.safeParse({
      kataSandiLama,
      kataSandiBaru,
      konfirmasiKataSandi,
    });
    if (!parsed.success) {
      const next: SandiErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "") as keyof SandiErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const res = await fetch("/api/profil/kata-sandi", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const hasil = (await res.json()) as {
        ok?: boolean;
        pesan?: string;
        field?: string;
        sesiLainDihapus?: number;
      };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        const field = hasil.field as keyof SandiErrors | undefined;
        setErrors({
          ...(field ? { [field]: hasil.pesan } : {}),
          umum: hasil.pesan ?? "Gagal mengganti kata sandi.",
        });
        return;
      }

      setKataSandiLama("");
      setKataSandiBaru("");
      setKonfirmasiKataSandi("");
      const tambahan =
        hasil.sesiLainDihapus && hasil.sesiLainDihapus > 0
          ? ` ${hasil.sesiLainDihapus} sesi pada perangkat lain telah dikeluarkan.`
          : "";
      setPesanSukses(`Kata sandi berhasil diperbarui.${tambahan}`);
    } catch {
      setSedangSimpan(false);
      setErrors({ umum: "Gagal mengganti kata sandi. Periksa koneksi Anda." });
    }
  }

  return (
    <section
      aria-labelledby="judul-ganti-sandi"
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-5 md:p-6"
    >
      <h2 id="judul-ganti-sandi" className="h2-section">
        Ganti Kata Sandi
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Gunakan minimal 8 karakter yang memuat kombinasi huruf dan angka. Sesi
        login lain akan otomatis keluar setelah kata sandi diganti.
      </p>

      {errors.umum && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{errors.umum}</span>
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
        <InputKataSandi
          id="sandi-lama"
          label="Kata Sandi Saat Ini"
          value={kataSandiLama}
          error={errors.kataSandiLama}
          disabled={sedangSimpan}
          autoComplete="current-password"
          onChange={setKataSandiLama}
        />
        <InputKataSandi
          id="sandi-baru"
          label="Kata Sandi Baru"
          value={kataSandiBaru}
          error={errors.kataSandiBaru}
          disabled={sedangSimpan}
          autoComplete="new-password"
          onChange={setKataSandiBaru}
        />
        <InputKataSandi
          id="konfirmasi-sandi"
          label="Konfirmasi Kata Sandi Baru"
          value={konfirmasiKataSandi}
          error={errors.konfirmasiKataSandi}
          disabled={sedangSimpan}
          autoComplete="new-password"
          onChange={setKonfirmasiKataSandi}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                <span>Memperbarui...</span>
              </>
            ) : (
              "Perbarui Kata Sandi"
            )}
          </Button>
        </div>
      </form>
    </section>
  );
}
