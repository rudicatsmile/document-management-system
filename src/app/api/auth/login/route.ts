import crypto from "node:crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pengguna, sesi } from "@/db/schema";
import { NAMA_COOKIE_SESI } from "@/lib/auth";
import { apakahRequestHttps, verifikasiOriginPermintaan } from "@/lib/csrf";
import { getSessionTtlHours } from "@/lib/env";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid.")
    .max(190, "Email maksimal 190 karakter."),
  kataSandi: z.string().min(1, "Kata sandi wajib diisi."),
});

const MENIT_KUNCI = 15;
const BATAS_GAGAL_LOGIN = 5;

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json(
      { pesan: "Permintaan masuk ditolak karena asal permintaan tidak cocok." },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data login tidak valid." },
      { status: 400 },
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: { email?: string; kataSandi?: string } = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" && !fieldErrors.email) {
        fieldErrors.email = issue.message;
      }
      if (key === "kataSandi" && !fieldErrors.kataSandi) {
        fieldErrors.kataSandi = issue.message;
      }
    }
    return NextResponse.json(
      { fieldErrors },
      { status: 400 },
    );
  }

  try {
    const emailLower = parsed.data.email.toLowerCase();
    const rows = await db
      .select()
      .from(pengguna)
      .where(eq(pengguna.email, emailLower))
      .limit(1);

    const akun = rows[0];
    if (!akun) {
      return NextResponse.json(
        { pesan: "Email atau kata sandi salah. Periksa kembali lalu coba lagi." },
        { status: 401 },
      );
    }

    const sekarang = new Date();
    if (akun.terkunciSampai && akun.terkunciSampai.getTime() > sekarang.getTime()) {
      return NextResponse.json(
        {
          pesan:
            "Akun dikunci sementara selama 15 menit karena beberapa kali gagal masuk.",
          terkunci: true,
        },
        { status: 423 },
      );
    }

    const cocok = await bcrypt.compare(parsed.data.kataSandi, akun.kataSandiHash);
    if (!cocok) {
      const gagalBaru =
        akun.terkunciSampai && akun.terkunciSampai.getTime() <= sekarang.getTime()
          ? 1
          : akun.gagalLogin + 1;

      if (gagalBaru >= BATAS_GAGAL_LOGIN) {
        const terkunciSampai = new Date(
          sekarang.getTime() + MENIT_KUNCI * 60 * 1000,
        );
        await db
          .update(pengguna)
          .set({ gagalLogin: gagalBaru, terkunciSampai })
          .where(eq(pengguna.id, akun.id));

        return NextResponse.json(
          {
            pesan:
              "Akun dikunci sementara selama 15 menit karena beberapa kali gagal masuk.",
            terkunci: true,
          },
          { status: 423 },
        );
      }

      await db
        .update(pengguna)
        .set({ gagalLogin: gagalBaru, terkunciSampai: null })
        .where(eq(pengguna.id, akun.id));

      return NextResponse.json(
        { pesan: "Email atau kata sandi salah. Periksa kembali lalu coba lagi." },
        { status: 401 },
      );
    }

    if (akun.gagalLogin > 0 || akun.terkunciSampai !== null) {
      await db
        .update(pengguna)
        .set({ gagalLogin: 0, terkunciSampai: null })
        .where(eq(pengguna.id, akun.id));
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const ttlJam = getSessionTtlHours();
    const kedaluwarsa = new Date(Date.now() + ttlJam * 60 * 60 * 1000);

    await db.insert(sesi).values({
      id: tokenHash,
      penggunaId: akun.id,
      kedaluwarsaPada: kedaluwarsa,
    });

    const response = NextResponse.json(
      { ok: true, redirectTo: "/dashboard" },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );

    response.cookies.set(NAMA_COOKIE_SESI, rawToken, {
      httpOnly: true,
      secure: apakahRequestHttps(request),
      sameSite: "lax",
      path: "/",
      maxAge: ttlJam * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error("[AUTH] Gagal memproses login:", err);
    return NextResponse.json(
      {
        pesan:
          "Gagal terhubung ke database server. Periksa pengaturan DATABASE_URL dan pastikan tabel sudah diimpor.",
      },
      { status: 500 },
    );
  }
}
