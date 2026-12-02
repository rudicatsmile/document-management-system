import type { Metadata } from "next";
import { DokumenBaruForm } from "@/components/dokumen-baru-form";
import { wajibLogin } from "@/lib/auth";
import {
  ambilDaftarKriteria,
  ambilDaftarLokasiArsip,
  ambilDaftarPengguna,
  ambilDaftarUnit,
} from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Unggah Dokumen Baru",
  description:
    "Simpan surat masuk, surat keluar, atau arsip dokumen kantor berdasarkan kriteria.",
};

export default async function DokumenBaruPage() {
  const penggunaAktif = await wajibLogin();
  const [daftarUnit, daftarKriteria, daftarLokasi, daftarPengguna] =
    await Promise.all([
      ambilDaftarUnit(),
      ambilDaftarKriteria(),
      ambilDaftarLokasiArsip(),
      ambilDaftarPengguna(),
    ]);

  return (
    <DokumenBaruForm
      penggunaAktif={penggunaAktif}
      daftarUnit={daftarUnit}
      daftarKriteria={daftarKriteria}
      daftarLokasi={daftarLokasi}
      daftarPengguna={daftarPengguna}
    />
  );
}
