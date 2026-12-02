import { Badge } from "@/components/ui/badge";
import { evaluasiStatusBerlaku } from "@/lib/masa-berlaku";
import {
  labelJenisDokumenRingkas,
  labelPeran,
  labelStatusOcr,
} from "@/lib/utils";
import type { AksiLog, JenisSurat, PeranPengguna, StatusOcr } from "@/lib/types";

export function BadgeStatusOcr({ status }: { status: StatusOcr }) {
  const varian =
    status === "SELESAI"
      ? "success"
      : status === "PROSES"
        ? "warning"
        : status === "GAGAL"
          ? "error"
          : "neutral";

  return <Badge variant={varian}>{labelStatusOcr(status)}</Badge>;
}

export function BadgeJenisSurat({ jenis }: { jenis: JenisSurat }) {
  const varian =
    jenis === "MASUK"
      ? "brand"
      : jenis === "ARSIP"
        ? "success"
        : "neutral";
  return <Badge variant={varian}>{labelJenisDokumenRingkas(jenis)}</Badge>;
}

export function BadgeAksiLog({ aksi }: { aksi: AksiLog }) {
  const varian =
    aksi === "UNGGAH"
      ? "brand"
      : aksi === "UBAH"
        ? "warning"
        : aksi === "UNDUH"
          ? "success"
          : "neutral";

  return <Badge variant={varian}>{aksi}</Badge>;
}

export function BadgePeran({ peran }: { peran: PeranPengguna }) {
  const varian =
    peran === "ADMIN" ? "brand" : peran === "MANAJER" ? "success" : "neutral";
  return <Badge variant={varian}>{labelPeran(peran)}</Badge>;
}

export function BadgeStatusBerlaku({
  berlakuSampai,
}: {
  berlakuSampai: string | null;
}) {
  const { status, label } = evaluasiStatusBerlaku(berlakuSampai);
  const varian =
    status === "KEDALUWARSA"
      ? "error"
      : status === "SEGERA_HABIS"
        ? "warning"
        : status === "PERHATIAN"
          ? "brand"
          : status === "AKTIF"
            ? "success"
            : "neutral";

  return <Badge variant={varian}>{label}</Badge>;
}
