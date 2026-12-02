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
import {
  lokasiInputSchema,
  normalisasiKodeLokasi,
} from "@/lib/lokasi-validation";
import type { LokasiArsipStatItem } from "@/lib/types";

interface LokasiErrors {
  kode?: string;
  nama?: string;
  ruangan?: string;
  keterangan?: string;
}

function LokasiFormBody({
  lokasiEdit,
  onClose,
  onBerhasil,
}: {
  lokasiEdit: LokasiArsipStatItem | null;
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const isEdit = lokasiEdit !== null;
  const [kode, setKode] = React.useState(lokasiEdit?.kode ?? "");
  const [nama, setNama] = React.useState(lokasiEdit?.nama ?? "");
  const [ruangan, setRuangan] = React.useState(lokasiEdit?.ruangan ?? "");
  const [keterangan, setKeterangan] = React.useState(
    lokasiEdit?.keterangan ?? "",
  );
  const [fieldErrors, setFieldErrors] = React.useState<LokasiErrors>({});
  const [errorUmum, setErrorUmum] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorUmum(null);
    setFieldErrors({});

    const parsed = lokasiInputSchema.safeParse({
      kode,
      nama,
      ruangan,
      keterangan,
    });
    if (!parsed.success) {
      const next: LokasiErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "") as keyof LokasiErrors;
        if (key && !next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const url = isEdit
        ? `/api/admin/lokasi/${lokasiEdit.id}`
        : "/api/admin/lokasi";
      const res = await fetch(url, {
        method: isEdit ? "PATCH" : "POST",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const hasil = (await res.json()) as {
        ok?: boolean;
        pesan?: string;
        field?: string;
      };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        const key = hasil.field as keyof LokasiErrors | undefined;
        if (key) setFieldErrors({ [key]: hasil.pesan });
        setErrorUmum(hasil.pesan ?? "Gagal menyimpan data lokasi arsip.");
        return;
      }

      onClose();
      onBerhasil(
        isEdit
          ? `Lokasi arsip ${parsed.data.kode} berhasil diperbarui.`
          : `Lokasi arsip ${parsed.data.kode} berhasil ditambahkan.`,
      );
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrorUmum("Gagal menyimpan lokasi arsip. Periksa koneksi Anda.");
    }
  }

  return (
    <>
      {errorUmum && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{errorUmum}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="lokasi-kode">Kode Lokasi</Label>
          <Input
            id="lokasi-kode"
            value={kode}
            maxLength={20}
            onChange={(e) => setKode(normalisasiKodeLokasi(e.target.value))}
            placeholder="Contoh: LEM-C-R2"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.kode)}
          />
          {fieldErrors.kode && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.kode}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lokasi-nama">Nama Lemari / Rak</Label>
          <Input
            id="lokasi-nama"
            value={nama}
            maxLength={100}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Lemari C - Rak 2"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.nama)}
          />
          {fieldErrors.nama && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.nama}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lokasi-ruangan">Ruangan (Opsional)</Label>
          <Input
            id="lokasi-ruangan"
            value={ruangan}
            maxLength={100}
            onChange={(e) => setRuangan(e.target.value)}
            placeholder="Contoh: Ruang Tata Usaha"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.ruangan)}
          />
          {fieldErrors.ruangan && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.ruangan}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="lokasi-ket">Keterangan (Opsional)</Label>
          <Input
            id="lokasi-ket"
            value={keterangan}
            maxLength={255}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Khusus dokumen aset dan akreditasi"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.keterangan)}
          />
          {fieldErrors.keterangan && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.keterangan}</p>
          )}
        </div>

        <DialogFooter className="pt-2">
          <Button type="button" variant="outline" disabled={sedangSimpan} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : isEdit ? (
              "Simpan Perubahan"
            ) : (
              "Simpan Lokasi"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function LokasiFormDialog({
  lokasiEdit,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  lokasiEdit: LokasiArsipStatItem | null;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  const isEdit = lokasiEdit !== null;
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Ubah Lokasi Arsip" : "Tambah Lokasi Arsip"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui kode, nama rak, atau ruangan penyimpanan arsip fisik."
              : "Tambahkan lokasi penyimpanan baru untuk melacak berkas asli."}
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <LokasiFormBody
            key={lokasiEdit?.id ?? "baru"}
            lokasiEdit={lokasiEdit}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
