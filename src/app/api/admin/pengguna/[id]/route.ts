import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pengguna, unit } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";

const ubahPenggunaSchema = z.object({
  peran: z.enum(["ADMIN", "MANAJER", "STAF"]),
  unitId: z.number().int().positive().nullable(),
});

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
      { pesan: "Anda tidak memiliki izin untuk mengubah pengguna." },
      { status: 404 },
    );
  }

  const { id } = await context.params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json(
      { pesan: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data pengguna tidak valid." },
      { status: 400 },
    );
  }

  const parsed = ubahPenggunaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { pesan: "Data pengguna tidak valid." },
      { status: 400 },
    );
  }

  const targetRows = await db
    .select()
    .from(pengguna)
    .where(eq(pengguna.id, targetId))
    .limit(1);

  const target = targetRows[0];
  if (!target) {
    return NextResponse.json(
      { pesan: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

  if (target.id === admin.id && target.peran !== parsed.data.peran) {
    return NextResponse.json(
      { pesan: "Akun tidak bisa mengubah peran dirinya sendiri." },
      { status: 400 },
    );
  }

  if (parsed.data.peran !== "ADMIN" && parsed.data.unitId === null) {
    return NextResponse.json(
      { pesan: "Unit kerja wajib dipilih untuk Manajer dan Staf." },
      { status: 400 },
    );
  }

  if (parsed.data.unitId !== null) {
    const unitAda = await db
      .select({ id: unit.id })
      .from(unit)
      .where(eq(unit.id, parsed.data.unitId))
      .limit(1);
    if (unitAda.length === 0) {
      return NextResponse.json(
        { pesan: "Unit kerja tidak ditemukan." },
        { status: 400 },
      );
    }
  }

  try {
    await db
      .update(pengguna)
      .set({
        peran: parsed.data.peran,
        unitId: parsed.data.unitId,
      })
      .where(eq(pengguna.id, target.id));

    revalidatePath("/admin/pengguna");
    revalidatePath("/dokumen/baru");
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("Gagal mengubah data pengguna:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan perubahan akun pengguna." },
      { status: 500 },
    );
  }
}
