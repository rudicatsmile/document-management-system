"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Menu } from "lucide-react";
import { IkonMenuMobile } from "@/components/app-mobile-ikon";
import { AppMobileSheet } from "@/components/app-mobile-sheet";
import {
  ambilMenuMobilePeran,
  apakahTautanMobileAktif,
  type KonfigurasiMenuMobile,
} from "@/lib/mobile-menu";
import type { PenggunaItem } from "@/lib/types";
import { cn } from "@/lib/utils";

function NavigasiBawahDanSheet({
  pathname,
  searchParams,
  penggunaAktif,
  jumlahNotifikasiBelumDibaca,
  terbuka,
  onOpenChange,
  onKeluar,
  konfigurasi,
}: {
  pathname: string;
  searchParams: Pick<URLSearchParams, "get"> | null;
  penggunaAktif: PenggunaItem;
  jumlahNotifikasiBelumDibaca: number;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onKeluar: () => void;
  konfigurasi: KonfigurasiMenuMobile;
}) {
  const adaTabBawahAktif = konfigurasi.pintasanBawah.some((item) =>
    apakahTautanMobileAktif(item.href, pathname, searchParams),
  );
  const tombolMenuAktif = terbuka || !adaTabBawahAktif;

  return (
    <>
      <nav
        aria-label="Navigasi bawah seluler"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-[var(--color-border)] bg-[var(--color-page)] pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
      >
        {konfigurasi.pintasanBawah.map((item) => {
          const aktif = apakahTautanMobileAktif(
            item.href,
            pathname,
            searchParams,
          );
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "relative flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary)]",
                aktif
                  ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
              )}
            >
              <span className="relative inline-flex">
                <IkonMenuMobile ikon={item.ikon} className="h-5 w-5" />
                {item.tampilkanBadgeNotifikasi &&
                  jumlahNotifikasiBelumDibaca > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-4 items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-semibold leading-4 tabular-nums text-white">
                      {jumlahNotifikasiBelumDibaca > 99
                        ? "99+"
                        : jumlahNotifikasiBelumDibaca}
                    </span>
                  )}
              </span>
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          aria-label={terbuka ? "Tutup menu navigasi" : "Buka menu navigasi"}
          aria-expanded={terbuka}
          onClick={() => onOpenChange(!terbuka)}
          className={cn(
            "flex min-h-16 min-w-0 cursor-pointer flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-primary)]",
            tombolMenuAktif
              ? "bg-[var(--color-primary-50)] text-[var(--color-primary)]"
              : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]",
          )}
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          <span>Menu</span>
        </button>
      </nav>

      <AppMobileSheet
        terbuka={terbuka}
        onOpenChange={onOpenChange}
        pathname={pathname}
        searchParams={searchParams}
        penggunaAktif={penggunaAktif}
        jumlahNotifikasiBelumDibaca={jumlahNotifikasiBelumDibaca}
        grupSheet={konfigurasi.grupSheet}
        onKeluar={onKeluar}
      />
    </>
  );
}

function NavigasiBawahDenganSearchParams(props: {
  pathname: string;
  penggunaAktif: PenggunaItem;
  jumlahNotifikasiBelumDibaca: number;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onKeluar: () => void;
  konfigurasi: KonfigurasiMenuMobile;
}) {
  const searchParams = useSearchParams();
  return <NavigasiBawahDanSheet {...props} searchParams={searchParams} />;
}

/** Menampilkan bilah navigasi bawah dan Bottom Sheet khusus HP sesuai peran pengguna. */
export function AppNavbarMobile({
  pathname,
  penggunaAktif,
  jumlahNotifikasiBelumDibaca,
  terbuka,
  onOpenChange,
  onKeluar,
}: {
  pathname: string;
  penggunaAktif: PenggunaItem;
  jumlahNotifikasiBelumDibaca: number;
  terbuka: boolean;
  onOpenChange: (open: boolean) => void;
  onKeluar: () => void;
}) {
  const konfigurasi = ambilMenuMobilePeran(penggunaAktif.peran);

  return (
    <React.Suspense
      fallback={
        <NavigasiBawahDanSheet
          pathname={pathname}
          searchParams={null}
          penggunaAktif={penggunaAktif}
          jumlahNotifikasiBelumDibaca={jumlahNotifikasiBelumDibaca}
          terbuka={terbuka}
          onOpenChange={onOpenChange}
          onKeluar={onKeluar}
          konfigurasi={konfigurasi}
        />
      }
    >
      <NavigasiBawahDenganSearchParams
        pathname={pathname}
        penggunaAktif={penggunaAktif}
        jumlahNotifikasiBelumDibaca={jumlahNotifikasiBelumDibaca}
        terbuka={terbuka}
        onOpenChange={onOpenChange}
        onKeluar={onKeluar}
        konfigurasi={konfigurasi}
      />
    </React.Suspense>
  );
}
