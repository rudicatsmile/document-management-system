"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2 } from "lucide-react";
import {
  DokumenBaruFields,
  type DokumenFormErrors,
  type DokumenFormValues,
} from "@/components/dokumen-baru-fields";
import { FileUploadField } from "@/components/file-upload-field";
import { Button } from "@/components/ui/button";
import { validasiMetadataDokumenKlien } from "@/lib/dokumen-validation";
import type {
  KriteriaItem,
  LokasiArsipItem,
  PenggunaItem,
  UnitItem,
} from "@/lib/types";
import { batasTanggalSuratMaks, validasiFileDokumen } from "@/lib/utils";

export function DokumenBaruForm({
  penggunaAktif,
  daftarUnit,
  daftarKriteria,
  daftarLokasi,
  daftarPengguna,
}: {
  penggunaAktif: PenggunaItem;
  daftarUnit: UnitItem[];
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  daftarPengguna: PenggunaItem[];
}) {
  const router = useRouter();

  const kunciUnit =
    penggunaAktif.peran !== "ADMIN" && penggunaAktif.unitId !== null;
  const defaultUnitId = kunciUnit
    ? String(penggunaAktif.unitId)
    : String(daftarUnit[0]?.id ?? "");

  const [values, setValues] = React.useState<DokumenFormValues>({
    jenis: "ARSIP",
    kriteriaId: "",
    nomorSurat: "",
    tanggalSurat: "",
    berlakuSampai: "",
    pengirim: "",
    perihal: "",
    unitId: defaultUnitId,
    lokasiId: "",
    kodeMap: "",
    penerimaId: "",
  });
  const [file, setFile] = React.useState<File | null>(null);
  const [errors, setErrors] = React.useState<DokumenFormErrors>({});
  const [sedangMenyimpan, setSedangMenyimpan] = React.useState(false);

  const tanggalMaks = React.useMemo(() => batasTanggalSuratMaks(), []);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors: DokumenFormErrors = validasiMetadataDokumenKlien(values);
    if (!values.unitId) nextErrors.unitId = "Unit kerja wajib dipilih.";

    const fileErr = validasiFileDokumen(file);
    if (fileErr) nextErrors.file = fileErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSedangMenyimpan(true);

    const formData = new FormData();
    formData.set("jenis", values.jenis);
    formData.set("kriteriaId", values.kriteriaId);
    formData.set("nomorSurat", values.nomorSurat.trim());
    formData.set("tanggalSurat", values.tanggalSurat);
    formData.set("berlakuSampai", values.berlakuSampai);
    formData.set("pengirim", values.pengirim.trim());
    formData.set("perihal", values.perihal.trim());
    formData.set("unitId", values.unitId);
    formData.set("lokasiId", values.lokasiId);
    formData.set("kodeMap", values.kodeMap.trim());
    formData.set("penerimaId", values.penerimaId);
    if (file) {
      formData.set("file", file);
    }

    try {
      const res = await fetch("/api/dokumen", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        body: formData,
      });

      const hasil = (await res.json()) as {
        ok?: boolean;
        id?: number;
        pesan?: string;
        fieldErrors?: DokumenFormErrors;
      };

      if (!res.ok || !hasil.ok || !hasil.id) {
        setSedangMenyimpan(false);
        setErrors({
          ...(hasil.fieldErrors ?? {}),
          umum: hasil.pesan ?? "Dokumen gagal disimpan, coba lagi",
        });
        return;
      }

      router.push(`/dokumen/${hasil.id}?baru=1`);
    } catch {
      setSedangMenyimpan(false);
      setErrors({ umum: "Dokumen gagal disimpan, coba lagi" });
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dokumen"
          className="inline-flex items-center gap-1.5 rounded-[4px] text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          <span>Kembali ke Daftar Dokumen</span>
        </Link>
        <h1 className="h1-page mt-3">Unggah Dokumen Baru</h1>
        <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
          Catat data dokumen, pilih jenis dan kriterianya, lalu unggah file
          pertama. Proses ekstraksi teks OCR berjalan di latar belakang.
        </p>
      </div>

      <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-5 md:p-8">
        {errors.umum && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-4 py-3 text-sm text-[var(--color-error)]"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>{errors.umum}</span>
          </div>
        )}

        <form onSubmit={tanganiSubmit} noValidate className="space-y-6">
          <DokumenBaruFields
            values={values}
            errors={errors}
            tanggalMaks={tanggalMaks}
            kunciUnit={kunciUnit}
            disabled={sedangMenyimpan}
            daftarUnit={daftarUnit}
            daftarKriteria={daftarKriteria}
            daftarLokasi={daftarLokasi}
            daftarPengguna={daftarPengguna}
            onChange={(patch) => {
              setValues((prev) => ({ ...prev, ...patch }));
              if (patch.jenis && patch.jenis !== "MASUK") {
                setErrors((prev) =>
                  prev.penerimaId ? { ...prev, penerimaId: undefined } : prev,
                );
              }
            }}
          />

          <FileUploadField
            file={file}
            error={errors.file}
            disabled={sedangMenyimpan}
            onFileChange={setFile}
            onErrorChange={(pesan) =>
              setErrors((prev) => ({ ...prev, file: pesan }))
            }
          />

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={sedangMenyimpan}
              asChild
            >
              <Link href="/dokumen">Batal</Link>
            </Button>
            <Button type="submit" disabled={sedangMenyimpan}>
              {sedangMenyimpan ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Menyimpan...</span>
                </>
              ) : (
                "Simpan Dokumen"
              )}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
