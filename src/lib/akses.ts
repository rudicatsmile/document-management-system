import { eq, or, type SQL } from "drizzle-orm";
import { dokumen } from "@/db/schema";
import type { PenggunaItem } from "@/lib/types";

export interface DokumenAksesTarget {
  unitId: number;
  pengunggahId: number;
  penerimaId: number | null;
}

/** Memeriksa apakah pengguna berhak melihat dokumen sesuai Bab 5 dan Bab 6 bagian A. */
export function bolehLihatDokumen(
  pengguna: PenggunaItem,
  dok: DokumenAksesTarget,
): boolean {
  if (pengguna.peran === "ADMIN") return true;
  if (pengguna.peran === "MANAJER") {
    return pengguna.unitId !== null && dok.unitId === pengguna.unitId;
  }
  return dok.pengunggahId === pengguna.id || dok.penerimaId === pengguna.id;
}

/** Memeriksa apakah pengguna berhak mengubah data surat atau mengunggah versi baru sesuai Bab 5 dan Bab 6 bagian F. */
export function bolehUbahDokumen(
  pengguna: PenggunaItem,
  dok: Pick<DokumenAksesTarget, "unitId" | "pengunggahId">,
): boolean {
  if (pengguna.peran === "ADMIN") return true;
  if (pengguna.peran === "MANAJER") {
    return pengguna.unitId !== null && dok.unitId === pengguna.unitId;
  }
  return dok.pengunggahId === pengguna.id;
}

/** Menghasilkan kondisi SQL Drizzle untuk membatasi daftar dokumen sesuai hak akses peran pengguna. */
export function kondisiAksesDokumen(pengguna: PenggunaItem): SQL | undefined {
  if (pengguna.peran === "ADMIN") {
    return undefined;
  }
  if (pengguna.peran === "MANAJER") {
    return eq(dokumen.unitId, pengguna.unitId ?? -1);
  }
  return or(
    eq(dokumen.pengunggahId, pengguna.id),
    eq(dokumen.penerimaId, pengguna.id),
  );
}
