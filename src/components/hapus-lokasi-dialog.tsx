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
import { cekRelasiHapusLokasi } from "@/lib/lokasi-validation";
import type { LokasiArsipStatItem } from "@/lib/types";

function HapusLokasiBody({
  lokasiTarget,
  onClose,
  onBerhasil,
}: {
  lokasiTarget: LokasiArsipStatItem;
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const pesanTerpakai = cekRelasiHapusLokasi(lokasiTarget.jumlahDokumen);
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
      const res = await fetch(`/api/admin/lokasi/${lokasiTarget.id}`, {
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangHapus(false);

      if (!res.ok || !hasil.ok) {
        setError(hasil.pesan ?? "Gagal menghapus lokasi arsip.");
        return;
      }

      onClose();
      onBerhasil(`Lokasi arsip ${lokasiTarget.kode} berhasil dihapus.`);
      router.refresh();
    } catch {
      setSedangHapus(false);
      setError("Gagal menghapus lokasi arsip. Periksa koneksi Anda.");
    }
  }

  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <p className="text-sm text-[var(--color-text-muted)]">
        Anda akan menghapus lokasi{" "}
        <span className="font-mono font-medium text-[var(--color-text)]">
          {lokasiTarget.kode}
        </span>{" "}
        ({lokasiTarget.nama}). Tindakan ini tidak dapat dibatalkan.
      </p>

      <DialogFooter className="pt-2">
        <Button type="button" variant="outline" disabled={sedangHapus} onClick={onClose}>
          Batal
        </Button>
        <Button
          type="button"
          disabled={sedangHapus || Boolean(pesanTerpakai)}
          onClick={tanganiHapus}
        >
          {sedangHapus ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
              <span>Menghapus...</span>
            </>
          ) : (
            "Hapus Lokasi"
          )}
        </Button>
      </DialogFooter>
    </>
  );
}

export function HapusLokasiDialog({
  lokasiTarget,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  lokasiTarget: LokasiArsipStatItem | null;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Hapus Lokasi Arsip</DialogTitle>
          <DialogDescription>
            Lokasi hanya dapat dihapus apabila belum digunakan oleh dokumen apa
            pun.
          </DialogDescription>
        </DialogHeader>
        {terbuka && lokasiTarget && (
          <HapusLokasiBody
            key={lokasiTarget.id}
            lokasiTarget={lokasiTarget}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
