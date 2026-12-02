import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DokumenDetailView } from "@/components/dokumen-detail-view";
import { bolehUbahDokumen } from "@/lib/akses";
import { wajibLogin } from "@/lib/auth";
import { ambilOriginPublik } from "@/lib/csrf";
import {
  ambilDaftarKriteria,
  ambilDaftarLokasiArsip,
  ambilDaftarPengguna,
  ambilDetailDokumenUntukPengguna,
  tandaiNotifikasiDibaca,
} from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Detail Dokumen",
  description:
    "Lihat pratinjau, data surat, riwayat versi, dan log aktivitas dokumen.",
};

export default async function DokumenDetailPage({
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

  let notifikasiBaruDibaca = false;
  if (detail.dokumen.penerimaId === penggunaAktif.id) {
    notifikasiBaruDibaca = await tandaiNotifikasiDibaca(
      penggunaAktif.id,
      dokId,
    );
  }

  const bolehUbah = bolehUbahDokumen(penggunaAktif, detail.dokumen);
  const headerList = await headers();
  const tautanQr = `${ambilOriginPublik(headerList)}/dokumen/${detail.dokumen.id}`;

  const [daftarPengguna, daftarKriteria, daftarLokasi] = bolehUbah
    ? await Promise.all([
        ambilDaftarPengguna(),
        ambilDaftarKriteria(),
        ambilDaftarLokasiArsip(),
      ])
    : [[], [], []];

  return (
    <Suspense
      fallback={
        <div className="h-64 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-6" />
      }
    >
      <DokumenDetailView
        dokumen={detail.dokumen}
        daftarVersi={detail.daftarVersi}
        daftarLog={detail.daftarLog}
        bolehUbah={bolehUbah}
        daftarPengguna={daftarPengguna}
        daftarKriteria={daftarKriteria}
        daftarLokasi={daftarLokasi}
        tautanQr={tautanQr}
        notifikasiBaruDibaca={notifikasiBaruDibaca}
      />
    </Suspense>
  );
}
