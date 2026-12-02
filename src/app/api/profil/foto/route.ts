import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pengguna } from "@/db/schema";
import { ambilPenggunaSesi, buatTagFotoProfil } from "@/lib/auth";
import { simpanFotoProfilPrivat } from "@/lib/avatar-storage";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import { bacaFilePenyimpanan, hapusFilePenyimpanan } from "@/lib/storage";

function revalidateSetelahUbahFoto(): void {
  revalidatePath("/profil");
  revalidatePath("/dashboard");
  revalidatePath("/dokumen");
  revalidatePath("/notifikasi");
  revalidatePath("/admin/pengguna");
}

export async function GET(request: Request) {
  const user = await ambilPenggunaSesi();
  if (!user) {
    return NextResponse.json(
      { pesan: "Sesi Anda telah berakhir." },
      { status: 401 },
    );
  }

  const url = new URL(request.url);
  const rawUserId = url.searchParams.get("userId");
  const targetId = rawUserId ? Number(rawUserId) : user.id;

  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json(
      { pesan: "Pengguna tidak ditemukan." },
      { status: 404 },
    );
  }

  const rows = await db
    .select({ fotoProfil: pengguna.fotoProfil })
    .from(pengguna)
    .where(eq(pengguna.id, targetId))
    .limit(1);

  const pathFoto = rows[0]?.fotoProfil;
  if (!pathFoto) {
    return NextResponse.json(
      { pesan: "Foto profil tidak ditemukan." },
      { status: 404 },
    );
  }

  try {
    const buffer = await bacaFilePenyimpanan(pathFoto);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[PROFIL] Gagal membaca file foto profil:", err);
    return NextResponse.json(
      { pesan: "Foto profil tidak ditemukan." },
      { status: 404 },
    );
  }
}

export async function POST(request: Request) {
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

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { pesan: "Format data unggahan foto tidak valid." },
      { status: 400 },
    );
  }

  const fileEntry = formData.get("foto");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return NextResponse.json(
      { pesan: "Pilih file foto terlebih dahulu." },
      { status: 400 },
    );
  }

  const simpan = await simpanFotoProfilPrivat(fileEntry);
  if (!simpan.ok) {
    return NextResponse.json({ pesan: simpan.pesan }, { status: 400 });
  }

  const currentRows = await db
    .select({ fotoProfil: pengguna.fotoProfil })
    .from(pengguna)
    .where(eq(pengguna.id, user.id))
    .limit(1);
  const fotoLama = currentRows[0]?.fotoProfil ?? null;

  try {
    await db
      .update(pengguna)
      .set({ fotoProfil: simpan.pathPenyimpanan })
      .where(eq(pengguna.id, user.id));
  } catch (err) {
    await hapusFilePenyimpanan(simpan.pathPenyimpanan);
    console.error("[PROFIL] Gagal menyimpan path foto ke database:", err);
    return NextResponse.json(
      { pesan: "Foto profil gagal disimpan, coba lagi." },
      { status: 500 },
    );
  }

  if (fotoLama && fotoLama !== simpan.pathPenyimpanan) {
    await hapusFilePenyimpanan(fotoLama);
  }

  revalidateSetelahUbahFoto();
  return NextResponse.json(
    { ok: true, fotoVersi: buatTagFotoProfil(simpan.pathPenyimpanan) },
    { status: 200 },
  );
}

export async function DELETE(request: Request) {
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

  const currentRows = await db
    .select({ fotoProfil: pengguna.fotoProfil })
    .from(pengguna)
    .where(eq(pengguna.id, user.id))
    .limit(1);
  const fotoLama = currentRows[0]?.fotoProfil ?? null;

  try {
    await db
      .update(pengguna)
      .set({ fotoProfil: null })
      .where(eq(pengguna.id, user.id));

    if (fotoLama) {
      await hapusFilePenyimpanan(fotoLama);
    }

    revalidateSetelahUbahFoto();
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("[PROFIL] Gagal menghapus foto profil:", err);
    return NextResponse.json(
      { pesan: "Foto profil gagal dihapus, coba lagi." },
      { status: 500 },
    );
  }
}
