import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { kriteria } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { ambilDaftarKriteriaDenganStatistik } from "@/lib/dokumen-query";
import { kriteriaInputSchema } from "@/lib/kriteria-validation";

export async function GET() {
  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Halaman tidak ditemukan." },
      { status: 404 },
    );
  }

  const items = await ambilDaftarKriteriaDenganStatistik();
  return NextResponse.json({ items }, { status: 200 });
}

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Anda tidak memiliki izin untuk menambah kriteria dokumen." },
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
    .where(eq(kriteria.kode, parsed.data.kode))
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Kode kriteria sudah terdaftar.", field: "kode" },
      { status: 409 },
    );
  }

  try {
    const [inserted] = await db.insert(kriteria).values({
      kode: parsed.data.kode,
      nama: parsed.data.nama,
      deskripsi: parsed.data.deskripsi,
    });

    revalidatePath("/admin/kriteria");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json(
      { ok: true, id: inserted.insertId },
      { status: 201 },
    );
  } catch (err) {
    console.error("Gagal menambah kriteria dokumen:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan kriteria dokumen baru." },
      { status: 500 },
    );
  }
}
