import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminUnitView } from "@/components/admin-unit-view";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarUnitDenganStatistik } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Unit Kerja",
  description: "Kelola daftar unit kerja Arsip Kantor.",
};

export default async function AdminUnitPage() {
  const penggunaAktif = await wajibLogin();
  if (penggunaAktif.peran !== "ADMIN") {
    notFound();
  }

  const daftarUnit = await ambilDaftarUnitDenganStatistik();
  return <AdminUnitView daftarUnit={daftarUnit} />;
}
