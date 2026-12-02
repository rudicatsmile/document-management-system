import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { LabelQrPrintView } from "@/components/label-qr-print-view";
import { wajibLogin } from "@/lib/auth";
import { ambilOriginPublik } from "@/lib/csrf";
import { ambilDetailDokumenUntukPengguna } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Cetak Label QR",
  description: "Cetak label QR Code untuk arsip fisik dokumen.",
};

export default async function DokumenLabelQrPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const penggunaAktif = await wajibLogin();
  const { id } = await params;
  const dokId = Number(id);

  const detail = await ambilDetailDokumenUntukPengguna(penggunaAktif, dokId);
  if (!detail) {
    notFound();
  }

  const headerList = await headers();
  const tautanQr = `${ambilOriginPublik(headerList)}/dokumen/${detail.dokumen.id}`;

  return <LabelQrPrintView dokumen={detail.dokumen} tautanQr={tautanQr} />;
}
