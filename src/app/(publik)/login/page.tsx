import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { ambilPenggunaSesi } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke sistem arsip surat masuk dan surat keluar",
};

export default async function LoginPage() {
  const pengguna = await ambilPenggunaSesi();
  if (pengguna) {
    redirect("/dashboard");
  }
  return <LoginForm />;
}
