import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminLokasiView } from "@/components/admin-lokasi-view";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarLokasiDenganStatistik } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Lokasi Arsip Fisik",
  description: "Kelola daftar lemari, rak, dan ruangan penyimpanan arsip fisik.",
};

export default async function AdminLokasiPage() {
  const penggunaAktif = await wajibLogin();
  if (penggunaAktif.peran !== "ADMIN") {
    notFound();
  }

  const daftarLokasi = await ambilDaftarLokasiDenganStatistik();
  return <AdminLokasiView daftarLokasi={daftarLokasi} />;
}
