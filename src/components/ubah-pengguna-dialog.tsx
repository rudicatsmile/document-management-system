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
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { PenggunaItem, PeranPengguna, UnitItem } from "@/lib/types";

function UbahPenggunaFormBody({
  pengguna,
  penggunaAktifId,
  daftarUnit,
  onClose,
  onBerhasil,
}: {
  pengguna: PenggunaItem;
  penggunaAktifId: number;
  daftarUnit: UnitItem[];
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const [peran, setPeran] = React.useState<PeranPengguna>(pengguna.peran);
  const [unitId, setUnitId] = React.useState(
    pengguna.unitId ? String(pengguna.unitId) : "",
  );
  const [error, setError] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  const adalahDiriSendiri = pengguna.id === penggunaAktifId;

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (peran !== "ADMIN" && !unitId) {
      setError("Unit kerja wajib dipilih untuk Manajer dan Staf.");
      return;
    }

    setSedangSimpan(true);
    try {
      const res = await fetch(`/api/admin/pengguna/${pengguna.id}`, {
        method: "PATCH",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          peran,
          unitId: unitId ? Number(unitId) : null,
        }),
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        setError(hasil.pesan ?? "Gagal mengubah data pengguna.");
        return;
      }

      onClose();
      onBerhasil(`Peran dan unit untuk ${pengguna.namaLengkap} diperbarui.`);
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setError("Gagal menyimpan perubahan akun pengguna.");
    }
  }

  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="edit-peran">Peran</Label>
          <Select
            id="edit-peran"
            value={peran}
            disabled={adalahDiriSendiri || sedangSimpan}
            onChange={(e) => setPeran(e.target.value as PeranPengguna)}
          >
            <option value="STAF">Staf</option>
            <option value="MANAJER">Manajer</option>
            <option value="ADMIN">Admin</option>
          </Select>
          {adalahDiriSendiri && (
            <p className="text-xs text-[var(--color-text-muted)]">
              Akun tidak bisa mengubah peran dirinya sendiri.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-unit">
            Unit {peran === "ADMIN" ? "(Opsional)" : ""}
          </Label>
          <Select
            id="edit-unit"
            value={unitId}
            disabled={sedangSimpan}
            onChange={(e) => setUnitId(e.target.value)}
          >
            {peran === "ADMIN" && <option value="">Tanpa unit khusus</option>}
            {daftarUnit.map((u) => (
              <option key={u.id} value={u.id}>
                {u.kode} - {u.nama}
              </option>
            ))}
          </Select>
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
              "Simpan Perubahan"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function UbahPenggunaDialog({
  pengguna,
  penggunaAktifId,
  daftarUnit,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  pengguna: PenggunaItem | null;
  penggunaAktifId: number;
  daftarUnit: UnitItem[];
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  if (!pengguna) return null;

  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ubah Peran dan Unit</DialogTitle>
          <DialogDescription>
            {pengguna.namaLengkap} ({pengguna.email})
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <UbahPenggunaFormBody
            key={pengguna.id}
            pengguna={pengguna}
            penggunaAktifId={penggunaAktifId}
            daftarUnit={daftarUnit}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
