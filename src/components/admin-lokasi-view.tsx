"use client";

import * as React from "react";
import { Archive, CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { AdminLokasiMobileList } from "@/components/admin-master-mobile";
import { HapusLokasiDialog } from "@/components/hapus-lokasi-dialog";
import { LokasiFormDialog } from "@/components/lokasi-dialogs";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { LokasiArsipStatItem } from "@/lib/types";

export function AdminLokasiView({
  daftarLokasi,
}: {
  daftarLokasi: LokasiArsipStatItem[];
}) {
  const [dialogFormTerbuka, setDialogFormTerbuka] = React.useState(false);
  const [lokasiEdit, setLokasiEdit] =
    React.useState<LokasiArsipStatItem | null>(null);
  const [lokasiHapus, setLokasiHapus] =
    React.useState<LokasiArsipStatItem | null>(null);
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);

  function bukaTambah() {
    setLokasiEdit(null);
    setDialogFormTerbuka(true);
  }

  function bukaEdit(item: LokasiArsipStatItem) {
    setLokasiEdit(item);
    setDialogFormTerbuka(true);
  }

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="h1-page">Lokasi Arsip Fisik</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            Kelola daftar lemari, rak, brankas, dan ruangan penyimpanan fisik
            untuk memudahkan pelacakan berkas asli.
          </p>
        </div>
        <Button
          type="button"
          onClick={bukaTambah}
          className="w-full sm:w-auto sm:shrink-0"
        >
          <Plus className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          <span>Tambah Lokasi</span>
        </Button>
      </div>

      {pesanSukses && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#BBF7D0] bg-[var(--color-success-bg)] px-4 py-3 text-sm text-[var(--color-success)]"
        >
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>{pesanSukses}</span>
        </div>
      )}

      {daftarLokasi.length === 0 ? (
        <section className="rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] px-6 py-12 text-center">
          <div className="mx-auto flex max-w-md flex-col items-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-[10px] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]">
              <Archive className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h2 className="h3-card mt-4">Belum Ada Lokasi Arsip</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">
              Tambahkan lokasi lemari atau rak agar berkas fisik dapat dicatat
              bersama arsip digitalnya.
            </p>
            <Button
              type="button"
              onClick={bukaTambah}
              className="mt-5 w-full sm:w-auto"
            >
              Tambah Lokasi
            </Button>
          </div>
        </section>
      ) : (
        <>
          <AdminLokasiMobileList
            daftarLokasi={daftarLokasi}
            onUbah={bukaEdit}
            onHapus={setLokasiHapus}
          />
          <section
            aria-label="Daftar lokasi arsip fisik"
            className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block"
          >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kode</TableHead>
                <TableHead>Nama Lokasi</TableHead>
                <TableHead>Ruangan</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead>Dokumen</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {daftarLokasi.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-nowrap font-mono text-xs font-medium text-[var(--color-primary)]">
                    {item.kode}
                  </TableCell>
                  <TableCell className="whitespace-nowrap font-medium">
                    {item.nama}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-sm text-[var(--color-text-muted)]">
                    {item.ruangan ?? "-"}
                  </TableCell>
                  <TableCell className="max-w-[280px] text-sm text-[var(--color-text-muted)]">
                    {item.keterangan ?? "-"}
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
                        <Pencil className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        <span>Ubah</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setLokasiHapus(item)}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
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

      <LokasiFormDialog
        lokasiEdit={lokasiEdit}
        terbuka={dialogFormTerbuka}
        onOpenChange={(open) => {
          setDialogFormTerbuka(open);
          if (!open) setLokasiEdit(null);
        }}
        onBerhasil={setPesanSukses}
      />

      <HapusLokasiDialog
        lokasiTarget={lokasiHapus}
        terbuka={Boolean(lokasiHapus)}
        onOpenChange={(open) => {
          if (!open) setLokasiHapus(null);
        }}
        onBerhasil={setPesanSukses}
      />
    </div>
  );
}
