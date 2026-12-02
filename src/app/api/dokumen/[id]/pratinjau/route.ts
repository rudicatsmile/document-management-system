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

  const ekstensi = versi.namaFileAsli.split(".").pop()?.toLowerCase() ?? "";
  const dapatDipratinjau =
    apakahPdf(versi.namaFileAsli) ||
    (apakahGambar(versi.namaFileAsli) &&
      ekstensi !== "tif" &&
      ekstensi !== "tiff");

  if (!dapatDipratinjau) {
    return NextResponse.json(
      { pesan: "Pratinjau belum tersedia untuk format ini." },
      { status: 415 },
    );
  }

  try {
    const bufferAsli = await bacaFilePenyimpanan(versi.pathPenyimpanan);
    const bufferWatermark = await buatSalinanBerwatermark(
      bufferAsli,
      versi.namaFileAsli,
      pengguna.namaLengkap,
      pengguna.email,
    );

    const ipAddress = ambilIpDariRequest(request);
    await db.insert(logAktivitas).values({
      penggunaId: pengguna.id,
      dokumenId: dok.id,
      aksi: "BUKA",
      ipAddress,
    });

    return new NextResponse(new Uint8Array(bufferWatermark), {
      status: 200,
      headers: {
        "Content-Type": versi.tipeMime,
        "Content-Disposition": `inline; filename="${encodeURIComponent(versi.namaFileAsli)}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Gagal membuat pratinjau dokumen:", err);
    return NextResponse.json(
      { pesan: "Gagal memuat pratinjau dokumen." },
      { status: 500 },
    );
  }
}
