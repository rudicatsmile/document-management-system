import {
  Archive,
  Bell,
  Building2,
  ClockAlert,
  FileText,
  FolderArchive,
  FolderTree,
  History,
  Inbox,
  LayoutDashboard,
  Send,
  Upload,
  Users,
} from "lucide-react";
import type { MobileMenuIkon } from "@/lib/mobile-menu";

/** Merender ikon Lucide yang sesuai dengan jenis menu navigasi mobile. */
export function IkonMenuMobile({
  ikon,
  className = "h-5 w-5 shrink-0",
}: {
  ikon: MobileMenuIkon;
  className?: string;
}) {
  switch (ikon) {
    case "dashboard":
      return <LayoutDashboard className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "dokumen":
      return <FileText className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "unggah":
      return <Upload className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "berlaku":
      return <ClockAlert className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "notifikasi":
      return <Bell className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "arsip":
      return <FolderArchive className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "masuk":
      return <Inbox className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "keluar":
      return <Send className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "pengguna":
      return <Users className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "unit":
      return <Building2 className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "kriteria":
      return <FolderTree className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "lokasi":
      return <Archive className={className} strokeWidth={1.5} aria-hidden="true" />;
    case "log":
      return <History className={className} strokeWidth={1.5} aria-hidden="true" />;
  }
}
