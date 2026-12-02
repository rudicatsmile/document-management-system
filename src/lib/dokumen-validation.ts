import { z } from "zod";
import type { JenisSurat } from "@/lib/types";
import { batasTanggalSuratMaks } from "@/lib/utils";

export const JENIS_DOKUMEN_VALUES = ["ARSIP", "MASUK", "KELUAR"] as const;

export const berlakuSampaiSchema = z
  .union([
    z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal berlaku tidak valid."),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

export const kodeMapSchema = z
  .string()
  .trim()
  .max(100, "Nomor map atau boks maksimal 100 karakter.")
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null));

export const metadataDokumenSchema = z.object({
  nomorSurat: z
    .string()
    .trim()
    .min(1, "Nomor surat wajib diisi.")
    .max(100, "Nomor surat maksimal 100 karakter."),
  tanggalSurat: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal surat tidak valid."),
  berlakuSampai: berlakuSampaiSchema,
  kodeMap: kodeMapSchema,
  pengirim: z
    .string()
    .trim()
    .min(1, "Pengirim wajib diisi.")
    .max(150, "Pengirim maksimal 150 karakter."),
  perihal: z
    .string()
    .trim()
    .min(1, "Perihal wajib diisi.")
    .max(255, "Perihal maksimal 255 karakter."),
});

/** Memvalidasi bahwa tanggal berlaku tidak mendahului tanggal terbit dokumen. */
export function validasiRentangBerlaku(
  tanggalSurat: string,
  berlakuSampai: string | null,
): string | null {
  if (!berlakuSampai || !tanggalSurat) {
    return null;
  }
  if (berlakuSampai < tanggalSurat) {
    return "Tanggal berlaku tidak boleh lebih awal dari tanggal dokumen.";
  }
  return null;
}

export interface MetadataFormErrors {
  kriteriaId?: string;
  nomorSurat?: string;
  tanggalSurat?: string;
  berlakuSampai?: string;
  kodeMap?: string;
  pengirim?: string;
  perihal?: string;
  penerimaId?: string;
}

export function validasiMetadataDokumenKlien(input: {
  jenis: JenisSurat;
  kriteriaId: string;
  nomorSurat: string;
  tanggalSurat: string;
  berlakuSampai: string;
  kodeMap?: string;
  pengirim: string;
  perihal: string;
  penerimaId: string;
}): MetadataFormErrors {
  const errors: MetadataFormErrors = {};
  if (!input.kriteriaId) {
    errors.kriteriaId = "Kriteria dokumen wajib dipilih.";
  }

  const parsed = metadataDokumenSchema.safeParse({
    nomorSurat: input.nomorSurat,
    tanggalSurat: input.tanggalSurat,
    berlakuSampai: input.berlakuSampai,
    kodeMap: input.kodeMap ?? "",
    pengirim: input.pengirim,
    perihal: input.perihal,
  });

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "") as keyof MetadataFormErrors;
      if (key && !errors[key]) {
        errors[key] =
          key === "tanggalSurat" && !input.tanggalSurat
            ? "Tanggal surat wajib diisi."
            : issue.message;
      }
    }
  } else {
    if (parsed.data.tanggalSurat > batasTanggalSuratMaks()) {
      errors.tanggalSurat = "Tanggal surat tidak boleh melebihi besok.";
    }
    const errBerlaku = validasiRentangBerlaku(
      parsed.data.tanggalSurat,
      parsed.data.berlakuSampai,
    );
    if (errBerlaku) {
      errors.berlakuSampai = errBerlaku;
    }
  }

  if (input.jenis === "MASUK" && !input.penerimaId) {
    errors.penerimaId = "Penerima wajib dipilih untuk surat masuk.";
  }

  return errors;
}
