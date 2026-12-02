"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { LokasiArsipItem } from "@/lib/types";

export function DokumenLokasiFields({
  lokasiId,
  kodeMap,
  errorLokasi,
  errorKodeMap,
  disabled,
  daftarLokasi,
  onUbahLokasi,
  onUbahKodeMap,
  idPrefix = "dok",
}: {
  lokasiId: string;
  kodeMap: string;
  errorLokasi?: string;
  errorKodeMap?: string;
  disabled: boolean;
  daftarLokasi: LokasiArsipItem[];
  onUbahLokasi: (val: string) => void;
  onUbahKodeMap: (val: string) => void;
  idPrefix?: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-lokasi`}>
          Lokasi Penyimpanan Fisik (Opsional)
        </Label>
        <Select
          id={`${idPrefix}-lokasi`}
          value={lokasiId}
          onChange={(e) => onUbahLokasi(e.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errorLokasi)}
        >
          <option value="">Belum disimpan fisik / digital saja</option>
          {daftarLokasi.map((lok) => (
            <option key={lok.id} value={lok.id}>
              {lok.kode} - {lok.nama}
              {lok.ruangan ? ` (${lok.ruangan})` : ""}
            </option>
          ))}
        </Select>
        {errorLokasi && (
          <p className="text-sm text-[var(--color-error)]">{errorLokasi}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-kode-map`}>
          Nomor Map / Boks (Opsional)
        </Label>
        <Input
          id={`${idPrefix}-kode-map`}
          value={kodeMap}
          maxLength={100}
          onChange={(e) => onUbahKodeMap(e.target.value)}
          placeholder="Contoh: Ordner Biru No. 04 / Boks 2"
          disabled={disabled}
          aria-invalid={Boolean(errorKodeMap)}
        />
        {errorKodeMap && (
          <p className="text-sm text-[var(--color-error)]">{errorKodeMap}</p>
        )}
      </div>
    </div>
  );
}
