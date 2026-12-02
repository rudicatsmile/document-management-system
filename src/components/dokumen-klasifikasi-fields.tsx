"use client";

import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { JENIS_DOKUMEN_VALUES } from "@/lib/dokumen-validation";
import type { JenisSurat, KriteriaItem } from "@/lib/types";
import { cn, labelJenisDokumen } from "@/lib/utils";

export function DokumenKlasifikasiFields({
  jenis,
  kriteriaId,
  errorKriteria,
  disabled,
  daftarKriteria,
  onUbahJenis,
  onUbahKriteria,
}: {
  jenis: JenisSurat;
  kriteriaId: string;
  errorKriteria?: string;
  disabled: boolean;
  daftarKriteria: KriteriaItem[];
  onUbahJenis: (jenis: JenisSurat) => void;
  onUbahKriteria: (kriteriaId: string) => void;
}) {
  const kriteriaTerpilih = daftarKriteria.find(
    (k) => String(k.id) === kriteriaId,
  );

  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-[var(--color-text)]">
          Jenis Dokumen
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {JENIS_DOKUMEN_VALUES.map((pilihan) => {
            const aktif = jenis === pilihan;
            return (
              <label
                key={pilihan}
                className={cn(
                  "flex cursor-pointer items-center justify-center rounded-[6px] border px-4 py-2.5 text-center text-sm font-medium transition-colors duration-150",
                  aktif
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                    : "border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text)] hover:bg-[var(--color-surface)]",
                )}
              >
                <input
                  type="radio"
                  name="jenis"
                  value={pilihan}
                  checked={aktif}
                  disabled={disabled}
                  onChange={() => onUbahJenis(pilihan)}
                  className="sr-only"
                />
                {labelJenisDokumen(pilihan)}
              </label>
            );
          })}
        </div>
        <p className="text-xs text-[var(--color-text-muted)]">
          Pilih Arsip / Dokumen Tetap untuk ijazah, SK pegawai, akreditasi, atau
          sertifikat aset yang tidak memerlukan penerima surat masuk.
        </p>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="kriteria-dokumen">Kriteria Dokumen</Label>
        <Select
          id="kriteria-dokumen"
          value={kriteriaId}
          onChange={(e) => onUbahKriteria(e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errorKriteria)}
          aria-describedby={errorKriteria ? "kriteria-error" : "kriteria-help"}
        >
          <option value="">Pilih kriteria dokumen</option>
          {daftarKriteria.map((k) => (
            <option key={k.id} value={k.id}>
              {k.kode} - {k.nama}
            </option>
          ))}
        </Select>
        <p
          id="kriteria-help"
          className="text-xs text-[var(--color-text-muted)]"
        >
          {kriteriaTerpilih?.deskripsi ??
            "Kelompokkan dokumen agar mudah dicari dan difilter di daftar arsip."}
        </p>
        {errorKriteria && (
          <p id="kriteria-error" className="text-sm text-[var(--color-error)]">
            {errorKriteria}
          </p>
        )}
      </div>
    </div>
  );
}
