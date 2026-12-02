"use client";

import * as React from "react";
import { Building2, CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminUnitMobileList } from "@/components/admin-master-mobile";
import { HapusUnitDialog } from "@/components/hapus-unit-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UnitFormDialog } from "@/components/unit-dialogs";
import type { UnitStatItem } from "@/lib/types";

export function AdminUnitView({
  daftarUnit,
}: {
  daftarUnit: UnitStatItem[];
}) {
  const [dialogFormTerbuka, setDialogFormTerbuka] = React.useState(false);
  const [unitEdit, setUnitEdit] = React.useState<UnitStatItem | null>(null);
  const [unitHapus, setUnitHapus] = React.useState<UnitStatItem | null>(null);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);

  function bukaTambah() {
    setUnitEdit(null);
    setDialogFormTerbuka(true);
  }

  function bukaEdit(item: UnitStatItem) {
    setUnitEdit(item);
    setDialogFormTerbuka(true);
  }

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="h1-page">Unit Kerja</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            Kelola daftar unit kerja untuk pengelompokan akun pengguna dan arsip
            dokumen surat.
          </p>
        </div>
        <Button
          type="button"
          onClick={bukaTambah}
          className="w-full sm:w-auto sm:shrink-0"
        >
          <Plus className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          <span>Tambah Unit</span>
        </Button>
      </div>

      {pesanSukses && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#BBF7D0] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
        >
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{pesanSukses}</span>
        </div>
      )}

      {daftarUnit.length === 0 ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
              <Building2
                className="h-6 w-6"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <h2 className="h3-card mt-4">Belum Ada Unit Kerja</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Tambahkan unit kerja pertama agar pengguna dan dokumen dapat
              dikelompokkan berdasarkan unit.
            </p>
            <Button
              type="button"
              onClick={bukaTambah}
              className="mt-5 w-full sm:w-auto"
            >
              Tambah Unit
            </Button>
          </div>
        </section>
      ) : (
        <>
          <AdminUnitMobileList
            daftarUnit={daftarUnit}
            onUbah={bukaEdit}
            onHapus={setUnitHapus}
          />
          <section
            aria-label="Daftar unit kerja"
            className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block"
          >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Unit</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Dokumen</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {daftarUnit.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[var(--color-primary)]">
                    {item.kode}
                  </TableCell>
                  <TableCell className="font-medium">{item.nama}</TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {item.jumlahPengguna}
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {item.jumlahDokumen}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => bukaEdit(item)}
                      >
                        <Pencil
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>Ubah</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setUnitHapus(item)}
                      >
                        <Trash2
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>Hapus</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
        </>
      )}

      <UnitFormDialog
        unitEdit={unitEdit}
        terbuka={dialogFormTerbuka}
        onOpenChange={(open) => {
          setDialogFormTerbuka(open);
          if (!open) setUnitEdit(null);
        }}
        onBerhasil={setPesanSukses}
      />

      <HapusUnitDialog
        unitTarget={unitHapus}
        terbuka={Boolean(unitHapus)}
        onOpenChange={(open) => {
          if (!open) setUnitHapus(null);
        }}
        onBerhasil={setPesanSukses}
      />
    </div>
  );
}
