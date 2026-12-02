import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { pengguna, unit } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";

const tambahPenggunaSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email wajib diisi.")
    .email("Format email tidak valid.")
    .max(190, "Email maksimal 190 karakter."),
  namaLengkap: z
    .string()
    .trim()
    .min(1, "Nama lengkap wajib diisi.")
    .max(120, "Nama lengkap maksimal 120 karakter."),
  kataSandi: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter serta memuat huruf dan angka.")
    .refine(
      (val) => /[A-Za-z]/.test(val) && /[0-9]/.test(val),
      "Kata sandi minimal 8 karakter serta memuat huruf dan angka.",
    ),
  peran: z.enum(["ADMIN", "MANAJER", "STAF"]),
  unitId: z.number().int().positive().nullable(),
});

export async function POST(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const admin = await ambilPenggunaSesi();
  if (!admin || admin.peran !== "ADMIN") {
    return NextResponse.json(
      { pesan: "Anda tidak memiliki izin untuk menambah pengguna." },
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

  const parsed = tambahPenggunaSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Data pengguna tidak valid.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  if (parsed.data.peran !== "ADMIN" && parsed.data.unitId === null) {
    return NextResponse.json(
      {
        pesan: "Unit kerja wajib dipilih untuk Manajer dan Staf.",
        field: "unitId",
      },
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
        { pesan: "Unit kerja tidak ditemukan.", field: "unitId" },
        { status: 400 },
      );
    }
  }

  const emailLower = parsed.data.email.toLowerCase();
  const duplikat = await db
    .select({ id: pengguna.id })
    .from(pengguna)
    .where(eq(pengguna.email, emailLower))
    .limit(1);

  if (duplikat.length > 0) {
    return NextResponse.json(
      { pesan: "Email sudah terdaftar", field: "email" },
      { status: 409 },
    );
  }

  try {
    const hash = await bcrypt.hash(parsed.data.kataSandi, 12);
    await db.insert(pengguna).values({
      email: emailLower,
      namaLengkap: parsed.data.namaLengkap,
      kataSandiHash: hash,
      peran: parsed.data.peran,
      unitId: parsed.data.unitId,
    });

    revalidatePath("/admin/pengguna");
    revalidatePath("/dokumen/baru");
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("Gagal menambah pengguna:", err);
    return NextResponse.json(
      { pesan: "Gagal menyimpan akun pengguna baru." },
      { status: 500 },
    );
  }
}
