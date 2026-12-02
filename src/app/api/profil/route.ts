import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pengguna } from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { profilNamaSchema } from "@/lib/profil-validation";

export async function PATCH(request: Request) {
  if (!verifikasiOriginPermintaan(request)) {
    return NextResponse.json({ pesan: "Permintaan ditolak." }, { status: 403 });
  }

  const user = await ambilPenggunaSesi();
  if (!user) {
    return NextResponse.json(
      { pesan: "Sesi Anda telah berakhir. Silakan masuk kembali." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { pesan: "Format data profil tidak valid." },
      { status: 400 },
    );
  }

  const parsed = profilNamaSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        pesan: first?.message ?? "Data profil tidak valid.",
        field: String(first?.path[0] ?? ""),
      },
      { status: 400 },
    );
  }

  try {
    await db
      .update(pengguna)
      .set({ namaLengkap: parsed.data.namaLengkap })
      .where(eq(pengguna.id, user.id));

    revalidatePath("/profil");
    revalidatePath("/dashboard");
    revalidatePath("/dokumen");
    revalidatePath("/admin/pengguna");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("[PROFIL] Gagal memperbarui nama lengkap:", err);
    return NextResponse.json(
      { pesan: "Gagal memperbarui profil, coba lagi." },
      { status: 500 },
    );
  }
}
