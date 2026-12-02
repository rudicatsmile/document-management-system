import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { pengguna, sesi } from "@/db/schema";
import { ambilSesiAktif } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { gantiKataSandiSchema } from "@/lib/profil-validation";

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const aktif = await ambilSesiAktif();
  if (!aktif) {
    return NextResponse.json(
      { pesan: "Sesi Anda telah berakhir. Silakan masuk kembali." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data kata sandi tidak valid." },
      { status: 400 },
    );
  }

  const parsed = gantiKataSandiSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Periksa kembali isian kata sandi.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  const rows = await db
    .select({ id: pengguna.id, kataSandiHash: pengguna.kataSandiHash })
    .from(pengguna)
    .where(eq(pengguna.id, aktif.pengguna.id))
    .limit(1);

  const akun = rows[0];
  if (!akun) {
    return NextResponse.json(
      { pesan: "Akun pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

  const cocok = await bcrypt.compare(
    parsed.data.kataSandiLama,
    akun.kataSandiHash,
  );
  if (!cocok) {
    return NextResponse.json(
      {
        pesan: "Kata sandi saat ini tidak sesuai.",
        field: "kataSandiLama",
      },
      { status: 400 },
    );
  }

  try {
    const hashBaru = await bcrypt.hash(parsed.data.kataSandiBaru, 12);

    const sesiLainDihapus = await db.transaction(async (tx) => {
      await tx
        .update(pengguna)
        .set({
          kataSandiHash: hashBaru,
          gagalLogin: 0,
          terkunciSampai: null,
        })
        .where(eq(pengguna.id, akun.id));

      const [res] = await tx
        .delete(sesi)
        .where(
          and(eq(sesi.penggunaId, akun.id), ne(sesi.id, aktif.sesiId)),
        );

      return res.affectedRows;
    });

    return NextResponse.json(
      { ok: true, sesiLainDihapus },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[PROFIL] Gagal mengganti kata sandi:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan kata sandi baru, coba lagi." },
      { status: 500 },
    );
  }
}
