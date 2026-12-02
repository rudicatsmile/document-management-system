import type { Metadata } from "next";
import { NotifikasiView } from "@/components/notifikasi-view";
import { wajibLogin } from "@/lib/auth";
import { ambilDokumenPeringatanBerlaku } from "@/lib/dashboard-query";
import { ambilNotifikasiUntukPengguna } from "@/lib/dokumen-query";

export const metadata: Metadata = {
  title: "Notifikasi",
  description:
    "Daftar notifikasi surat masuk baru dan peringatan masa berlaku dokumen.",
};

export default async function NotifikasiPage() {
  const penggunaAktif = await wajibLogin();
  const [daftarNotifikasi, daftarPeringatanBerlaku] = await Promise.all([
    ambilNotifikasiUntukPengguna(penggunaAktif.id),
    ambilDokumenPeringatanBerlaku(penggunaAktif, 30),
  ]);
  return (
    <NotifikasiView
      daftarNotifikasi={daftarNotifikasi}
      daftarPeringatanBerlaku={daftarPeringatanBerlaku}
    />
  );
}
