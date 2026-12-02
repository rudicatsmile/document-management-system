import type { PeranPengguna } from "@/lib/types";

export type MobileMenuIkon =
  | "dashboard"
  | "dokumen"
  | "unggah"
  | "berlaku"
  | "notifikasi"
  | "arsip"
  | "masuk"
  | "keluar"
  | "pengguna"
  | "unit"
  | "kriteria"
  | "lokasi"
  | "log";

export interface MobileMenuItem {
  id: string;
  label: string;
  href: string;
  ikon: MobileMenuIkon;
  tampilkanBadgeNotifikasi?: boolean;
}

export interface MobileMenuGrup {
  judul: string;
  items: MobileMenuItem[];
}

export interface KonfigurasiMenuMobile {
  pintasanBawah: MobileMenuItem[];
  grupSheet: MobileMenuGrup[];
}

const MENU_ADMIN: KonfigurasiMenuMobile = {
  pintasanBawah: [
    { id: "bar-dashboard", label: "Dashboard", href: "/dashboard", ikon: "dashboard" },
    { id: "bar-dokumen", label: "Dokumen", href: "/dokumen", ikon: "dokumen" },
    { id: "bar-log", label: "Log", href: "/admin/log", ikon: "log" },
  ],
  grupSheet: [
    {
      judul: "Utama",
      items: [
        { id: "dashboard", label: "Dashboard", href: "/dashboard", ikon: "dashboard" },
        { id: "dokumen", label: "Daftar Dokumen", href: "/dokumen", ikon: "dokumen" },
        { id: "unggah", label: "Unggah Dokumen", href: "/dokumen/baru", ikon: "unggah" },
        {
          id: "berlaku",
          label: "Masa Berlaku",
          href: "/dokumen?berlaku=PERLU_PERHATIAN",
          ikon: "berlaku",
        },
        {
          id: "notifikasi",
          label: "Notifikasi",
          href: "/notifikasi",
          ikon: "notifikasi",
          tampilkanBadgeNotifikasi: true,
        },
      ],
    },
    {
      judul: "Administrasi",
      items: [
        { id: "pengguna", label: "Kelola Pengguna", href: "/admin/pengguna", ikon: "pengguna" },
        { id: "unit", label: "Unit Kerja", href: "/admin/unit", ikon: "unit" },
        { id: "kriteria", label: "Kriteria Dokumen", href: "/admin/kriteria", ikon: "kriteria" },
        { id: "lokasi", label: "Lokasi Arsip", href: "/admin/lokasi", ikon: "lokasi" },
        { id: "log", label: "Log Aktivitas", href: "/admin/log", ikon: "log" },
      ],
    },
  ],
};

const MENU_MANAJER: KonfigurasiMenuMobile = {
  pintasanBawah: [
    { id: "bar-dashboard", label: "Dashboard", href: "/dashboard", ikon: "dashboard" },
    { id: "bar-dokumen", label: "Dokumen", href: "/dokumen", ikon: "dokumen" },
    {
      id: "bar-berlaku",
      label: "Masa Berlaku",
      href: "/dokumen?berlaku=PERLU_PERHATIAN",
      ikon: "berlaku",
    },
  ],
  grupSheet: [
    {
      judul: "Kerja Unit",
      items: [
        { id: "dashboard", label: "Dashboard Unit", href: "/dashboard", ikon: "dashboard" },
        { id: "dokumen", label: "Dokumen Unit", href: "/dokumen", ikon: "dokumen" },
        { id: "unggah", label: "Unggah Dokumen", href: "/dokumen/baru", ikon: "unggah" },
        {
          id: "berlaku",
          label: "Masa Berlaku Unit",
          href: "/dokumen?berlaku=PERLU_PERHATIAN",
          ikon: "berlaku",
        },
        {
          id: "notifikasi",
          label: "Notifikasi",
          href: "/notifikasi",
          ikon: "notifikasi",
          tampilkanBadgeNotifikasi: true,
        },
      ],
    },
    {
      judul: "Kategori Cepat",
      items: [
        { id: "arsip", label: "Arsip Tetap", href: "/dokumen?jenis=ARSIP", ikon: "arsip" },
        { id: "masuk", label: "Surat Masuk", href: "/dokumen?jenis=MASUK", ikon: "masuk" },
        { id: "keluar", label: "Surat Keluar", href: "/dokumen?jenis=KELUAR", ikon: "keluar" },
      ],
    },
  ],
};

const MENU_STAF: KonfigurasiMenuMobile = {
  pintasanBawah: [
    { id: "bar-dokumen", label: "Dokumen", href: "/dokumen", ikon: "dokumen" },
    { id: "bar-unggah", label: "Unggah", href: "/dokumen/baru", ikon: "unggah" },
    {
      id: "bar-notifikasi",
      label: "Notifikasi",
      href: "/notifikasi",
      ikon: "notifikasi",
      tampilkanBadgeNotifikasi: true,
    },
  ],
  grupSheet: [
    {
      judul: "Tugas Harian",
      items: [
        { id: "unggah", label: "Unggah Dokumen", href: "/dokumen/baru", ikon: "unggah" },
        { id: "dokumen", label: "Dokumen Saya", href: "/dokumen", ikon: "dokumen" },
        { id: "masuk", label: "Surat Masuk Saya", href: "/dokumen?jenis=MASUK", ikon: "masuk" },
        { id: "arsip", label: "Arsip Tetap", href: "/dokumen?jenis=ARSIP", ikon: "arsip" },
        {
          id: "notifikasi",
          label: "Notifikasi",
          href: "/notifikasi",
          ikon: "notifikasi",
          tampilkanBadgeNotifikasi: true,
        },
        { id: "dashboard", label: "Dashboard", href: "/dashboard", ikon: "dashboard" },
      ],
    },
  ],
};

/** Mengembalikan konfigurasi pintasan bawah dan grup Bottom Sheet sesuai peran pengguna. */
export function ambilMenuMobilePeran(peran: PeranPengguna): KonfigurasiMenuMobile {
  switch (peran) {
    case "ADMIN":
      return MENU_ADMIN;
    case "MANAJER":
      return MENU_MANAJER;
    case "STAF":
      return MENU_STAF;
  }
}

/** Menentukan apakah tautan menu sedang aktif berdasarkan pathname dan parameter kueri URL. */
export function apakahTautanMobileAktif(
  href: string,
  pathname: string,
  searchParams?: Pick<URLSearchParams, "get"> | null,
): boolean {
  const [targetPath, targetQuery] = href.split("?");

  if (targetQuery) {
    if (pathname !== targetPath) return false;
    const expectedParams = new URLSearchParams(targetQuery);
    for (const [key, value] of expectedParams.entries()) {
      if (searchParams?.get(key) !== value) {
        return false;
      }
    }
    return true;
  }

  if (targetPath === "/dokumen") {
    if (pathname === "/dokumen") {
      return !searchParams?.get("jenis") && !searchParams?.get("berlaku");
    }
    return (
      pathname.startsWith("/dokumen/") && !pathname.startsWith("/dokumen/baru")
    );
  }

  return pathname.startsWith(targetPath);
}
