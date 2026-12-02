import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  dokumen,
  dokumenVersi,
  kriteria,
  logAktivitas,
  lokasiArsip,
  notifikasi,
  pengguna,
  unit,
} from "@/db/schema";
import { ambilPenggunaSesi } from "@/lib/auth";
import { verifikasiOriginPermintaan } from "@/lib/csrf";
import {
  metadataDokumenSchema,
  validasiRentangBerlaku,
} from "@/lib/dokumen-validation";
import { ambilIpDariRequest } from "@/lib/ip";
import { periksaRateLimitUnggah } from "@/lib/rate-limit";
import { hapusFilePenyimpanan, simpanFilePrivat } from "@/lib/storage";
import { batasTanggalSuratMaks } from "@/lib/utils";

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

  if (!periksaRateLimitUnggah(user.id)) {
    return NextResponse.json(
      {
        pesan:
          "Terlalu banyak unggahan dalam waktu singkat. Coba beberapa saat lagi.",
      },
      { status: 429 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { pesan: "Format data unggahan tidak valid." },
      { status: 400 },
    );
  }

  const rawJenis = String(formData.get("jenis") ?? "");
  if (rawJenis !== "MASUK" && rawJenis !== "KELUAR" && rawJenis !== "ARSIP") {
    return NextResponse.json(
      { pesan: "Jenis dokumen harus Masuk, Keluar, atau Arsip Tetap." },
      { status: 400 },
    );
  }

  const rawKriteria = String(formData.get("kriteriaId") ?? "").trim();
  const kriteriaIdFinal = Number(rawKriteria);
  if (!Number.isInteger(kriteriaIdFinal) || kriteriaIdFinal <= 0) {
    return NextResponse.json(
      {
        pesan: "Kriteria dokumen wajib dipilih.",
        fieldErrors: { kriteriaId: "Kriteria dokumen wajib dipilih." },
      },
      { status: 400 },
    );
  }

  const kriteriaAda = await db
    .select({ id: kriteria.id })
    .from(kriteria)
    .where(eq(kriteria.id, kriteriaIdFinal))
    .limit(1);

  if (kriteriaAda.length === 0) {
    return NextResponse.json(
      {
        pesan: "Kriteria dokumen tidak ditemukan.",
        fieldErrors: { kriteriaId: "Kriteria dokumen tidak valid." },
      },
      { status: 400 },
    );
  }

  const parsedMeta = metadataDokumenSchema.safeParse({
    nomorSurat: String(formData.get("nomorSurat") ?? ""),
    tanggalSurat: String(formData.get("tanggalSurat") ?? ""),
    berlakuSampai: String(formData.get("berlakuSampai") ?? ""),
    kodeMap: String(formData.get("kodeMap") ?? ""),
    pengirim: String(formData.get("pengirim") ?? ""),
    perihal: String(formData.get("perihal") ?? ""),
  });

  if (!parsedMeta.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsedMeta.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { pesan: "Periksa kembali isian formulir dokumen.", fieldErrors },
      { status: 400 },
    );
  }

  if (parsedMeta.data.tanggalSurat > batasTanggalSuratMaks()) {
    return NextResponse.json(
      {
        pesan: "Tanggal surat tidak boleh lebih dari hari ini ditambah 1 hari.",
        fieldErrors: {
          tanggalSurat: "Tanggal surat tidak boleh melebihi besok.",
        },
      },
      { status: 400 },
    );
  }

  const errBerlaku = validasiRentangBerlaku(
    parsedMeta.data.tanggalSurat,
    parsedMeta.data.berlakuSampai,
  );
  if (errBerlaku) {
    return NextResponse.json(
      { pesan: errBerlaku, fieldErrors: { berlakuSampai: errBerlaku } },
      { status: 400 },
    );
  }

  const unitIdDiminta = Number(formData.get("unitId"));
  const unitIdFinal =
    user.peran === "ADMIN" ? unitIdDiminta : (user.unitId ?? 0);

  if (!Number.isInteger(unitIdFinal) || unitIdFinal <= 0) {
    return NextResponse.json(
      {
        pesan: "Unit kerja wajib dipilih.",
        fieldErrors: { unitId: "Unit kerja wajib dipilih." },
      },
      { status: 400 },
    );
  }

  const unitAda = await db
    .select({ id: unit.id })
    .from(unit)
    .where(eq(unit.id, unitIdFinal))
    .limit(1);

  if (unitAda.length === 0) {
    return NextResponse.json(
      {
        pesan: "Unit kerja tidak ditemukan.",
        fieldErrors: { unitId: "Unit kerja tidak valid." },
      },
      { status: 400 },
    );
  }

  const rawLokasi = String(formData.get("lokasiId") ?? "").trim();
  let lokasiIdFinal: number | null = null;
  if (rawLokasi) {
    const parsedLokasiId = Number(rawLokasi);
    if (!Number.isInteger(parsedLokasiId) || parsedLokasiId <= 0) {
      return NextResponse.json(
        {
          pesan: "Lokasi arsip tidak valid.",
          fieldErrors: { lokasiId: "Lokasi arsip tidak valid." },
        },
        { status: 400 },
      );
    }
    const lokasiAda = await db
      .select({ id: lokasiArsip.id })
      .from(lokasiArsip)
      .where(eq(lokasiArsip.id, parsedLokasiId))
      .limit(1);
    if (lokasiAda.length === 0) {
      return NextResponse.json(
        {
          pesan: "Lokasi arsip tidak ditemukan.",
          fieldErrors: { lokasiId: "Lokasi arsip tidak ditemukan." },
        },
        { status: 400 },
      );
    }
    lokasiIdFinal = parsedLokasiId;
  }

  const rawPenerima = String(formData.get("penerimaId") ?? "").trim();
  let penerimaIdFinal: number | null = null;
  if (rawPenerima) {
    const parsedId = Number(rawPenerima);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return NextResponse.json(
        {
          pesan: "Penerima tidak valid.",
          fieldErrors: { penerimaId: "Penerima tidak valid." },
        },
        { status: 400 },
      );
    }
    const penerimaAda = await db
      .select({ id: pengguna.id })
      .from(pengguna)
      .where(eq(pengguna.id, parsedId))
      .limit(1);
    if (penerimaAda.length === 0) {
      return NextResponse.json(
        {
          pesan: "Penerima tidak ditemukan.",
          fieldErrors: { penerimaId: "Penerima tidak ditemukan." },
        },
        { status: 400 },
      );
    }
    penerimaIdFinal = parsedId;
  }

  if (rawJenis === "MASUK" && penerimaIdFinal === null) {
    return NextResponse.json(
      {
        pesan: "Penerima wajib dipilih untuk surat masuk.",
        fieldErrors: {
          penerimaId: "Penerima wajib dipilih untuk surat masuk.",
        },
      },
      { status: 400 },
    );
  }

  const duplikat = await db
    .select({ id: dokumen.id })
    .from(dokumen)
    .where(eq(dokumen.nomorSurat, parsedMeta.data.nomorSurat))
    .limit(1);

  if (duplikat.length > 0) {
    const msg =
      "Nomor surat sudah terdaftar. Gunakan nomor lain atau periksa dokumen yang ada.";
    return NextResponse.json(
      { pesan: msg, fieldErrors: { nomorSurat: msg } },
      { status: 409 },
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return NextResponse.json(
      {
        pesan: "Pilih file dokumen terlebih dahulu.",
        fieldErrors: { file: "Pilih file dokumen terlebih dahulu." },
      },
      { status: 400 },
    );
  }

  const simpanFile = await simpanFilePrivat(fileEntry);
  if (!simpanFile.ok) {
    return NextResponse.json(
      { pesan: simpanFile.pesan, fieldErrors: { file: simpanFile.pesan } },
      { status: 400 },
    );
  }

  const ipAddress = ambilIpDariRequest(request);

  try {
    const dokumenId = await db.transaction(async (tx) => {
      const [insertedDok] = await tx.insert(dokumen).values({
        jenis: rawJenis,
        kriteriaId: kriteriaIdFinal,
        nomorSurat: parsedMeta.data.nomorSurat,
        tanggalSurat: parsedMeta.data.tanggalSurat,
        berlakuSampai: parsedMeta.data.berlakuSampai,
        pengirim: parsedMeta.data.pengirim,
        perihal: parsedMeta.data.perihal,
        unitId: unitIdFinal,
        lokasiId: lokasiIdFinal,
        kodeMap: parsedMeta.data.kodeMap,
        pengunggahId: user.id,
        penerimaId: penerimaIdFinal,
      });

      const dokId = insertedDok.insertId;

      await tx.insert(dokumenVersi).values({
        dokumenId: dokId,
        versiKe: 1,
        namaFileAsli: simpanFile.data.namaFileAsli,
        pathPenyimpanan: simpanFile.data.pathPenyimpanan,
        tipeMime: simpanFile.data.tipeMime,
        ukuranByte: simpanFile.data.ukuranByte,
        sha256: simpanFile.data.sha256,
        catatan: "Unggahan pertama dokumen",
        statusOcr: "MENUNGGU",
        diunggahOleh: user.id,
      });

      await tx.insert(logAktivitas).values({
        penggunaId: user.id,
        dokumenId: dokId,
        aksi: "UNGGAH",
        ipAddress,
      });

      if (rawJenis === "MASUK" && penerimaIdFinal !== null) {
        const pesanMentah = `Surat masuk baru: ${parsedMeta.data.perihal} dari ${parsedMeta.data.pengirim} (No. ${parsedMeta.data.nomorSurat})`;
        const pesan =
          pesanMentah.length > 255
            ? `${pesanMentah.slice(0, 252)}...`
            : pesanMentah;
        await tx.insert(notifikasi).values({
          penerimaId: penerimaIdFinal,
          dokumenId: dokId,
          pesan,
        });
      }

      return dokId;
    });

    revalidatePath("/dashboard");
    revalidatePath("/dokumen");
    revalidatePath("/notifikasi");
    revalidatePath("/admin/log");
    revalidatePath("/admin/kriteria");
    revalidatePath("/admin/lokasi");
    revalidatePath("/admin/unit");

    return NextResponse.json({ ok: true, id: dokumenId }, { status: 201 });
  } catch (err) {
    await hapusFilePenyimpanan(simpanFile.data.pathPenyimpanan);
    console.error("Gagal menyimpan dokumen ke database:", err);
    return NextResponse.json(
      { pesan: "Dokumen gagal disimpan, coba lagi" },
      { status: 500 },
    );
  }
}
