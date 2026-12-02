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
import type { UnitStatItem } from "@/lib/types";
import { cekRelasiHapusUnit } from "@/lib/unit-validation";

function HapusUnitBody({
  unitTarget,
  onClose,
  onBerhasil,
}: {
  unitTarget: UnitStatItem;
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const pesanTerpakai = cekRelasiHapusUnit(
    unitTarget.jumlahPengguna,
    unitTarget.jumlahDokumen,
  );
  const [error, setError] = React.useState<string | null>(pesanTerpakai);
  const [sedangHapus, setSedangHapus] = React.useState(false);

  async function tanganiHapus() {
    if (pesanTerpakai) {
      setError(pesanTerpakai);
      return;
    }

    setError(null);
    setSedangHapus(true);
    try {
      const res = await fetch(`/api/admin/unit/${unitTarget.id}`, {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangHapus(false);

      if (!res.ok || !hasil.ok) {
        setError(hasil.pesan ?? "Gagal menghapus unit kerja.");
        return;
      }

      onClose();
      onBerhasil(`Unit kerja ${unitTarget.kode} berhasil dihapus.`);
      router.refresh();
    } catch {
      setSedangHapus(false);
      setError("Gagal menghapus unit kerja. Periksa koneksi Anda.");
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

      <p className="text-sm text-[var(--color-text-muted)]">
        Anda akan menghapus unit{" "}
        <span className="font-mono font-medium text-[var(--color-text)]">
          {unitTarget.kode}
        </span>{" "}
        ({unitTarget.nama}). Tindakan ini tidak dapat dibatalkan.
      </p>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={sedangHapus}
          onClick={onClose}
        >
          Batal
        </Button>
        <Button
          type="button"
          disabled={sedangHapus || Boolean(pesanTerpakai)}
          onClick={tanganiHapus}
        >
          {sedangHapus ? (
            <>
              <Loader2
                className="h-4 w-4 animate-spin"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Menghapus...</span>
            </>
          ) : (
            "Hapus Unit"
          )}
        </Button>
      </DialogFooter>
    </>
  );
}

export function HapusUnitDialog({
  unitTarget,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  unitTarget: UnitStatItem | null;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  if (!unitTarget) return null;

  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Unit Kerja</DialogTitle>
          <DialogDescription>
            Konfirmasi penghapusan data unit kerja.
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <HapusUnitBody
            key={unitTarget.id}
            unitTarget={unitTarget}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
