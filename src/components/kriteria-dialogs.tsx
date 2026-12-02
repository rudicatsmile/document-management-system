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
  kriteriaInputSchema,
  normalisasiKodeKriteria,
} from "@/lib/kriteria-validation";
import type { KriteriaStatItem } from "@/lib/types";

interface KriteriaErrors {
  kode?: string;
  nama?: string;
  deskripsi?: string;
}

function KriteriaFormBody({
  kriteriaEdit,
  onClose,
  onBerhasil,
}: {
  kriteriaEdit: KriteriaStatItem | null;
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const isEdit = kriteriaEdit !== null;
  const [kode, setKode] = React.useState(kriteriaEdit?.kode ?? "");
  const [nama, setNama] = React.useState(kriteriaEdit?.nama ?? "");
  const [deskripsi, setDeskripsi] = React.useState(
    kriteriaEdit?.deskripsi ?? "",
  );
  const [fieldErrors, setFieldErrors] = React.useState<KriteriaErrors>({});
  const [errorUmum, setErrorUmum] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorUmum(null);
    setFieldErrors({});

    const parsed = kriteriaInputSchema.safeParse({ kode, nama, deskripsi });
    if (!parsed.success) {
      const next: KriteriaErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "kode" && !next.kode) next.kode = issue.message;
        if (key === "nama" && !next.nama) next.nama = issue.message;
        if (key === "deskripsi" && !next.deskripsi)
          next.deskripsi = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const url = isEdit
        ? `/api/admin/kriteria/${kriteriaEdit.id}`
        : "/api/admin/kriteria";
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
        if (hasil.field === "kode") setFieldErrors({ kode: hasil.pesan });
        else if (hasil.field === "nama") setFieldErrors({ nama: hasil.pesan });
        else if (hasil.field === "deskripsi")
          setFieldErrors({ deskripsi: hasil.pesan });
        setErrorUmum(hasil.pesan ?? "Gagal menyimpan data kriteria dokumen.");
        return;
      }

      onClose();
      onBerhasil(
        isEdit
          ? `Kriteria ${parsed.data.kode} berhasil diperbarui.`
          : `Kriteria ${parsed.data.kode} berhasil ditambahkan.`,
      );
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrorUmum("Gagal menyimpan kriteria dokumen. Periksa koneksi Anda.");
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
          <Label htmlFor="kriteria-kode">Kode Kriteria</Label>
          <Input
            id="kriteria-kode"
            value={kode}
            maxLength={20}
            onChange={(e) => setKode(normalisasiKodeKriteria(e.target.value))}
            placeholder="Contoh: KONTRAK"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.kode)}
          />
          <p className="text-xs text-[var(--color-text-muted)]">
            Maksimal 20 karakter huruf kapital, angka, tanda hubung (-), atau
            garis bawah (_).
          </p>
          {fieldErrors.kode && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.kode}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kriteria-nama">Nama Kriteria</Label>
          <Input
            id="kriteria-nama"
            value={nama}
            maxLength={100}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Kontrak & Kerja Sama"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.nama)}
          />
          {fieldErrors.nama && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.nama}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="kriteria-deskripsi">Keterangan (Opsional)</Label>
          <Input
            id="kriteria-deskripsi"
            value={deskripsi}
            maxLength={255}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Contoh: MoU, PKS, perjanjian sewa, dan kontrak vendor"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.deskripsi)}
          />
          {fieldErrors.deskripsi && (
            <p className="text-sm text-[var(--color-error)]">{fieldErrors.deskripsi}</p>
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
              "Simpan Kriteria"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function KriteriaFormDialog({
  kriteriaEdit,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  kriteriaEdit: KriteriaStatItem | null;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  const isEdit = kriteriaEdit !== null;
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Ubah Kriteria Dokumen" : "Tambah Kriteria Dokumen"}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Perbarui kode, nama, atau keterangan kategori dokumen."
              : "Tambahkan kategori baru untuk memilah dokumen di halaman arsip."}
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <KriteriaFormBody
            key={kriteriaEdit?.id ?? "baru"}
            kriteriaEdit={kriteriaEdit}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
