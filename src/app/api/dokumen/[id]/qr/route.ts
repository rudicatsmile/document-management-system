import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { dokumen } from "@/db/schema";
import { bolehLihatDokumen } from "@/lib/akses";
import { ambilPenggunaSesi } from "@/lib/auth";
import { ambilOriginPublik } from "@/lib/csrf";
import { buatQrSvg } from "@/lib/qr-code";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = await ambilPenggunaSesi();
  if (!user) {
    return NextResponse.json(
      { pesan: "Sesi Anda telah berakhir." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const dokId = Number(id);
  if (!Number.isInteger(dokId) || dokId <= 0) {
    return NextResponse.json(
      { pesan: "Dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const rows = await db
    .select({
      id: dokumen.id,
      nomorSurat: dokumen.nomorSurat,
      unitId: dokumen.unitId,
      pengunggahId: dokumen.pengunggahId,
      penerimaId: dokumen.penerimaId,
    })
    .from(dokumen)
    .where(eq(dokumen.id, dokId))
    .limit(1);

  const dok = rows[0];
  if (!dok || !bolehLihatDokumen(user, dok)) {
    return NextResponse.json(
      { pesan: "Dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const origin = ambilOriginPublik(request.headers);
  const targetUrl = `${origin}/dokumen/${dok.id}`;
  const svg = buatQrSvg(targetUrl, 4);

  const url = new URL(request.url);
  const download = url.searchParams.get("download") === "1";
  const namaAman = dok.nomorSurat.replace(/[^A-Za-z0-9._-]+/g, "-");

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      ...(download
        ? {
            "Content-Disposition": `attachment; filename="qr-${namaAman}.svg"`,
          }
        : {}),
    },
  });
}
