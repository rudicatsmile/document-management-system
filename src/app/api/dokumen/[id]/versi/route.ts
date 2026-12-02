import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { dokumen, dokumenVersi, logAktivitas } from "@/db/schema";
import { bolehUbahDokumen } from "@/lib/akses";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import {
  berlakuSampaiSchema,
  validasiRentangBerlaku,
} from "@/lib/dokumen-validation";
import { ambilIpDariRequest } from "@/lib/ip";
import { periksaRateLimitUnggah } from "@/lib/rate-limit";
import { hapusFilePenyimpanan, simpanFilePrivat } from "@/lib/storage";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const user = await ambilPenggunaSesi();
  if (!user) {
    return NextResponse.json(
      { pesan: "Sesi Anda telah berakhir." },
      { status: 401 },
    );
  }

  if (!periksaRateLimitUnggah(user.id)) {
    return NextResponse.json(
      {
        pesan:
          "Terlalu banyak unggahan dalam waktu singkat. Coba beberapa saat lagi.",
      },
      { status: 429 },
    );
  }

  const { id } = await context.params;
  const dokId = Number(id);
  if (!Number.isInteger(dokId) || dokId <= 0) {
    return NextResponse.json(
      {
        pesan:
          "Dokumen tidak ditemukan atau Anda tidak memiliki akses ke dokumen ini.",
      },
      { status: 404 },
    );
  }

  const existingRows = await db
    .select()
    .from(dokumen)
    .where(eq(dokumen.id, dokId))
    .limit(1);

  const dok = existingRows[0];
  if (!dok || !bolehUbahDokumen(user, dok)) {
    return NextResponse.json(
      {
        pesan:
          "Dokumen tidak ditemukan atau Anda tidak memiliki akses ke dokumen ini.",
      },
      { status: 404 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { pesan: "Format data unggahan tidak valid." },
      { status: 400 },
    );
  }

  const catatanRaw = String(formData.get("catatan") ?? "").trim();
  if (catatanRaw.length > 255) {
    return NextResponse.json(
      { pesan: "Catatan perubahan maksimal 255 karakter." },
      { status: 400 },
    );
  }

  const adaBerlakuBaru = formData.has("berlakuSampai");
  let berlakuBaru = dok.berlakuSampai;
  if (adaBerlakuBaru) {
    const parsedBerlaku = berlakuSampaiSchema.safeParse(
      String(formData.get("berlakuSampai") ?? ""),
    );
    if (!parsedBerlaku.success) {
      return NextResponse.json(
        {
          pesan:
            parsedBerlaku.error.issues[0]?.message ??
            "Format tanggal berlaku tidak valid.",
        },
        { status: 400 },
      );
    }
    const errBerlaku = validasiRentangBerlaku(
      dok.tanggalSurat,
      parsedBerlaku.data ?? null,
    );
    if (errBerlaku) {
      return NextResponse.json({ pesan: errBerlaku }, { status: 400 });
    }
    berlakuBaru = parsedBerlaku.data ?? null;
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return NextResponse.json(
      { pesan: "Pilih file dokumen terlebih dahulu." },
      { status: 400 },
    );
  }

  const simpanFile = await simpanFilePrivat(fileEntry);
  if (!simpanFile.ok) {
    return NextResponse.json({ pesan: simpanFile.pesan }, { status: 400 });
  }

  const ipAddress = ambilIpDariRequest(request);

  try {
    await db.transaction(async (tx) => {
      const versiTerakhir = await tx
        .select({ versiKe: dokumenVersi.versiKe })
        .from(dokumenVersi)
        .where(eq(dokumenVersi.dokumenId, dok.id))
        .orderBy(desc(dokumenVersi.versiKe))
        .limit(1);

      const versiBerikutnya = (versiTerakhir[0]?.versiKe ?? 0) + 1;

      await tx.insert(dokumenVersi).values({
        dokumenId: dok.id,
        versiKe: versiBerikutnya,
        namaFileAsli: simpanFile.data.namaFileAsli,
        pathPenyimpanan: simpanFile.data.pathPenyimpanan,
        tipeMime: simpanFile.data.tipeMime,
        ukuranByte: simpanFile.data.ukuranByte,
        sha256: simpanFile.data.sha256,
        catatan: catatanRaw || null,
        statusOcr: "MENUNGGU",
        diunggahOleh: user.id,
      });

      await tx
        .update(dokumen)
        .set({
          diubahPada: new Date(),
          ...(adaBerlakuBaru ? { berlakuSampai: berlakuBaru } : {}),
        })
        .where(eq(dokumen.id, dok.id));

      await tx.insert(logAktivitas).values({
        penggunaId: user.id,
        dokumenId: dok.id,
        aksi: "UBAH",
        ipAddress,
      });
    });

    revalidatePath("/dashboard");
    revalidatePath("/dokumen");
    revalidatePath(`/dokumen/${dok.id}`);
    revalidatePath("/notifikasi");
    revalidatePath("/admin/log");

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    await hapusFilePenyimpanan(simpanFile.data.pathPenyimpanan);
    console.error("Gagal mengunggah versi baru dokumen:", err);
    return NextResponse.json(
      { pesan: "Dokumen gagal disimpan, coba lagi" },
      { status: 500 },
    );
  }
}
