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
import type { UnitStatItem } from "@/lib/types";
import { normalisasiKodeUnit, unitInputSchema } from "@/lib/unit-validation";

function UnitFormBody({
  unitEdit,
  onClose,
  onBerhasil,
}: {
  unitEdit: UnitStatItem | null;
  onClose: () => void;
  onBerhasil: (pesan: string) => void;
}) {
  const router = useRouter();
  const isEdit = unitEdit !== null;
  const [kode, setKode] = React.useState(unitEdit?.kode ?? "");
  const [nama, setNama] = React.useState(unitEdit?.nama ?? "");
  const [fieldErrors, setFieldErrors] = React.useState<{
    kode?: string;
    nama?: string;
  }>({});
  const [errorUmum, setErrorUmum] = React.useState<string | null>(null);
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  async function tanganiSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorUmum(null);
    setFieldErrors({});

    const parsed = unitInputSchema.safeParse({ kode, nama });
    if (!parsed.success) {
      const next: { kode?: string; nama?: string } = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key === "kode" && !next.kode) next.kode = issue.message;
        if (key === "nama" && !next.nama) next.nama = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const url = isEdit
        ? `/api/admin/unit/${unitEdit.id}`
        : "/api/admin/unit";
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
        if (hasil.field === "kode") {
          setFieldErrors({ kode: hasil.pesan });
        } else if (hasil.field === "nama") {
          setFieldErrors({ nama: hasil.pesan });
        }
        setErrorUmum(hasil.pesan ?? "Gagal menyimpan data unit kerja.");
        return;
      }

      onClose();
      onBerhasil(
        isEdit
          ? `Unit kerja ${parsed.data.kode} berhasil diperbarui.`
          : `Unit kerja ${parsed.data.kode} berhasil ditambahkan.`,
      );
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrorUmum("Gagal menyimpan data unit kerja. Periksa koneksi Anda.");
    }
  }

  return (
    <>
      {errorUmum && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{errorUmum}</span>
        </div>
      )}

      <form onSubmit={tanganiSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="unit-kode">Kode Unit</Label>
          <Input
            id="unit-kode"
            value={kode}
            maxLength={20}
            onChange={(e) => setKode(normalisasiKodeUnit(e.target.value))}
            placeholder="Contoh: HUMAS"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.kode)}
            aria-describedby={fieldErrors.kode ? "unit-kode-err" : "unit-kode-help"}
          />
          <p id="unit-kode-help" className="text-xs text-[var(--color-text-muted)]">
            Maksimal 20 karakter huruf kapital, angka, tanda hubung (-), atau
            garis bawah (_).
          </p>
          {fieldErrors.kode && (
            <p id="unit-kode-err" className="text-sm text-[var(--color-error)]">
              {fieldErrors.kode}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="unit-nama">Nama Unit Kerja</Label>
          <Input
            id="unit-nama"
            value={nama}
            maxLength={100}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Bagian Hubungan Masyarakat"
            disabled={sedangSimpan}
            aria-invalid={Boolean(fieldErrors.nama)}
            aria-describedby={fieldErrors.nama ? "unit-nama-err" : undefined}
          />
          {fieldErrors.nama && (
            <p id="unit-nama-err" className="text-sm text-[var(--color-error)]">
              {fieldErrors.nama}
            </p>
          )}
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
            ) : isEdit ? (
              "Simpan Perubahan"
            ) : (
              "Simpan Unit"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function UnitFormDialog({
  unitEdit,
  terbuka,
  onOpenChange,
  onBerhasil,
}: {
  unitEdit: UnitStatItem | null;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onBerhasil: (pesan: string) => void;
}) {
  return (
    <Dialog open={terbuka} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {unitEdit ? "Ubah Unit Kerja" : "Tambah Unit Kerja"}
          </DialogTitle>
          <DialogDescription>
            {unitEdit
              ? `Perbarui kode atau nama untuk unit ${unitEdit.kode}.`
              : "Tambahkan unit kerja baru untuk pengelompokan pengguna dan dokumen."}
          </DialogDescription>
        </DialogHeader>
        {terbuka && (
          <UnitFormBody
            key={unitEdit ? unitEdit.id : "baru"}
            unitEdit={unitEdit}
            onClose={() => onOpenChange(false)}
            onBerhasil={onBerhasil}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
