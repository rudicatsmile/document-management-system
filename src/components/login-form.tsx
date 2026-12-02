"use client";

import * as React from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginErrors {
  email?: string;
  kataSandi?: string;
}

export function LoginForm() {
  const [email, setEmail] = React.useState("");
  const [kataSandi, setKataSandi] = React.useState("");
  const [tampilSandi, setTampilSandi] = React.useState(false);
  const [isPending, setIsPending] = React.useState(false);
  const [terkunci, setTerkunci] = React.useState(false);
  const [pesanError, setPesanError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<LoginErrors>({});

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPesanError(null);
    setFieldErrors({});

    const nextFieldErrors: LoginErrors = {};
    const emailTrim = email.trim();
    if (!emailTrim) {
      nextFieldErrors.email = "Email wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      nextFieldErrors.email = "Format email tidak valid.";
    }

    if (!kataSandi) {
      nextFieldErrors.kataSandi = "Kata sandi wajib diisi.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setIsPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailTrim, kataSandi }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        redirectTo?: string;
        pesan?: string;
        terkunci?: boolean;
        fieldErrors?: LoginErrors;
      };

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        if (data.pesan) setPesanError(data.pesan);
        if (data.terkunci) setTerkunci(true);
        setIsPending(false);
        return;
      }

      window.location.href = data.redirectTo || "/dashboard";
    } catch {
      setPesanError(
        "Tidak dapat menghubungi server. Periksa koneksi Anda lalu coba lagi.",
      );
      setIsPending(false);
    }
  }

  return (
    <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-[1.75rem] font-semibold leading-[1.2] tracking-tight text-[var(--color-text)]">
          Masuk ke Arsip Kantor
        </h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">
          Gunakan email dan kata sandi akun kantor Anda untuk mengakses arsip
          surat.
        </p>
      </div>

      {pesanError && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3.5 py-3 text-sm text-[var(--color-error)]"
        >
          <AlertCircle
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{pesanError}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@arsip.test"
            disabled={isPending || terkunci}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "email-error" : undefined}
          />
          {fieldErrors.email && (
            <p id="email-error" className="text-sm text-[var(--color-error)]">
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kataSandi">Kata Sandi</Label>
          <div className="relative">
            <Input
              id="kataSandi"
              name="kataSandi"
              type={tampilSandi ? "text" : "password"}
              autoComplete="current-password"
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
              placeholder="Masukkan kata sandi"
              disabled={isPending || terkunci}
              className="pr-11"
              aria-invalid={Boolean(fieldErrors.kataSandi)}
              aria-describedby={fieldErrors.kataSandi ? "sandi-error" : undefined}
            />
            <button
              type="button"
              onClick={() => setTampilSandi((v) => !v)}
              disabled={isPending || terkunci}
              aria-label={
                tampilSandi ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-[6px] text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
            >
              {tampilSandi ? (
                <EyeOff className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Eye className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
          {fieldErrors.kataSandi && (
            <p id="sandi-error" className="text-sm text-[var(--color-error)]">
              {fieldErrors.kataSandi}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isPending || terkunci}
          className="mt-2 w-full"
        >
          {isPending ? (
            <>
              <Loader2
                className="h-5 w-5 animate-spin"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Memproses...</span>
            </>
          ) : (
            "Masuk"
          )}
        </Button>
      </form>
    </section>
  );
}
