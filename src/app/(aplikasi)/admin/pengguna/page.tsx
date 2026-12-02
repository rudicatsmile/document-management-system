import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPenggunaView } from "@/components/admin-pengguna-view";
import { wajibLogin } from "@/lib/auth";
import { ambilDaftarPengguna, ambilDaftarUnit } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Kelola Pengguna",
  description: "Kelola akun pengguna, peran, dan unit kerja Arsip Kantor.",
};

export default async function AdminPenggunaPage() {
  const penggunaAktif = await wajibLogin();
  if (penggunaAktif.peran !== "ADMIN") {
    notFound();
  }

  const [daftarPengguna, daftarUnit] = await Promise.all([
    ambilDaftarPengguna(),
    ambilDaftarUnit(),
  ]);

  return (
    <AdminPenggunaView
      penggunaAktifId={penggunaAktif.id}
      daftarPengguna={daftarPengguna}
      daftarUnit={daftarUnit}
    />
  );
}
