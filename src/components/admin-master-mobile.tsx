"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  KriteriaStatItem,
  LokasiArsipStatItem,
  UnitStatItem,
} from "@/lib/types";

function AksiUbahHapusMobile({
  onUbah,
  onHapus,
}: {
  onUbah: () => void;
  onHapus: () => void;
}) {
  return (
    <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-3">
      <Button type="button" variant="outline" size="sm" onClick={onUbah}>
        <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        <span>Ubah</span>
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={onHapus}>
        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
        <span>Hapus</span>
      </Button>
    </div>
  );
}

/** Merender daftar unit kerja sebagai kartu vertikal pada layar di bawah breakpoint lg. */
export function AdminUnitMobileList({
  daftarUnit,
  onUbah,
  onHapus,
}: {
  daftarUnit: UnitStatItem[];
  onUbah: (item: UnitStatItem) => void;
  onHapus: (item: UnitStatItem) => void;
}) {
  return (
    <ul aria-label="Daftar kartu unit kerja" className="space-y-3 lg:hidden">
      {daftarUnit.map((item) => (
        <li
          key={item.id}
          className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
        >
          <p className="break-all font-mono text-xs font-medium text-[var(--color-primary)]">
            {item.kode}
          </p>
          <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">
            {item.nama}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-x-4 border-t border-[var(--color-border)] pt-3 text-xs">
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Pengguna</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[var(--color-text)]">
                {item.jumlahPengguna}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Dokumen</dt>
              <dd className="mt-0.5 font-medium tabular-nums text-[var(--color-text)]">
                {item.jumlahDokumen}
              </dd>
            </div>
          </dl>
          <AksiUbahHapusMobile
            onUbah={() => onUbah(item)}
            onHapus={() => onHapus(item)}
          />
        </li>
      ))}
    </ul>
  );
}

/** Merender daftar kriteria dokumen sebagai kartu vertikal pada layar di bawah breakpoint lg. */
export function AdminKriteriaMobileList({
  daftarKriteria,
  onUbah,
  onHapus,
}: {
  daftarKriteria: KriteriaStatItem[];
  onUbah: (item: KriteriaStatItem) => void;
  onHapus: (item: KriteriaStatItem) => void;
}) {
  return (
    <ul
      aria-label="Daftar kartu kriteria dokumen"
      className="space-y-3 lg:hidden"
    >
      {daftarKriteria.map((item) => (
        <li
          key={item.id}
          className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="break-all font-mono text-xs font-medium text-[var(--color-primary)]">
              {item.kode}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-[var(--color-text-muted)]">
              {item.jumlahDokumen} dokumen
            </span>
          </div>
          <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">
            {item.nama}
          </p>
          <p className="mt-1.5 break-words text-xs text-[var(--color-text-muted)]">
            {item.deskripsi ?? "-"}
          </p>
          <AksiUbahHapusMobile
            onUbah={() => onUbah(item)}
            onHapus={() => onHapus(item)}
          />
        </li>
      ))}
    </ul>
  );
}

/** Merender daftar lokasi arsip fisik sebagai kartu vertikal pada layar di bawah breakpoint lg. */
export function AdminLokasiMobileList({
  daftarLokasi,
  onUbah,
  onHapus,
}: {
  daftarLokasi: LokasiArsipStatItem[];
  onUbah: (item: LokasiArsipStatItem) => void;
  onHapus: (item: LokasiArsipStatItem) => void;
}) {
  return (
    <ul
      aria-label="Daftar kartu lokasi arsip fisik"
      className="space-y-3 lg:hidden"
    >
      {daftarLokasi.map((item) => (
        <li
          key={item.id}
          className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="break-all font-mono text-xs font-medium text-[var(--color-primary)]">
              {item.kode}
            </span>
            <span className="shrink-0 text-xs tabular-nums text-[var(--color-text-muted)]">
              {item.jumlahDokumen} dokumen
            </span>
          </div>
          <p className="mt-1 break-words text-sm font-semibold text-[var(--color-text)]">
            {item.nama}
          </p>
          <dl className="mt-3 space-y-2 border-t border-[var(--color-border)] pt-3 text-xs">
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Ruangan</dt>
              <dd className="mt-0.5 break-words text-[var(--color-text)]">
                {item.ruangan ?? "-"}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[var(--color-text-muted)]">Keterangan</dt>
              <dd className="mt-0.5 break-words text-[var(--color-text-muted)]">
                {item.keterangan ?? "-"}
              </dd>
            </div>
          </dl>
          <AksiUbahHapusMobile
            onUbah={() => onUbah(item)}
            onHapus={() => onHapus(item)}
          />
        </li>
      ))}
    </ul>
  );
}
