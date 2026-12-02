"use client";

import * as React from "react";
import { CheckCircle2, FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminKriteriaMobileList } from "@/components/admin-master-mobile";
import { HapusKriteriaDialog } from "@/components/hapus-kriteria-dialog";
import { KriteriaFormDialog } from "@/components/kriteria-dialogs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { KriteriaStatItem } from "@/lib/types";

export function AdminKriteriaView({
  daftarKriteria,
}: {
  daftarKriteria: KriteriaStatItem[];
}) {
  const [dialogFormTerbuka, setDialogFormTerbuka] = React.useState(false);
  const [kriteriaEdit, setKriteriaEdit] =
    React.useState<KriteriaStatItem | null>(null);
  const [kriteriaHapus, setKriteriaHapus] =
    React.useState<KriteriaStatItem | null>(null);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);

  function bukaTambah() {
    setKriteriaEdit(null);
    setDialogFormTerbuka(true);
  }

  function bukaEdit(item: KriteriaStatItem) {
    setKriteriaEdit(item);
    setDialogFormTerbuka(true);
  }

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="h1-page">Kriteria Dokumen</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            Kelola kategori dokumen arsip seperti surat menyurat, kepegawaian,
            ijazah, akreditasi, aset, maupun kategori tambahan lainnya.
          </p>
        </div>
        <Button
          type="button"
          onClick={bukaTambah}
          className="w-full sm:w-auto sm:shrink-0"
        >
          <Plus className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          <span>Tambah Kriteria</span>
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

      {daftarKriteria.length === 0 ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
              <FolderTree
                className="h-6 w-6"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <h2 className="h3-card mt-4">Belum Ada Kriteria Dokumen</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Tambahkan kriteria pertama agar seluruh surat dan arsip dokumen
              dapat dipilah sesuai jenis kebutuhannya.
            </p>
            <Button
              type="button"
              onClick={bukaTambah}
              className="mt-5 w-full sm:w-auto"
            >
              Tambah Kriteria
            </Button>
          </div>
        </section>
      ) : (
        <>
          <AdminKriteriaMobileList
            daftarKriteria={daftarKriteria}
            onUbah={bukaEdit}
            onHapus={setKriteriaHapus}
          />
          <section
            aria-label="Daftar kriteria dokumen"
            className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block"
          >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Kriteria</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Dokumen</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {daftarKriteria.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[var(--color-primary)]">
                    {item.kode}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">
                    {item.nama}
                  </TableCell>
                  <TableCell className="max-w-[320px] text-sm text-[var(--color-text-muted)]">
                    {item.deskripsi ?? "-"}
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
                        onClick={() => setKriteriaHapus(item)}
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

      <KriteriaFormDialog
        kriteriaEdit={kriteriaEdit}
        terbuka={dialogFormTerbuka}
        onOpenChange={(open) => {
          setDialogFormTerbuka(open);
          if (!open) setKriteriaEdit(null);
        }}
        onBerhasil={setPesanSukses}
      />

      <HapusKriteriaDialog
        kriteriaTarget={kriteriaHapus}
        terbuka={Boolean(kriteriaHapus)}
        onOpenChange={(open) => {
          if (!open) setKriteriaHapus(null);
        }}
        onBerhasil={setPesanSukses}
      />
    </div>
  );
}
