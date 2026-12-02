import type { Metadata } from "next";
import { ProfilView } from "@/components/profil-view";
import { wajibLogin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profil Saya",
  description: "Kelola foto profil dan kata sandi akun Arsip Kantor.",
};

export default async function ProfilPage() {
  const penggunaAktif = await wajibLogin();
  return <ProfilView pengguna={penggunaAktif} />;
}
