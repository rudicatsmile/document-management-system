import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminKriteriaView } from "@/components/admin-kriteria-view";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarKriteriaDenganStatistik } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Kriteria Dokumen",
  description: "Kelola daftar kriteria pengelompokan arsip dokumen.",
};

export default async function AdminKriteriaPage() {
  const penggunaAktif = await wajibLogin();
  if (penggunaAktif.peran !== "ADMIN") {
    notFound();
  }

  const daftarKriteria = await ambilDaftarKriteriaDenganStatistik();
  return <AdminKriteriaView daftarKriteria={daftarKriteria} />;
}
