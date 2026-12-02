import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { and, count, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { dokumen, lokasiArsip } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import {
  cekRelasiHapusLokasi,
  lokasiInputSchema,
} from "@/lib/lokasi-validation";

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
      { pesan: "Anda tidak memiliki izin untuk mengubah lokasi arsip." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const lokasiId = Number(id);
  if (!Number.isInteger(lokasiId) || lokasiId <= 0) {
    return NextResponse.json(
      { pesan: "Lokasi arsip tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(lokasiArsip)
    .where(eq(lokasiArsip.id, lokasiId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Lokasi arsip tidak ditemukan." },
      { status: 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data lokasi arsip tidak valid." },
      { status: 400 },
    );
  }

  const parsed = lokasiInputSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Data lokasi arsip tidak valid.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  const duplikat = await db
    .select({ id: lokasiArsip.id })
    .from(lokasiArsip)
    .where(
      and(eq(lokasiArsip.kode, parsed.data.kode), ne(lokasiArsip.id, lokasiId)),
    )
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Kode lokasi sudah terdaftar.", field: "kode" },
      { status: 409 },
    );
  }

  try {
    await db
      .update(lokasiArsip)
      .set({
        kode: parsed.data.kode,
        nama: parsed.data.nama,
        ruangan: parsed.data.ruangan,
        keterangan: parsed.data.keterangan,
      })
      .where(eq(lokasiArsip.id, lokasiId));

    revalidatePath("/admin/lokasi");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal mengubah lokasi arsip:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan perubahan lokasi arsip." },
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
      { pesan: "Anda tidak memiliki izin untuk menghapus lokasi arsip." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const lokasiId = Number(id);
  if (!Number.isInteger(lokasiId) || lokasiId <= 0) {
    return NextResponse.json(
      { pesan: "Lokasi arsip tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(lokasiArsip)
    .where(eq(lokasiArsip.id, lokasiId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Lokasi arsip tidak ditemukan." },
      { status: 404 },
    );
  }

  const dokumenRows = await db
    .select({ total: count() })
    .from(dokumen)
    .where(eq(dokumen.lokasiId, lokasiId));

  const jumlahDokumen = Number(dokumenRows[0]?.total ?? 0);
  const pesanBlokir = cekRelasiHapusLokasi(jumlahDokumen);

  if (pesanBlokir) {
    return NextResponse.json({ pesan: pesanBlokir }, { status: 409 });
  }

  try {
    await db.delete(lokasiArsip).where(eq(lokasiArsip.id, lokasiId));

    revalidatePath("/admin/lokasi");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal menghapus lokasi arsip:", err);
    return NextResponse.json(
      {
        pesan:
          "Lokasi arsip tidak dapat dihapus karena masih terhubung dengan data lain.",
      },
      { status: 409 },
    );
  }
}
