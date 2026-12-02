"use client";

import * as React from "react";
import { CheckCircle2, Pencil, UserPlus } from "lucide-react";
import { AdminPenggunaMobileList } from "@/components/admin-pengguna-mobile";
import { BadgePeran } from "@/components/status-badge";
import { TambahPenggunaDialog } from "@/components/tambah-pengguna-dialog";
import { UbahPenggunaDialog } from "@/components/ubah-pengguna-dialog";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PenggunaItem, UnitItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

export function AdminPenggunaView({
  penggunaAktifId,
  daftarPengguna,
  daftarUnit,
}: {
  penggunaAktifId: number;
  daftarPengguna: PenggunaItem[];
  daftarUnit: UnitItem[];
}) {
  const [tambahTerbuka, setTambahTerbuka] = React.useState(false);
  const [penggunaEdit, setPenggunaEdit] = React.useState<PenggunaItem | null>(
    null,
  );
  const [pesanSukses, setPesanSukses] = React.useState<string | null>(null);
  const [waktuSekarang] = React.useState(() => Date.now());

  return (
    <div className="min-w-0 space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="h1-page">Kelola Pengguna</h1>
          <p className="mt-2 max-w-[70ch] text-base text-[var(--color-text-muted)]">
            Tambah akun pengguna baru dan atur peran serta unit kerja untuk
            mengendalikan hak akses dokumen.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setTambahTerbuka(true)}
          className="w-full sm:w-auto sm:shrink-0"
        >
          <UserPlus className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          <span>Tambah Pengguna</span>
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

      <AdminPenggunaMobileList
        daftarPengguna={daftarPengguna}
        waktuSekarang={waktuSekarang}
        onUbahPengguna={setPenggunaEdit}
      />

      <section
        aria-label="Daftar akun pengguna"
        className="hidden overflow-hidden rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] lg:block"
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Lengkap</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Peran</TableHead>
              <TableHead>Unit Kerja</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Dibuat</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {daftarPengguna.map((u) => {
              const terkunci =
                u.terkunciSampai !== null &&
                new Date(u.terkunciSampai).getTime() > waktuSekarang;
              return (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        namaLengkap={u.namaLengkap}
                        fotoVersi={u.fotoVersi}
                        userId={u.id}
                        size="sm"
                      />
                      <span>{u.namaLengkap}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[var(--color-text-muted)]">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <BadgePeran peran={u.peran} />
                  </TableCell>
                  <TableCell className="text-[var(--color-text-muted)]">
                    {u.unitKode ? `${u.unitKode} - ${u.unitNama}` : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={terkunci ? "error" : "success"}>
                      {terkunci ? "Terkunci" : "Aktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap tabular-nums text-[var(--color-text-muted)]">
                    {formatTanggal(u.dibuatPada)}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setPenggunaEdit(u)}
                    >
                      <Pencil
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>Ubah Peran & Unit</span>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>

      <TambahPenggunaDialog
        daftarUnit={daftarUnit}
        terbuka={tambahTerbuka}
        onOpenChange={setTambahTerbuka}
        onBerhasil={setPesanSukses}
      />

      <UbahPenggunaDialog
        pengguna={penggunaEdit}
        penggunaAktifId={penggunaAktifId}
        daftarUnit={daftarUnit}
        terbuka={Boolean(penggunaEdit)}
        onOpenChange={(open) => {
          if (!open) setPenggunaEdit(null);
        }}
        onBerhasil={setPesanSukses}
      />
    </div>
  );
}
