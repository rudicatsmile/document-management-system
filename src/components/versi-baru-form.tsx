"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import { FileUploadField } from "@/components/file-upload-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { validasiRentangBerlaku } from "@/lib/dokumen-validation";
import type { DokumenItem } from "@/lib/types";
import { validasiFileDokumen } from "@/lib/utils";

export function VersiBaruForm({ dokumen }: { dokumen: DokumenItem }) {
  const router = useRouter();
  const [file, setFile] = React.useState<File | null>(null);
  const [catatan, setCatatan] = React.useState("");
  const [berlakuSampai, setBerlakuSampai] = React.useState(
    dokumen.berlakuSampai ?? "",
  );
  const [errorFile, setErrorFile] = React.useState<string | undefined>();
  const [errorBerlaku, setErrorBerlaku] = React.useState<string | undefined>();
  const [errorCatatan, setErrorCatatan] = React.useState<string | undefined>();
  const [errorUmum, setErrorUmum] = React.useState<string | undefined>();
  const [sedangMengunggah, setSedangMengunggah] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errFile = validasiFileDokumen(file);
    const errBerlaku = validasiRentangBerlaku(
      dokumen.tanggalSurat,
      berlakuSampai || null,
    );
    const errCat =
      catatan.trim().length > 255
        ? "Catatan perubahan maksimal 255 karakter."
        : undefined;

    if (errFile || errBerlaku || errCat) {
      setErrorFile(errFile ?? undefined);
      setErrorBerlaku(errBerlaku ?? undefined);
      setErrorCatatan(errCat);
      return;
    }

    setErrorFile(undefined);
    setErrorBerlaku(undefined);
    setErrorCatatan(undefined);
    setErrorUmum(undefined);
    setSedangMengunggah(true);

    const formData = new FormData();
    formData.set("catatan", catatan.trim());
    formData.set("berlakuSampai", berlakuSampai);
    if (file) {
      formData.set("file", file);
    }

    try {
      const res = await fetch(`/api/dokumen/${dokumen.id}/versi`, {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        body: formData,
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      if (!res.ok || !hasil.ok) {
        setSedangMengunggah(false);
        setErrorUmum(hasil.pesan ?? "Dokumen gagal disimpan, coba lagi");
        return;
      }

      router.push(`/dokumen/${dokumen.id}?versiBaru=1`);
    } catch {
      setSedangMengunggah(false);
      setErrorUmum("Dokumen gagal disimpan, coba lagi");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/dokumen/${dokumen.id}`}
          className="inline-flex items-center gap-1.5 rounded-[4px] text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Kembali ke Detail Dokumen</span>
        </Link>
        <h1 className="h1-page mt-3">Unggah Versi Baru</h1>
        <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
          Unggah file baru untuk{" "}
          <span className="font-mono text-sm font-medium text-[var(--color-text)]">
            {dokumen.nomorSurat}
          </span>{" "}
          ({dokumen.perihal}). Versi lama tetap tersimpan di riwayat versi.
        </p>
      </div>

      <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-5 md:p-8">
        <div className="mb-6 rounded-[8px] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-muted)]">
          Versi aktif saat ini:{" "}
          <span className="font-medium text-[var(--color-text)] tabular-nums">
            v{dokumen.versiAktif.versiKe}
          </span>{" "}
          ({dokumen.versiAktif.namaFileAsli}), akan disimpan sebagai{" "}
          <span className="font-medium text-[var(--color-primary)] tabular-nums">
            v{dokumen.versiAktif.versiKe + 1}
          </span>
        </div>

        {errorUmum && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{errorUmum}</span>
          </div>
        )}

        <form onSubmit={tanganiSubmit} noValidate className="space-y-5">
          <FileUploadField
            id="file-versi-baru"
            label="File Dokumen Baru"
            file={file}
            error={errorFile}
            disabled={sedangMengunggah}
            onFileChange={setFile}
            onErrorChange={setErrorFile}
          />

          <div className="space-y-1.5">
            <Label htmlFor="berlaku-versi-baru">
              Perbarui Tanggal Berlaku Sampai (Opsional)
            </Label>
            <Input
              id="berlaku-versi-baru"
              type="date"
              min={dokumen.tanggalSurat}
              value={berlakuSampai}
              onChange={(e) => setBerlakuSampai(e.target.value)}
              disabled={sedangMengunggah}
              aria-invalid={Boolean(errorBerlaku)}
              aria-describedby={
                errorBerlaku ? "berlaku-versi-err" : "berlaku-versi-help"
              }
            />
            <p
              id="berlaku-versi-help"
              className="text-xs text-[var(--color-text-muted)]"
            >
              Ubah tanggal bila versi baru merupakan perpanjangan akreditasi,
              izin, atau kontrak. Kosongkan untuk berlaku tetap.
            </p>
            {errorBerlaku && (
              <p id="berlaku-versi-err" className="text-sm text-[var(--color-error)]">
                {errorBerlaku}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="catatan-perubahan">
                Catatan Perubahan (Opsional)
              </Label>
              <span className="text-xs text-[var(--color-text-muted)] tabular-nums">
                {catatan.length}/255
              </span>
            </div>
            <Textarea
              id="catatan-perubahan"
              maxLength={255}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              disabled={sedangMengunggah}
              placeholder="Contoh: Menambahkan halaman lampiran yang ditandatangani"
              aria-invalid={Boolean(errorCatatan)}
              aria-describedby={errorCatatan ? "catatan-error" : undefined}
            />
            {errorCatatan && (
              <p id="catatan-error" className="text-sm text-[var(--color-error)]">
                {errorCatatan}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={sedangMengunggah}
              asChild
            >
              <Link href={`/dokumen/${dokumen.id}`}>Batal</Link>
            </Button>
            <Button type="submit" disabled={sedangMengunggah}>
              {sedangMengunggah ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Mengunggah...</span>
                </>
              ) : (
                "Unggah Versi"
              )}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
