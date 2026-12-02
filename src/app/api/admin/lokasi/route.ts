import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lokasiArsip } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { ambilDaftarLokasiDenganStatistik } from "@/lib/dokumen-query";
import { lokasiInputSchema } from "@/lib/lokasi-validation";

export async function GET() {
  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Halaman tidak ditemukan." },
      { status: 404 },
    );
  }

  const items = await ambilDaftarLokasiDenganStatistik();
  return NextResponse.json({ items }, { status: 200 });
}

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Anda tidak memiliki izin untuk menambah lokasi arsip." },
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
    .where(eq(lokasiArsip.kode, parsed.data.kode))
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Kode lokasi sudah terdaftar.", field: "kode" },
      { status: 409 },
    );
  }

  try {
    const [inserted] = await db.insert(lokasiArsip).values({
      kode: parsed.data.kode,
      nama: parsed.data.nama,
      ruangan: parsed.data.ruangan,
      keterangan: parsed.data.keterangan,
    });

    revalidatePath("/admin/lokasi");
    revalidatePath("/dokumen");
    revalidatePath("/dokumen/baru");

    return NextResponse.json(
      { ok: true, id: inserted.insertId },
      { status: 201 },
    );
  } catch (err) {
    console.error("Gagal menambah lokasi arsip:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan lokasi arsip baru." },
      { status: 500 },
    );
  }
}
