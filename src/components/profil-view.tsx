import { ProfilFotoCard } from "@/components/profil-foto-card";
import { ProfilKataSandiForm } from "@/components/profil-kata-sandi-form";
import { ProfilNamaForm } from "@/components/profil-nama-form";
import type { PenggunaItem } from "@/lib/types";

export function ProfilView({ pengguna }: { pengguna: PenggunaItem }) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="h1-page">Profil Saya</h1>
        <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
          Kelola foto profil, nama tampilan akun, serta keamanan kata sandi
          Anda.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProfilFotoCard pengguna={pengguna} />
        </div>
        <div className="space-y-6 lg:col-span-7">
          <ProfilNamaForm pengguna={pengguna} />
          <ProfilKataSandiForm />
        </div>
      </div>
    </div>
  );
}
