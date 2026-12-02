import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import {
  dokumen,
  kriteria,
  logAktivitas,
  lokasiArsip,
  pengguna,
} from "@/db/schema";
import { bolehUbahDokumen } from "@/lib/akses";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import {
  metadataDokumenSchema,
  validasiRentangBerlaku,
} from "@/lib/dokumen-validation";
import { ambilIpDariRequest } from "@/lib/ip";
import { batasTanggalSuratMaks } from "@/lib/utils";

const ubahSuratSchema = metadataDokumenSchema.extend({
  jenis: z.enum(["MASUK", "KELUAR", "ARSIP"]).optional(),
  kriteriaId: z
    .number()
    .int()
    .positive("Kriteria dokumen wajib dipilih.")
    .optional(),
  lokasiId: z.number().int().positive().nullable().optional(),
  penerimaId: z.number().int().positive().nullable(),
});

export async function PATCH(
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data perubahan tidak valid." },
      { status: 400 },
    );
  }

  const parsed = ubahSuratSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { pesan: parsed.error.issues[0]?.message ?? "Data surat tidak valid." },
      { status: 400 },
    );
  }

  if (parsed.data.tanggalSurat > batasTanggalSuratMaks()) {
    return NextResponse.json(
      {
        pesan: "Tanggal surat tidak boleh lebih dari hari ini ditambah 1 hari.",
      },
      { status: 400 },
    );
  }

  const hasBerlakuField =
    typeof body === "object" && body !== null && "berlakuSampai" in body;
  const berlakuFinal = hasBerlakuField
    ? (parsed.data.berlakuSampai ?? null)
    : dok.berlakuSampai;

  const errBerlaku = validasiRentangBerlaku(
    parsed.data.tanggalSurat,
    berlakuFinal,
  );
  if (errBerlaku) {
    return NextResponse.json({ pesan: errBerlaku }, { status: 400 });
  }

  const hasLokasiField =
    typeof body === "object" && body !== null && "lokasiId" in body;
  const lokasiIdFinal = hasLokasiField
    ? (parsed.data.lokasiId ?? null)
    : dok.lokasiId;

  if (lokasiIdFinal !== null && hasLokasiField) {
    const lokasiAda = await db
      .select({ id: lokasiArsip.id })
      .from(lokasiArsip)
      .where(eq(lokasiArsip.id, lokasiIdFinal))
      .limit(1);
    if (lokasiAda.length === 0) {
      return NextResponse.json(
        { pesan: "Lokasi arsip tidak ditemukan." },
        { status: 400 },
      );
    }
  }

  const hasKodeMapField =
    typeof body === "object" && body !== null && "kodeMap" in body;
  const kodeMapFinal = hasKodeMapField
    ? (parsed.data.kodeMap ?? null)
    : dok.kodeMap;

  const jenisFinal = parsed.data.jenis ?? dok.jenis;
  const kriteriaIdFinal = parsed.data.kriteriaId ?? dok.kriteriaId;

  if (parsed.data.kriteriaId !== undefined) {
    const kriteriaAda = await db
      .select({ id: kriteria.id })
      .from(kriteria)
      .where(eq(kriteria.id, parsed.data.kriteriaId))
      .limit(1);
    if (kriteriaAda.length === 0) {
      return NextResponse.json(
        { pesan: "Kriteria dokumen tidak ditemukan." },
        { status: 400 },
      );
    }
  }

  if (jenisFinal === "MASUK" && parsed.data.penerimaId === null) {
    return NextResponse.json(
      { pesan: "Penerima wajib dipilih untuk surat masuk." },
      { status: 400 },
    );
  }

  if (parsed.data.penerimaId !== null) {
    const penerimaAda = await db
      .select({ id: pengguna.id })
      .from(pengguna)
      .where(eq(pengguna.id, parsed.data.penerimaId))
      .limit(1);
    if (penerimaAda.length === 0) {
      return NextResponse.json(
        { pesan: "Penerima tidak ditemukan." },
        { status: 400 },
      );
    }
  }

  const duplikat = await db
    .select({ id: dokumen.id })
    .from(dokumen)
    .where(
      and(
        eq(dokumen.nomorSurat, parsed.data.nomorSurat),
        ne(dokumen.id, dok.id),
      ),
    )
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      {
        pesan:
          "Nomor surat sudah terdaftar. Gunakan nomor lain atau periksa dokumen yang ada.",
      },
      { status: 409 },
    );
  }

  const ipAddress = ambilIpDariRequest(request);

  try {
    await db.transaction(async (tx) => {
      await tx
        .update(dokumen)
        .set({
          jenis: jenisFinal,
          kriteriaId: kriteriaIdFinal,
          nomorSurat: parsed.data.nomorSurat,
          tanggalSurat: parsed.data.tanggalSurat,
          berlakuSampai: berlakuFinal,
          lokasiId: lokasiIdFinal,
          kodeMap: kodeMapFinal,
          pengirim: parsed.data.pengirim,
          perihal: parsed.data.perihal,
          penerimaId: parsed.data.penerimaId,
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
    revalidatePath(`/dokumen/${dok.id}/label`);
    revalidatePath("/notifikasi");
    revalidatePath("/admin/log");
    revalidatePath("/admin/kriteria");
    revalidatePath("/admin/lokasi");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal mengubah data surat:", err);
    return NextResponse.json(
      { pesan: "Data surat gagal diperbarui, coba lagi." },
      { status: 500 },
    );
  }
}
