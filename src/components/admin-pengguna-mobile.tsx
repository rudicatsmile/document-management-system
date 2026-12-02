"use client";

import { Pencil } from "lucide-react";
import { BadgePeran } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import type { PenggunaItem } from "@/lib/types";
import { formatTanggal } from "@/lib/utils";

/** Merender daftar akun pengguna sebagai kartu vertikal pada layar di bawah breakpoint lg. */
export function AdminPenggunaMobileList({
  daftarPengguna,
  waktuSekarang,
  onUbahPengguna,
}: {
  daftarPengguna: PenggunaItem[];
  waktuSekarang: number;
  onUbahPengguna: (pengguna: PenggunaItem) => void;
}) {
  return (
    <ul aria-label="Daftar kartu akun pengguna" className="space-y-3 lg:hidden">
      {daftarPengguna.map((u) => {
        const terkunci =
          u.terkunciSampai !== null &&
          new Date(u.terkunciSampai).getTime() > waktuSekarang;

        return (
          <li
            key={u.id}
            className="min-w-0 rounded-[10px] border border-[var(--color-border)] bg-[var(--color-page)] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <UserAvatar
                  namaLengkap={u.namaLengkap}
                  fotoVersi={u.fotoVersi}
                  userId={u.id}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-[var(--color-text)]">
                    {u.namaLengkap}
                  </p>
                  <p className="break-all text-xs text-[var(--color-text-muted)]">
                    {u.email}
                  </p>
                </div>
              </div>
              <Badge variant={terkunci ? "error" : "success"}>
                {terkunci ? "Terkunci" : "Aktif"}
              </Badge>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--color-border)] pt-3 text-xs">
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Peran</dt>
                <dd className="mt-1">
                  <BadgePeran peran={u.peran} />
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[var(--color-text-muted)]">Dibuat</dt>
                <dd className="mt-1 tabular-nums text-[var(--color-text)]">
                  {formatTanggal(u.dibuatPada)}
                </dd>
              </div>
              <div className="col-span-2 min-w-0">
                <dt className="text-[var(--color-text-muted)]">Unit Kerja</dt>
                <dd className="mt-0.5 break-words text-[var(--color-text)]">
                  {u.unitKode ? `${u.unitKode} - ${u.unitNama}` : "-"}
                </dd>
              </div>
            </dl>

            <div className="mt-3.5 border-t border-[var(--color-border)] pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onUbahPengguna(u)}
                className="w-full"
              >
                <Pencil
                  className="h-4 w-4"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Ubah Peran &amp; Unit</span>
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
