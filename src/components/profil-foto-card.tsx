"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Loader2,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { validasiFileFotoClient } from "@/lib/profil-validation";
import type { PenggunaItem } from "@/lib/types";
import { formatTanggalWaktu, labelPeran } from "@/lib/utils";

interface FotoPilihan {
  file: File;
  previewUrl: string;
}

export function ProfilFotoCard({ pengguna }: { pengguna: PenggunaItem }) {
  const router = useRouter();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [pilihanFoto, setPilihanFoto] = React.useState<FotoPilihan | null>(
    null,
  );
  const [errorFoto, setErrorFoto] = React.useState<string | null>(null);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);
  const [sedangProses, setSedangProses] = React.useState(false);

  const previewUrl = pilihanFoto?.previewUrl ?? null;
  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function bersihkanPilihan() {
    setPilihanFoto(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function tanganiPilihFile(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorFoto(null);
    setPesanSukses(null);
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPilihanFoto(null);
      return;
    }
    const err = validasiFileFotoClient(file);
    if (err) {
      setErrorFoto(err);
      bersihkanPilihan();
      return;
    }
    setPilihanFoto({ file, previewUrl: URL.createObjectURL(file) });
  }

  async function tanganiSimpanFoto() {
    if (!pilihanFoto) return;
    setErrorFoto(null);
    setPesanSukses(null);
    setSedangProses(true);

    const fd = new FormData();
    fd.set("foto", pilihanFoto.file);

    try {
      const res = await fetch("/api/profil/foto", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        body: fd,
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangProses(false);

      if (!res.ok || !hasil.ok) {
        setErrorFoto(hasil.pesan ?? "Foto profil gagal disimpan.");
        return;
      }

      bersihkanPilihan();
      setPesanSukses("Foto profil berhasil diperbarui.");
      router.refresh();
    } catch {
      setSedangProses(false);
      setErrorFoto("Foto profil gagal disimpan. Periksa koneksi Anda.");
    }
  }

  async function tanganiHapusFoto() {
    setErrorFoto(null);
    setPesanSukses(null);
    setSedangProses(true);

    try {
      const res = await fetch("/api/profil/foto", {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangProses(false);

      if (!res.ok || !hasil.ok) {
        setErrorFoto(hasil.pesan ?? "Foto profil gagal dihapus.");
        return;
      }

      bersihkanPilihan();
      setPesanSukses("Foto profil telah dihapus.");
      router.refresh();
    } catch {
      setSedangProses(false);
      setErrorFoto("Foto profil gagal dihapus. Periksa koneksi Anda.");
    }
  }

  return (
    <section
      aria-labelledby="judul-foto-profil"
      className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-5 md:p-6"
    >
      <h2 id="judul-foto-profil" className="h2-section">
        Foto Profil
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Format JPG, PNG, atau WebP maksimal 2 MB.
      </p>

      <div className="mt-5 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <UserAvatar
          namaLengkap={pengguna.namaLengkap}
          fotoVersi={pengguna.fotoVersi}
          previewUrl={previewUrl}
          size="lg"
        />

        <div className="space-y-2.5">
          <input
            ref={inputRef}
            id="input-foto-profil"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={tanganiPilihFile}
            disabled={sedangProses}
            className="sr-only"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={sedangProses}
              onClick={() => inputRef.current?.click()}
            >
              <Camera className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              <span>{pengguna.fotoVersi ? "Ganti Foto" : "Pilih Foto"}</span>
            </Button>

            {pilihanFoto && (
              <Button
                type="button"
                size="sm"
                disabled={sedangProses}
                onClick={tanganiSimpanFoto}
              >
                {sedangProses ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  "Simpan Foto"
                )}
              </Button>
            )}

            {pengguna.fotoVersi && !pilihanFoto && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={sedangProses}
                onClick={tanganiHapusFoto}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Hapus</span>
              </Button>
            )}
          </div>
          {pilihanFoto && (
            <p className="font-mono text-xs text-[var(--color-text-muted)]">
              Dipilih: {pilihanFoto.file.name}
            </p>
          )}
        </div>
      </div>

      {errorFoto && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{errorFoto}</span>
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

      <dl className="mt-6 space-y-3 border-t border-[var(--color-border)] pt-5 text-sm">
        <div>
          <dt className="text-[var(--color-text-muted)]">Email Akun</dt>
          <dd className="mt-0.5 font-medium">{pengguna.email}</dd>
        </div>
        <div>
          <dt className="text-[var(--color-text-muted)]">Peran</dt>
          <dd className="mt-0.5 font-medium">{labelPeran(pengguna.peran)}</dd>
        </div>
        <div>
          <dt className="text-[var(--color-text-muted)]">Unit Kerja</dt>
          <dd className="mt-0.5 font-medium">
            {pengguna.unitKode
              ? `${pengguna.unitKode} (${pengguna.unitNama})`
              : "Lintas Unit (Admin)"}
          </dd>
        </div>
        <div>
          <dt className="text-[var(--color-text-muted)]">Terdaftar Sejak</dt>
          <dd className="mt-0.5 tabular-nums text-[var(--color-text-muted)]">
            {formatTanggalWaktu(pengguna.dibuatPada)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
