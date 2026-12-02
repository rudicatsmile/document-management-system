import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pengguna, sesi, unit } from "@/db/schema";
import type { PenggunaItem } from "@/lib/types";

export const NAMA_COOKIE_SESI = "arsip_sesi";

function hashTokenSesi(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/** Menghasilkan penanda versi foto profil yang aman tanpa membocorkan path penyimpanan server. */
export function buatTagFotoProfil(fotoProfil: string | null): string | null {
  if (!fotoProfil) return null;
  return crypto.createHash("sha256").update(fotoProfil).digest("hex").slice(0, 12);
}

export interface SesiAktif {
  sesiId: string;
  pengguna: PenggunaItem;
}

/** Mengambil sesi beserta data pengguna yang sedang login dari cookie arsip_sesi. */
export async function ambilSesiAktif(): Promise<SesiAktif | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(NAMA_COOKIE_SESI)?.value;
  if (!rawToken) return null;

  const tokenHash = hashTokenSesi(rawToken);
  try {
    const rows = await db
      .select({
        sesiId: sesi.id,
        kedaluwarsaPada: sesi.kedaluwarsaPada,
        id: pengguna.id,
        email: pengguna.email,
        namaLengkap: pengguna.namaLengkap,
        fotoProfil: pengguna.fotoProfil,
        peran: pengguna.peran,
        unitId: pengguna.unitId,
        unitKode: unit.kode,
        unitNama: unit.nama,
        gagalLogin: pengguna.gagalLogin,
        terkunciSampai: pengguna.terkunciSampai,
        dibuatPada: pengguna.dibuatPada,
      })
      .from(sesi)
      .innerJoin(pengguna, eq(sesi.penggunaId, pengguna.id))
      .leftJoin(unit, eq(pengguna.unitId, unit.id))
      .where(eq(sesi.id, tokenHash))
      .limit(1);

    const row = rows[0];
    if (!row) return null;

    if (row.kedaluwarsaPada.getTime() <= Date.now()) {
      await db.delete(sesi).where(eq(sesi.id, row.sesiId));
      return null;
    }

    return {
      sesiId: row.sesiId,
      pengguna: {
        id: row.id,
        email: row.email,
        namaLengkap: row.namaLengkap,
        peran: row.peran,
        unitId: row.unitId,
        unitKode: row.unitKode ?? null,
        unitNama: row.unitNama ?? null,
        fotoVersi: buatTagFotoProfil(row.fotoProfil),
        gagalLogin: row.gagalLogin,
        terkunciSampai: row.terkunciSampai
          ? row.terkunciSampai.toISOString()
          : null,
        dibuatPada: row.dibuatPada.toISOString(),
      },
    };
  } catch (err) {
    console.error("[AUTH] Gagal memeriksa sesi dari database:", err);
    return null;
  }
}

/** Mengambil pengguna yang sedang login dari cookie arsip_sesi dan memvalidasi masa berlaku di MariaDB. */
export async function ambilPenggunaSesi(): Promise<PenggunaItem | null> {
  const aktif = await ambilSesiAktif();
  return aktif?.pengguna ?? null;
}

/** Memastikan permintaan berasal dari pengguna yang telah login, atau mengarahkan ke /login. */
export async function wajibLogin(): Promise<PenggunaItem> {
  const user = await ambilPenggunaSesi();
  if (!user) {
    redirect("/login");
  }
  return user;
}
