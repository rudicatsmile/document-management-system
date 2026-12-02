import type { FilterStatusBerlaku, StatusBerlaku } from "@/lib/types";

const MS_PER_HARI = 24 * 60 * 60 * 1000;

/** Mengubah Date lokal menjadi string yyyy-mm-dd. */
export function tanggalHariIniIso(referensi = new Date()): string {
  const tahun = referensi.getFullYear();
  const bulan = String(referensi.getMonth() + 1).padStart(2, "0");
  const hari = String(referensi.getDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

function parseIsoUtcMs(tanggalIso: string): number {
  const [tahun, bulan, hari] = tanggalIso.slice(0, 10).split("-").map(Number);
  return Date.UTC(tahun, (bulan ?? 1) - 1, hari ?? 1);
}

/** Menambahkan sejumlah hari kalender pada string tanggal yyyy-mm-dd. */
export function tambahHariIso(tanggalIso: string, jumlahHari: number): string {
  const d = new Date(parseIsoUtcMs(tanggalIso) + jumlahHari * MS_PER_HARI);
  const tahun = d.getUTCFullYear();
  const bulan = String(d.getUTCMonth() + 1).padStart(2, "0");
  const hari = String(d.getUTCDate()).padStart(2, "0");
  return `${tahun}-${bulan}-${hari}`;
}

/** Menghitung selisih hari dari hari ini ke tanggal berlaku (< 0 berarti kedaluwarsa). */
export function hitungSisaHariBerlaku(
  berlakuSampai: string,
  hariIniIso = tanggalHariIniIso(),
): number {
  const targetMs = parseIsoUtcMs(berlakuSampai);
  const hariIniMs = parseIsoUtcMs(hariIniIso);
  return Math.round((targetMs - hariIniMs) / MS_PER_HARI);
}

export interface EvaluasiStatusBerlaku {
  status: StatusBerlaku;
  sisaHari: number | null;
  label: string;
  keterangan: string;
}

/** Mengevaluasi status kedaluwarsa bertingkat: Kedaluwarsa (< 0), Segera Habis (<= 30), Perhatian (<= 90). */
export function evaluasiStatusBerlaku(
  berlakuSampai: string | null,
  hariIniIso = tanggalHariIniIso(),
): EvaluasiStatusBerlaku {
  if (!berlakuSampai) {
    return {
      status: "PERMANEN",
      sisaHari: null,
      label: "Berlaku Tetap",
      keterangan: "Tidak memiliki batas kedaluwarsa",
    };
  }

  const sisaHari = hitungSisaHariBerlaku(berlakuSampai, hariIniIso);
  if (sisaHari < 0) {
    return {
      status: "KEDALUWARSA",
      sisaHari,
      label: "Kedaluwarsa",
      keterangan: `Terlewat ${Math.abs(sisaHari)} hari`,
    };
  }
  if (sisaHari === 0) {
    return {
      status: "SEGERA_HABIS",
      sisaHari,
      label: "Segera Habis",
      keterangan: "Berakhir hari ini",
    };
  }
  if (sisaHari <= 30) {
    return {
      status: "SEGERA_HABIS",
      sisaHari,
      label: "Segera Habis",
      keterangan: `Sisa ${sisaHari} hari`,
    };
  }
  if (sisaHari <= 90) {
    return {
      status: "PERHATIAN",
      sisaHari,
      label: "Perhatian",
      keterangan: `Sisa ${sisaHari} hari`,
    };
  }
  return {
    status: "AKTIF",
    sisaHari,
    label: "Berlaku",
    keterangan: `Sisa ${sisaHari} hari`,
  };
}

/** Memvalidasi parameter query status masa berlaku di URL filter dokumen. */
export function parseFilterStatusBerlaku(val: unknown): FilterStatusBerlaku {
  if (
    val === "PERLU_PERHATIAN" ||
    val === "KEDALUWARSA" ||
    val === "SEGERA_HABIS" ||
    val === "PERHATIAN" ||
    val === "PERMANEN" ||
    val === "AKTIF"
  ) {
    return val;
  }
  return "";
}
