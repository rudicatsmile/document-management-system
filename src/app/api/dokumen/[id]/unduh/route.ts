import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { dokumen, dokumenVersi, logAktivitas } from "@/db/schema";
import { bolehLihatDokumen } from "@/lib/akses";
import { ambilPenggunaSesi } from "@/lib/auth";
import { ambilIpDariRequest } from "@/lib/ip";
import { bacaFilePenyimpanan } from "@/lib/storage";
import { apakahGambar, apakahPdf } from "@/lib/utils";
import { buatSalinanBerwatermark } from "@/lib/watermark";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const pengguna = await ambilPenggunaSesi();
  if (!pengguna) {
    return NextResponse.json(
      { pesan: "Dokumen tidak ditemukan." },
      { status: 404 },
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

  const dokRows = await db
    .select()
    .from(dokumen)
    .where(eq(dokumen.id, dokId))
    .limit(1);

  const dok = dokRows[0];
  if (!dok || !bolehLihatDokumen(pengguna, dok)) {
    return NextResponse.json(
      { pesan: "Dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const url = new URL(request.url);
  const versiParam = url.searchParams.get("versiId");

  const versiRows = versiParam
    ? await db
        .select()
        .from(dokumenVersi)
        .where(
          and(
            eq(dokumenVersi.dokumenId, dok.id),
            eq(dokumenVersi.id, Number(versiParam)),
          ),
        )
        .limit(1)
    : await db
        .select()
        .from(dokumenVersi)
        .where(eq(dokumenVersi.dokumenId, dok.id))
        .orderBy(desc(dokumenVersi.versiKe))
        .limit(1);

  const versi = versiRows[0];
  if (!versi) {
    return NextResponse.json(
      { pesan: "Versi dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  try {
    const bufferAsli = await bacaFilePenyimpanan(versi.pathPenyimpanan);
    const perluWatermark =
      apakahPdf(versi.namaFileAsli) || apakahGambar(versi.namaFileAsli);

    const bufferKirim = perluWatermark
      ? await buatSalinanBerwatermark(
          bufferAsli,
          versi.namaFileAsli,
          pengguna.namaLengkap,
          pengguna.email,
        )
      : bufferAsli;

    const ipAddress = ambilIpDariRequest(request);
    await db.insert(logAktivitas).values({
      penggunaId: pengguna.id,
      dokumenId: dok.id,
      aksi: "UNDUH",
      ipAddress,
    });

    return new NextResponse(new Uint8Array(bufferKirim), {
      status: 200,
      headers: {
        "Content-Type": versi.tipeMime,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(versi.namaFileAsli)}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Gagal mengunduh dokumen:", err);
    return NextResponse.json(
      { pesan: "Gagal mengunduh dokumen." },
      { status: 500 },
    );
  }
}
