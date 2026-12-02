"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UbahSuratFormBody } from "@/components/ubah-surat-form-body";
import type {
  DokumenItem,
  KriteriaItem,
  LokasiArsipItem,
  PenggunaItem,
} from "@/lib/types";

export function UbahSuratDialog({
  dokumen,
  daftarPengguna,
  daftarKriteria,
  daftarLokasi,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  dokumen: DokumenItem;
  daftarPengguna: PenggunaItem[];
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: () => void;
}) {
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ubah Data Dokumen</DialogTitle>
          <DialogDescription>
            Perubahan data dokumen akan tercatat di log aktivitas dokumen.
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <UbahSuratFormBody
            key={dokumen.id}
            dokumen={dokumen}
            daftarPengguna={daftarPengguna}
            daftarKriteria={daftarKriteria}
            daftarLokasi={daftarLokasi}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
