"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { JENIS_DOKUMEN_VALUES } from "@/lib/dokumen-validation";
import type {
  FilterStatusBerlaku,
  JenisSurat,
  KriteriaItem,
  LokasiArsipItem,
} from "@/lib/types";
import { labelJenisDokumen } from "@/lib/utils";

export interface FilterPencarian {
  jenis: JenisSurat | "";
  kriteriaId: string;
  lokasiId: string;
  statusBerlaku: FilterStatusBerlaku;
  nomorSurat: string;
  pengirim: string;
  tanggalDari: string;
  tanggalSampai: string;
  kataKunci: string;
}

export const FILTER_KOSONG: FilterPencarian = {
  jenis: "",
  kriteriaId: "",
  lokasiId: "",
  statusBerlaku: "",
  nomorSurat: "",
  pengirim: "",
  tanggalDari: "",
  tanggalSampai: "",
  kataKunci: "",
};

/** Mengelompokkan sembilan input filter pencarian dokumen dengan grid responsif aman terhadap overflow. */
export function DokumenFilterFields({
  draftFilter,
  daftarKriteria,
  daftarLokasi,
  onUbahDraft,
}: {
  draftFilter: FilterPencarian;
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  onUbahDraft: (next: FilterPencarian) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-jenis">Jenis Dokumen</Label>
        <Select
          id="filter-jenis"
          value={draftFilter.jenis}
          onChange={(e) =>
            onUbahDraft({
              ...draftFilter,
              jenis: e.target.value as JenisSurat | "",
            })
          }
        >
          <option value="">Semua jenis</option>
          {JENIS_DOKUMEN_VALUES.map((pilihan) => (
            <option key={pilihan} value={pilihan}>
              {labelJenisDokumen(pilihan)}
            </option>
          ))}
        </Select>
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-kriteria">Kriteria</Label>
        <Select
          id="filter-kriteria"
          value={draftFilter.kriteriaId}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, kriteriaId: e.target.value })
          }
        >
          <option value="">Semua kriteria</option>
          {daftarKriteria.map((k) => (
            <option key={k.id} value={k.id}>
              {k.nama}
            </option>
          ))}
        </Select>
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-lokasi">Lokasi Fisik</Label>
        <Select
          id="filter-lokasi"
          value={draftFilter.lokasiId}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, lokasiId: e.target.value })
          }
        >
          <option value="">Semua lokasi arsip</option>
          {daftarLokasi.map((lok) => (
            <option key={lok.id} value={lok.id}>
              {lok.kode} - {lok.nama}
            </option>
          ))}
        </Select>
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-berlaku">Masa Berlaku</Label>
        <Select
          id="filter-berlaku"
          value={draftFilter.statusBerlaku}
          onChange={(e) =>
            onUbahDraft({
              ...draftFilter,
              statusBerlaku: e.target.value as FilterStatusBerlaku,
            })
          }
        >
          <option value="">Semua status berlaku</option>
          <option value="PERLU_PERHATIAN">
            Perlu Perhatian (&lt;= 90 hari / Kedaluwarsa)
          </option>
          <option value="KEDALUWARSA">Kedaluwarsa</option>
          <option value="SEGERA_HABIS">Segera Habis (&lt;= 30 hari)</option>
          <option value="PERHATIAN">Perhatian (31-90 hari)</option>
          <option value="AKTIF">Berlaku (&gt; 90 hari)</option>
          <option value="PERMANEN">Berlaku Tetap (Tanpa Batas)</option>
        </Select>
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-nomor">Nomor Surat / Dokumen</Label>
        <Input
          id="filter-nomor"
          value={draftFilter.nomorSurat}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, nomorSurat: e.target.value })
          }
          placeholder="Contoh: UM.01.02/245"
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-pengirim">Pengirim / Penerbit</Label>
        <Input
          id="filter-pengirim"
          value={draftFilter.pengirim}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, pengirim: e.target.value })
          }
          placeholder="Nama instansi atau unit"
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-dari">Tanggal Dari</Label>
        <Input
          id="filter-dari"
          type="date"
          value={draftFilter.tanggalDari}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, tanggalDari: e.target.value })
          }
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-sampai">Tanggal Sampai</Label>
        <Input
          id="filter-sampai"
          type="date"
          value={draftFilter.tanggalSampai}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, tanggalSampai: e.target.value })
          }
        />
      </div>

      <div className="min-w-0 space-y-1.5">
        <Label htmlFor="filter-kata-kunci">Kata Kunci Isi Dokumen</Label>
        <Input
          id="filter-kata-kunci"
          value={draftFilter.kataKunci}
          onChange={(e) =>
            onUbahDraft({ ...draftFilter, kataKunci: e.target.value })
          }
          placeholder="Minimal 3 karakter, mis. akreditasi"
        />
      </div>
    </div>
  );
}
