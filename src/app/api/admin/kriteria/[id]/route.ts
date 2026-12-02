import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { and, count, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { dokumen, kriteria } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import {
  cekRelasiHapusKriteria,
  kriteriaInputSchema,
} from "@/lib/kriteria-validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Anda tidak memiliki izin untuk mengubah kriteria dokumen." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const kriteriaId = Number(id);
  if (!Number.isInteger(kriteriaId) || kriteriaId <= 0) {
    return NextResponse.json(
      { pesan: "Kriteria dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(kriteria)
    .where(eq(kriteria.id, kriteriaId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Kriteria dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data kriteria tidak valid." },
      { status: 400 },
    );
  }

  const parsed = kriteriaInputSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Data kriteria dokumen tidak valid.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  const duplikat = await db
    .select({ id: kriteria.id })
    .from(kriteria)
    .where(and(eq(kriteria.kode, parsed.data.kode), ne(kriteria.id, kriteriaId)))
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Kode kriteria sudah terdaftar.", field: "kode" },
      { status: 409 },
    );
  }

  try {
    await db
      .update(kriteria)
      .set({
        kode: parsed.data.kode,
        nama: parsed.data.nama,
        deskripsi: parsed.data.deskripsi,
      })
      .where(eq(kriteria.id, kriteriaId));

    revalidatePath("/admin/kriteria");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal mengubah kriteria dokumen:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan perubahan kriteria dokumen." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Anda tidak memiliki izin untuk menghapus kriteria dokumen." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const kriteriaId = Number(id);
  if (!Number.isInteger(kriteriaId) || kriteriaId <= 0) {
    return NextResponse.json(
      { pesan: "Kriteria dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(kriteria)
    .where(eq(kriteria.id, kriteriaId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Kriteria dokumen tidak ditemukan." },
      { status: 404 },
    );
  }

  const dokumenRows = await db
    .select({ total: count() })
    .from(dokumen)
    .where(eq(dokumen.kriteriaId, kriteriaId));

  const jumlahDokumen = Number(dokumenRows[0]?.total ?? 0);
  const pesanBlokir = cekRelasiHapusKriteria(jumlahDokumen);

  if (pesanBlokir) {
    return NextResponse.json({ pesan: pesanBlokir }, { status: 409 });
  }

  try {
    await db.delete(kriteria).where(eq(kriteria.id, kriteriaId));

    revalidatePath("/admin/kriteria");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal menghapus kriteria dokumen:", err);
    return NextResponse.json(
      {
        pesan:
          "Kriteria dokumen tidak dapat dihapus karena masih terhubung dengan data lain.",
      },
      { status: 409 },
    );
  }
}
