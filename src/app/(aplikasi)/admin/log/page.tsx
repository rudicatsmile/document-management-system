import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminLogView } from "@/components/admin-log-view";
import { wajibLogin } from "@/lib/auth";
import { ambilLogAktivitasGlobal } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Log Aktivitas",
  description: "Daftar log aktivitas seluruh dokumen Arsip Kantor.",
};

export default async function AdminLogPage() {
  const penggunaAktif = await wajibLogin();
  if (penggunaAktif.peran !== "ADMIN") {
    notFound();
  }

  const daftarLog = await ambilLogAktivitasGlobal();
  return <AdminLogView daftarLog={daftarLog} />;
}
