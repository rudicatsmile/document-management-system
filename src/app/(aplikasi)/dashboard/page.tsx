import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard-view";
import { wajibLogin } from "@/lib/auth";
import { ambilRingkasanDashboard } from "@/lib/dashboard-query";

export const metadata: Metadata = {
  title: "Dashboard Arsip",
  description: "Ringkasan jumlah arsip dokumen dan peringatan masa berlaku.",
};

export default async function DashboardPage() {
  const penggunaAktif = await wajibLogin();
  const ringkasan = await ambilRingkasanDashboard(penggunaAktif);
  return <DashboardView penggunaAktif={penggunaAktif} ringkasan={ringkasan} />;
}
