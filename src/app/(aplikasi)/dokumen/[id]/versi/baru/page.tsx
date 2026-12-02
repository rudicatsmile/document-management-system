import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VersiBaruForm } from "@/components/versi-baru-form";
import { bolehUbahDokumen } from "@/lib/akses";
import { wajibLogin } from "@/lib/auth";
import { ambilDetailDokumenUntukPengguna } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Unggah Versi Baru",
  description: "Unggah file versi terbaru untuk dokumen arsip.",
};

export default async function VersiBaruPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const penggunaAktif = await wajibLogin();
  const { id } = await params;
  const dokId = Number(id);

  const detail = await ambilDetailDokumenUntukPengguna(penggunaAktif, dokId);
  if (!detail || !bolehUbahDokumen(penggunaAktif, detail.dokumen)) {
    notFound();
  }

  return <VersiBaruForm dokumen={detail.dokumen} />;
}
