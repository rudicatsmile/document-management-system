"use client";

import { DokumenKlasifikasiFields } from "@/components/dokumen-klasifikasi-fields";
import { DokumenLokasiFields } from "@/components/dokumen-lokasi-fields";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type {
  JenisSurat,
  KriteriaItem,
  LokasiArsipItem,
  PenggunaItem,
  UnitItem,
} from "@/lib/types";

export interface DokumenFormValues {
  jenis: JenisSurat;
  kriteriaId: string;
  nomorSurat: string;
  tanggalSurat: string;
  berlakuSampai: string;
  pengirim: string;
  perihal: string;
  unitId: string;
  lokasiId: string;
  kodeMap: string;
  penerimaId: string;
}

export interface DokumenFormErrors {
  kriteriaId?: string;
  nomorSurat?: string;
  tanggalSurat?: string;
  berlakuSampai?: string;
  pengirim?: string;
  perihal?: string;
  unitId?: string;
  lokasiId?: string;
  kodeMap?: string;
  penerimaId?: string;
  file?: string;
  umum?: string;
}

export function DokumenBaruFields({
  values,
  errors,
  tanggalMaks,
  kunciUnit,
  disabled,
  daftarUnit,
  daftarKriteria,
  daftarLokasi,
  daftarPengguna,
  onChange,
}: {
  values: DokumenFormValues;
  errors: DokumenFormErrors;
  tanggalMaks: string;
  kunciUnit: boolean;
  disabled: boolean;
  daftarUnit: UnitItem[];
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  daftarPengguna: PenggunaItem[];
  onChange: (patch: Partial<DokumenFormValues>) => void;
}) {
  const adalahArsip = values.jenis === "ARSIP";

  return (
    <>
      <DokumenKlasifikasiFields
        jenis={values.jenis}
        kriteriaId={values.kriteriaId}
        errorKriteria={errors.kriteriaId}
        disabled={disabled}
        daftarKriteria={daftarKriteria}
        onUbahJenis={(jenis) => onChange({ jenis })}
        onUbahKriteria={(kriteriaId) => onChange({ kriteriaId })}
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="nomor-surat">
            {adalahArsip ? "Nomor Dokumen / Arsip" : "Nomor Surat"}
          </Label>
          <Input
            id="nomor-surat"
            value={values.nomorSurat}
            onChange={(e) => onChange({ nomorSurat: e.target.value })}
            placeholder={
              adalahArsip
                ? "Contoh: SK.820/015/2025 atau No. Seri Ijazah"
                : "Contoh: UM.01.02/245/V/2025"
            }
            disabled={disabled}
            aria-invalid={Boolean(errors.nomorSurat)}
            aria-describedby={errors.nomorSurat ? "nomor-error" : undefined}
          />
          {errors.nomorSurat && (
            <p id="nomor-error" className="text-sm text-[var(--color-error)]">
              {errors.nomorSurat}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tanggal-surat">
            {adalahArsip ? "Tanggal Dokumen / Terbit" : "Tanggal Surat"}
          </Label>
          <Input
            id="tanggal-surat"
            type="date"
            max={tanggalMaks}
            value={values.tanggalSurat}
            onChange={(e) => onChange({ tanggalSurat: e.target.value })}
            disabled={disabled}
            aria-invalid={Boolean(errors.tanggalSurat)}
            aria-describedby={errors.tanggalSurat ? "tanggal-error" : undefined}
          />
          {errors.tanggalSurat && (
            <p id="tanggal-error" className="text-sm text-[var(--color-error)]">
              {errors.tanggalSurat}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="berlaku-sampai">Berlaku Sampai (Opsional)</Label>
          <Input
            id="berlaku-sampai"
            type="date"
            min={values.tanggalSurat || undefined}
            value={values.berlakuSampai}
            onChange={(e) => onChange({ berlakuSampai: e.target.value })}
            disabled={disabled}
            aria-invalid={Boolean(errors.berlakuSampai)}
            aria-describedby={
              errors.berlakuSampai ? "berlaku-error" : "berlaku-help"
            }
          />
          <p id="berlaku-help" className="text-xs text-[var(--color-text-muted)]">
            Kosongkan jika berlaku tetap (mis. ijazah atau sertifikat tanah).
          </p>
          {errors.berlakuSampai && (
            <p id="berlaku-error" className="text-sm text-[var(--color-error)]">
              {errors.berlakuSampai}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pengirim">
          {adalahArsip ? "Instansi / Penerbit" : "Pengirim"}
        </Label>
        <Input
          id="pengirim"
          value={values.pengirim}
          onChange={(e) => onChange({ pengirim: e.target.value })}
          placeholder={
            values.jenis === "KELUAR"
              ? "Nama instansi atau unit pembuat surat"
              : adalahArsip
                ? "Contoh: BPN Kota Bandung, BAN-PT, atau Dinas Terkait"
                : "Contoh: Dinas Pendidikan Kota Bandung"
          }
          disabled={disabled}
          aria-invalid={Boolean(errors.pengirim)}
          aria-describedby={errors.pengirim ? "pengirim-error" : "pengirim-help"}
        />
        <p id="pengirim-help" className="text-xs text-[var(--color-text-muted)]">
          {values.jenis === "KELUAR"
            ? "Untuk surat keluar, isi nama instansi atau unit pembuat surat."
            : adalahArsip
              ? "Nama lembaga penerbit, instansi asal, atau pemilik dokumen arsip."
              : "Nama instansi, lembaga, atau pengirim surat masuk."}
        </p>
        {errors.pengirim && (
          <p id="pengirim-error" className="text-sm text-[var(--color-error)]">
            {errors.pengirim}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="perihal">Perihal / Judul Dokumen</Label>
        <Input
          id="perihal"
          value={values.perihal}
          onChange={(e) => onChange({ perihal: e.target.value })}
          placeholder={
            adalahArsip
              ? "Contoh: SK Pengangkatan Pegawai a.n. Rina Oktaviani"
              : "Contoh: Undangan rapat koordinasi anggaran triwulan II"
          }
          disabled={disabled}
          aria-invalid={Boolean(errors.perihal)}
          aria-describedby={errors.perihal ? "perihal-error" : undefined}
        />
        {errors.perihal && (
          <p id="perihal-error" className="text-sm text-[var(--color-error)]">
            {errors.perihal}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="unit-kerja">Unit Kerja</Label>
          <Select
            id="unit-kerja"
            value={values.unitId}
            onChange={(e) => onChange({ unitId: e.target.value })}
            disabled={disabled || kunciUnit}
            aria-invalid={Boolean(errors.unitId)}
            aria-describedby={errors.unitId ? "unit-error" : "unit-help"}
          >
            {daftarUnit.map((u) => (
              <option key={u.id} value={u.id}>
                {u.kode} - {u.nama}
              </option>
            ))}
          </Select>
          {kunciUnit && (
            <p id="unit-help" className="text-xs text-[var(--color-text-muted)]">
              Unit otomatis mengikuti unit kerja Anda.
            </p>
          )}
          {errors.unitId && (
            <p id="unit-error" className="text-sm text-[var(--color-error)]">
              {errors.unitId}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="penerima">
            Penerima {values.jenis === "MASUK" ? "" : "(Opsional)"}
          </Label>
          <Select
            id="penerima"
            value={values.penerimaId}
            onChange={(e) => onChange({ penerimaId: e.target.value })}
            disabled={disabled}
            aria-invalid={Boolean(errors.penerimaId)}
            aria-describedby={errors.penerimaId ? "penerima-error" : undefined}
          >
            <option value="">
              {values.jenis === "MASUK"
                ? "Pilih penerima surat masuk"
                : "Tidak ada penerima khusus"}
            </option>
            {daftarPengguna.map((u) => (
              <option key={u.id} value={u.id}>
                {u.namaLengkap} ({u.unitKode ?? "Admin"})
              </option>
            ))}
          </Select>
          {errors.penerimaId && (
            <p id="penerima-error" className="text-sm text-[var(--color-error)]">
              {errors.penerimaId}
            </p>
          )}
        </div>
      </div>

      <DokumenLokasiFields
        lokasiId={values.lokasiId}
        kodeMap={values.kodeMap}
        errorLokasi={errors.lokasiId}
        errorKodeMap={errors.kodeMap}
        disabled={disabled}
        daftarLokasi={daftarLokasi}
        onUbahLokasi={(lokasiId) => onChange({ lokasiId })}
        onUbahKodeMap={(kodeMap) => onChange({ kodeMap })}
        idPrefix="baru"
      />
    </>
  );
}
