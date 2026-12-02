"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { PeranPengguna, UnitItem } from "@/lib/types";

interface TambahUserErrors {
  email?: string;
  namaLengkap?: string;
  kataSandi?: string;
  unitId?: string;
  umum?: string;
}

function TambahPenggunaFormBody({
  daftarUnit,
  onClose,
  onBerhasil,
}: {
  daftarUnit: UnitItem[];
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [namaLengkap, setNamaLengkap] = React.useState("");
  const [kataSandi, setKataSandi] = React.useState("");
  const [peran, setPeran] = React.useState<PeranPengguna>("STAF");
  const [unitId, setUnitId] = React.useState(String(daftarUnit[0]?.id ?? ""));
  const [errors, setErrors] = React.useState<TambahUserErrors>({});
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: TambahUserErrors = {};

    const emailTrim = email.trim();
    if (!emailTrim) next.email = "Email wajib diisi.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim))
      next.email = "Format email tidak valid.";
    else if (emailTrim.length > 190)
      next.email = "Email maksimal 190 karakter.";

    const namaTrim = namaLengkap.trim();
    if (!namaTrim) next.namaLengkap = "Nama lengkap wajib diisi.";
    else if (namaTrim.length > 120)
      next.namaLengkap = "Nama lengkap maksimal 120 karakter.";

    if (
      kataSandi.length < 8 ||
      !/[A-Za-z]/.test(kataSandi) ||
      !/[0-9]/.test(kataSandi)
    ) {
      next.kataSandi =
        "Kata sandi minimal 8 karakter serta memuat huruf dan angka.";
    }

    if (peran !== "ADMIN" && !unitId) {
      next.unitId = "Unit kerja wajib dipilih untuk Manajer dan Staf.";
    }

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const res = await fetch("/api/admin/pengguna", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailTrim,
          namaLengkap: namaTrim,
          kataSandi,
          peran,
          unitId: unitId ? Number(unitId) : null,
        }),
      });
      const hasil = (await res.json()) as {
        ok?: boolean;
        pesan?: string;
        field?: string;
      };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        setErrors({
          ...(hasil.field === "email" ? { email: hasil.pesan } : {}),
          ...(hasil.field === "unitId" ? { unitId: hasil.pesan } : {}),
          umum: hasil.pesan ?? "Gagal menambah pengguna.",
        });
        return;
      }

      onClose();
      onBerhasil(`Akun ${namaTrim} berhasil ditambahkan.`);
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrors({ umum: "Gagal menyimpan akun pengguna baru." });
    }
  }

  return (
    <>
      {errors.umum && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{errors.umum}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="tambah-email">Email</Label>
          <Input
            id="tambah-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@arsip.test"
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "tambah-email-err" : undefined}
          />
          {errors.email && (
            <p id="tambah-email-err" className="text-sm text-[var(--color-error)]">
              {errors.email}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tambah-nama">Nama Lengkap</Label>
          <Input
            id="tambah-nama"
            value={namaLengkap}
            onChange={(e) => setNamaLengkap(e.target.value)}
            placeholder="Contoh: Bambang Wijaya"
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.namaLengkap)}
            aria-describedby={
              errors.namaLengkap ? "tambah-nama-err" : undefined
            }
          />
          {errors.namaLengkap && (
            <p id="tambah-nama-err" className="text-sm text-[var(--color-error)]">
              {errors.namaLengkap}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tambah-sandi">Kata Sandi Awal</Label>
          <Input
            id="tambah-sandi"
            type="password"
            value={kataSandi}
            onChange={(e) => setKataSandi(e.target.value)}
            placeholder="Minimal 8 karakter (huruf dan angka)"
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.kataSandi)}
            aria-describedby={
              errors.kataSandi ? "tambah-sandi-err" : undefined
            }
          />
          {errors.kataSandi && (
            <p id="tambah-sandi-err" className="text-sm text-[var(--color-error)]">
              {errors.kataSandi}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="tambah-peran">Peran</Label>
            <Select
              id="tambah-peran"
              value={peran}
              onChange={(e) => setPeran(e.target.value as PeranPengguna)}
              disabled={sedangSimpan}
            >
              <option value="STAF">Staf</option>
              <option value="MANAJER">Manajer</option>
              <option value="ADMIN">Admin</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tambah-unit">
              Unit {peran === "ADMIN" ? "(Opsional)" : ""}
            </Label>
            <Select
              id="tambah-unit"
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              disabled={sedangSimpan}
              aria-invalid={Boolean(errors.unitId)}
              aria-describedby={errors.unitId ? "tambah-unit-err" : undefined}
            >
              {peran === "ADMIN" && <option value="">Tanpa unit khusus</option>}
              {daftarUnit.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.kode} - {u.nama}
                </option>
              ))}
            </Select>
            {errors.unitId && (
              <p id="tambah-unit-err" className="text-sm text-[var(--color-error)]">
                {errors.unitId}
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={sedangSimpan}
            onClick={onClose}
          >
            Batal
          </Button>
          <Button type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Menyimpan...</span>
              </>
            ) : (
              "Simpan Akun"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function TambahPenggunaDialog({
  daftarUnit,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  daftarUnit: UnitItem[];
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Pengguna</DialogTitle>
          <DialogDescription>
            Buat akun pengguna baru dan tetapkan peran serta unit kerjanya.
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <TambahPenggunaFormBody
            daftarUnit={daftarUnit}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
