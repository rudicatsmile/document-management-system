"use client";

import Link from "next/link";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { LogOut, User, X } from "lucide-react";
import { IkonMenuMobile } from "@/components/app-mobile-ikon";
import { UserAvatar } from "@/components/user-avatar";
import {
  apakahTautanMobileAktif,
  type MobileMenuGrup,
} from "@/lib/mobile-menu";
import type { PenggunaItem } from "@/lib/types";
import { cn, labelPeran } from "@/lib/utils";

/** Menampilkan Bottom Sheet navigasi mobile berbasis Radix Dialog khusus layar kecil (md:hidden). */
export function AppMobileSheet({
  terbuka,
  onOpenChange,
  pathname,
  searchParams,
  penggunaAktif,
  jumlahNotifikasiBelumDibaca,
  grupSheet,
  onKeluar,
}: {
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  pathname: string;
  searchParams: Pick<URLSearchParams, "get"> | null;
  penggunaAktif: PenggunaItem;
  jumlahNotifikasiBelumDibaca: number;
  grupSheet: MobileMenuGrup[];
  onKeluar: () => void;
}) {
  const profilAktif = pathname.startsWith("/profil");

  return (
    <DialogPrimitive.Root open={terbuka} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0F172A]/40 transition-opacity duration-150 md:hidden print:hidden" />
        <DialogPrimitive.Content
          aria-label="Menu navigasi seluler"
          className="fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-[16px] border-t border-[var(--color-border)] bg-[var(--color-page)] px-4 pt-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-lg focus-visible:outline-none md:hidden print:hidden"
        >
          <DialogPrimitive.Title className="sr-only">
            Menu Navigasi Arsip Kantor
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            Daftar menu aplikasi sesuai peran {labelPeran(penggunaAktif.peran)}.
          </DialogPrimitive.Description>

          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--color-border)]"
          />

          <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-3.5">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <UserAvatar
                namaLengkap={penggunaAktif.namaLengkap}
                fotoVersi={penggunaAktif.fotoVersi}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--color-text)]">
                  {penggunaAktif.namaLengkap}
                </p>
                <p className="truncate text-xs text-[var(--color-text-muted)]">
                  {penggunaAktif.email}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--color-primary)]">
                  {labelPeran(penggunaAktif.peran)}
                  {penggunaAktif.unitKode ? ` - ${penggunaAktif.unitKode}` : ""}
                </p>
              </div>
            </div>

            <DialogPrimitive.Close
              aria-label="Tutup menu bawah"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <nav aria-label="Menu peran seluler" className="mt-4 space-y-5">
            {grupSheet.map((grup) => (
              <div key={grup.judul} className="space-y-1.5">
                <p className="px-2 text-xs font-medium text-[var(--color-text-muted)]">
                  {grup.judul}
                </p>
                <ul className="space-y-1">
                  {grup.items.map((item) => {
                    const aktif = apakahTautanMobileAktif(
                      item.href,
                      pathname,
                      searchParams,
                    );
                    return (
                      <li key={item.id}>
                        <Link
                          href={item.href}
                          onClick={() => onOpenChange(false)}
                          className={cn(
                            "flex min-h-11 items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
                            aktif
                              ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                              : "text-[var(--color-text)] hover:bg-[var(--color-surface)]",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <IkonMenuMobile
                              ikon={item.ikon}
                              className={cn(
                                "h-5 w-5 shrink-0",
                                aktif
                                  ? "text-[var(--color-primary)]"
                                  : "text-[var(--color-text-muted)]",
                              )}
                            />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {item.tampilkanBadgeNotifikasi &&
                            jumlahNotifikasiBelumDibaca > 0 && (
                              <span className="inline-flex min-w-5 shrink-0 items-center justify-center rounded-[4px] bg-[var(--color-primary)] px-1.5 py-0.5 text-xs font-medium tabular-nums text-white">
                                {jumlahNotifikasiBelumDibaca}
                              </span>
                            )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}

            <div className="space-y-1.5 border-t border-[var(--color-border)] pt-4">
              <p className="px-2 text-xs font-medium text-[var(--color-text-muted)]">
                Akun
              </p>
              <Link
                href="/profil"
                onClick={() => onOpenChange(false)}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-[8px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
                  profilAktif
                    ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                    : "text-[var(--color-text)] hover:bg-[var(--color-surface)]",
                )}
              >
                <User
                  className={cn(
                    "h-5 w-5 shrink-0",
                    profilAktif
                      ? "text-[var(--color-primary)]"
                      : "text-[var(--color-text-muted)]",
                  )}
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Profil Saya</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  onOpenChange(false);
                  onKeluar();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 py-2 text-left text-sm font-medium text-[var(--color-error)] transition-colors duration-150 hover:bg-[var(--color-error-bg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]"
              >
                <LogOut
                  className="h-5 w-5 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Keluar</span>
              </button>
            </div>
          </nav>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
