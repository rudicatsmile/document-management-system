import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { and, count, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { dokumen, pengguna, unit } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { cekRelasiHapusUnit, unitInputSchema } from "@/lib/unit-validation";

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
      { pesan: "Anda tidak memiliki izin untuk mengubah unit kerja." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const unitId = Number(id);
  if (!Number.isInteger(unitId) || unitId <= 0) {
    return NextResponse.json(
      { pesan: "Unit kerja tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(unit)
    .where(eq(unit.id, unitId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Unit kerja tidak ditemukan." },
      { status: 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data unit tidak valid." },
      { status: 400 },
    );
  }

  const parsed = unitInputSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Data unit kerja tidak valid.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  const duplikat = await db
    .select({ id: unit.id })
    .from(unit)
    .where(and(eq(unit.kode, parsed.data.kode), ne(unit.id, unitId)))
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Kode unit sudah terdaftar.", field: "kode" },
      { status: 409 },
    );
  }

  try {
    await db
      .update(unit)
      .set({
        kode: parsed.data.kode,
        nama: parsed.data.nama,
      })
      .where(eq(unit.id, unitId));

    revalidatePath("/admin/unit");
    revalidatePath("/admin/pengguna");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal mengubah unit kerja:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan perubahan unit kerja." },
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
      { pesan: "Anda tidak memiliki izin untuk menghapus unit kerja." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const unitId = Number(id);
  if (!Number.isInteger(unitId) || unitId <= 0) {
    return NextResponse.json(
      { pesan: "Unit kerja tidak ditemukan." },
      { status: 404 },
    );
  }

  const existing = await db
    .select()
    .from(unit)
    .where(eq(unit.id, unitId))
    .limit(1);

  if (existing.length === 0) {
    return NextResponse.json(
      { pesan: "Unit kerja tidak ditemukan." },
      { status: 404 },
    );
  }

  const [penggunaRows, dokumenRows] = await Promise.all([
    db
      .select({ total: count() })
      .from(pengguna)
      .where(eq(pengguna.unitId, unitId)),
    db
      .select({ total: count() })
      .from(dokumen)
      .where(eq(dokumen.unitId, unitId)),
  ]);

  const jumlahPengguna = Number(penggunaRows[0]?.total ?? 0);
  const jumlahDokumen = Number(dokumenRows[0]?.total ?? 0);
  const pesanBlokir = cekRelasiHapusUnit(jumlahPengguna, jumlahDokumen);

  if (pesanBlokir) {
    return NextResponse.json({ pesan: pesanBlokir }, { status: 409 });
  }

  try {
    await db.delete(unit).where(eq(unit.id, unitId));

    revalidatePath("/admin/unit");
    revalidatePath("/admin/pengguna");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal menghapus unit kerja:", err);
    return NextResponse.json(
      {
        pesan:
          "Unit kerja tidak dapat dihapus karena masih terhubung dengan data lain.",
      },
      { status: 409 },
    );
  }
}
