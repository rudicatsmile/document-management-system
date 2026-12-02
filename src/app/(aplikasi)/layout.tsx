import { AppNavbar } from "@/components/app-navbar";
import { wajibLogin } from "@/lib/auth";
import { hitungNotifikasiBelumDibaca } from "@/lib/dokumen-query";

export const dynamic = "force-dynamic";

export default async function AplikasiLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const penggunaAktif = await wajibLogin();
  const jumlahNotifikasiBelumDibaca = await hitungNotifikasiBelumDibaca(
    penggunaAktif.id,
  );

  return (
    <div className="min-h-screen bg-[var(--color-surface)]">
      <AppNavbar
        penggunaAktif={penggunaAktif}
        jumlahNotifikasiBelumDibaca={jumlahNotifikasiBelumDibaca}
      />
      <main className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-24 md:px-8 md:py-8 print:pb-6">
        {children}
      </main>
    </div>
  );
}
