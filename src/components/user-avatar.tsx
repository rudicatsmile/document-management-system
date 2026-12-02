"use client";

import * as React from "react";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

const UKURAN_KELAS = {
  sm: { box: "h-7 w-7", icon: "h-4 w-4" },
  md: { box: "h-9 w-9", icon: "h-5 w-5" },
  lg: { box: "h-20 w-20", icon: "h-9 w-9" },
} as const;

export function UserAvatar({
  namaLengkap,
  fotoVersi,
  userId,
  previewUrl = null,
  size = "sm",
  className,
}: {
  namaLengkap: string;
  fotoVersi: string | null;
  userId?: number;
  previewUrl?: string | null;
  size?: keyof typeof UKURAN_KELAS;
  className?: string;
}) {
  const [srcGagal, setSrcGagal] = React.useState<string | null>(null);
  const gaya = UKURAN_KELAS[size];

  const src =
    previewUrl ??
    (fotoVersi
      ? userId
        ? `/api/profil/foto?userId=${userId}&v=${fotoVersi}`
        : `/api/profil/foto?v=${fotoVersi}`
      : null);

  if (src && srcGagal !== src) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={src}
        alt={`Foto profil ${namaLengkap}`}
        onError={() => setSrcGagal(src)}
        className={cn(
          "shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] object-cover",
          gaya.box,
          className,
        )}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]",
        gaya.box,
        className,
      )}
    >
      <User className={gaya.icon} strokeWidth={1.5} />
    </span>
  );
}
