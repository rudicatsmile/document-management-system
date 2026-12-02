"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  FolderArchive,
  LogOut,
  Menu,
  Shield,
  User,
} from "lucide-react";
import { AppNavbarMobile } from "@/components/app-navbar-mobile";
import { UserAvatar } from "@/components/user-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PenggunaItem } from "@/lib/types";
import { cn, labelPeran } from "@/lib/utils";

export function AppNavbar({
  penggunaAktif,
  jumlahNotifikasiBelumDibaca,
}: {
  penggunaAktif: PenggunaItem;
  jumlahNotifikasiBelumDibaca: number;
}) {
  const pathname = usePathname();
  const [menuMobileTerbuka, setMenuMobileTerbuka] = React.useState(false);

  async function tanganiKeluar() {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
    });
    const data = (await res.json().catch(() => ({}))) as { redirectTo?: string };
    window.location.href = data.redirectTo || "/login";
  }

  const aktifDashboard = pathname.startsWith("/dashboard");
  const aktifDokumen = pathname.startsWith("/dokumen");
  const aktifNotifikasi = pathname.startsWith("/notifikasi");
  const aktifAdmin = pathname.startsWith("/admin");
  const adalahAdmin = penggunaAktif.peran === "ADMIN";

  return (
    <>
      <header className="border-b border-[var(--color-border)] bg-[var(--color-page)] print:hidden">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 md:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 rounded-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--color-primary-50)] text-[var(--color-primary)]">
              <FolderArchive
                className="h-5 w-5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <span className="text-lg font-semibold tracking-tight text-[var(--color-text)]">
              Arsip Kantor
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 md:flex"
          >
            <Link
              href="/dashboard"
              className={cn(
                "rounded-[6px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2",
                aktifDashboard
                  ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
              )}
            >
              Dashboard
            </Link>

            <Link
              href="/dokumen"
              className={cn(
                "rounded-[6px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2",
                aktifDokumen
                  ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
              )}
            >
              Dokumen
            </Link>

            <Link
              href="/notifikasi"
              aria-label={
                jumlahNotifikasiBelumDibaca > 0
                  ? `Notifikasi (${jumlahNotifikasiBelumDibaca} belum dibuka)`
                  : "Notifikasi"
              }
              className={cn(
                "inline-flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2",
                aktifNotifikasi
                  ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
              )}
            >
              <Bell className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              <span>Notifikasi</span>
              {jumlahNotifikasiBelumDibaca > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-[4px] bg-[var(--color-primary)] px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                  {jumlahNotifikasiBelumDibaca}
                </span>
              )}
            </Link>

            {adalahAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-[6px] px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 cursor-pointer",
                      aktifAdmin
                        ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                        : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
                    )}
                  >
                    <Shield
                      className="h-5 w-5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>Admin</span>
                    <ChevronDown
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem asChild>
                    <Link href="/admin/pengguna">Kelola Pengguna</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/unit">Unit Kerja</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/kriteria">Kriteria Dokumen</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/lokasi">Lokasi Arsip</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/admin/log">Log Aktivitas</Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:block">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] px-3 py-1.5 text-sm transition-colors duration-150 hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 cursor-pointer"
                >
                  <UserAvatar
                    namaLengkap={penggunaAktif.namaLengkap}
                    fotoVersi={penggunaAktif.fotoVersi}
                    size="sm"
                  />
                  <span className="font-medium text-[var(--color-text)]">
                    {penggunaAktif.namaLengkap}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    ({labelPeran(penggunaAktif.peran)})
                  </span>
                  <ChevronDown
                    className="h-4 w-4 text-[var(--color-text-muted)]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>
                  <div className="flex items-center gap-2.5">
                    <UserAvatar
                      namaLengkap={penggunaAktif.namaLengkap}
                      fotoVersi={penggunaAktif.fotoVersi}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-[var(--color-text)]">
                        {penggunaAktif.namaLengkap}
                      </div>
                      <div className="truncate text-xs font-normal text-[var(--color-text-muted)]">
                        {penggunaAktif.email}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs font-normal text-[var(--color-text-muted)]">
                    Peran: {labelPeran(penggunaAktif.peran)}
                    {penggunaAktif.unitKode ? ` - ${penggunaAktif.unitKode}` : ""}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profil">
                    <User
                      className="h-4 w-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>Profil Saya</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={tanganiKeluar}>
                  <LogOut
                    className="h-4 w-4"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>Keluar</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Link
            href="/notifikasi"
            aria-label={
              jumlahNotifikasiBelumDibaca > 0
                ? `Notifikasi (${jumlahNotifikasiBelumDibaca} belum dibuka)`
                : "Notifikasi"
            }
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text)] hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 md:hidden"
          >
            <Bell className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            {jumlahNotifikasiBelumDibaca > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-semibold leading-4 tabular-nums text-white">
                {jumlahNotifikasiBelumDibaca > 99
                  ? "99+"
                  : jumlahNotifikasiBelumDibaca}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label={menuMobileTerbuka ? "Tutup menu" : "Buka menu"}
            aria-expanded={menuMobileTerbuka}
            onClick={() => setMenuMobileTerbuka((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[6px] border border-[var(--color-border)] bg-[var(--color-page)] text-[var(--color-text)] hover:bg-[var(--color-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>
      </header>

      <AppNavbarMobile
        pathname={pathname}
        penggunaAktif={penggunaAktif}
        jumlahNotifikasiBelumDibaca={jumlahNotifikasiBelumDibaca}
        terbuka={menuMobileTerbuka}
        onOpenChange={setMenuMobileTerbuka}
        onKeluar={tanganiKeluar}
      />
    </>
  );
}
