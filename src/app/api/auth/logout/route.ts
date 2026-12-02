import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { sesi } from "@/db/schema";
import { NAMA_COOKIE_SESI } from "@/lib/auth";
import { apakahRequestHttps, verifikasiOriginPermintaan } from "@/lib/csrf";

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json(
      { pesan: "Permintaan ditolak." },
      { status: 403 },
    );
  }

  try {
    const cookieHeader = request.headers.get("cookie") ?? "";
    const cocok = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${NAMA_COOKIE_SESI}=`));

    const rawToken = cocok ? cocok.slice(NAMA_COOKIE_SESI.length + 1) : "";
    if (rawToken) {
      const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
      await db.delete(sesi).where(eq(sesi.id, tokenHash));
    }
  } catch (err) {
    console.error("[AUTH] Gagal menghapus sesi saat keluar:", err);
  }

  const response = NextResponse.json(
    { ok: true, redirectTo: "/login" },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );

  response.cookies.set(NAMA_COOKIE_SESI, "", {
    httpOnly: true,
    secure: apakahRequestHttps(request),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
