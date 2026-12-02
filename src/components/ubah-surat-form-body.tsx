"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2 } from "lucide-react";
import { DokumenLokasiFields } from "@/components/dokumen-lokasi-fields";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  JENIS_DOKUMEN_VALUES,
  type MetadataFormErrors,
  validasiMetadataDokumenKlien,
} from "@/lib/dokumen-validation";
import type {
  DokumenItem,
  JenisSurat,
  KriteriaItem,
  LokasiArsipItem,
  PenggunaItem,
} from "@/lib/types";
import { batasTanggalSuratMaks, labelJenisDokumen } from "@/lib/utils";

interface EditErrors extends MetadataFormErrors {
  umum?: string;
}

export function UbahSuratFormBody({
  dokumen,
  daftarPengguna,
  daftarKriteria,
  daftarLokasi,
  onClose,
  onBerhasil,
}: {
  dokumen: DokumenItem;
  daftarPengguna: PenggunaItem[];
  daftarKriteria: KriteriaItem[];
  daftarLokasi: LokasiArsipItem[];
  onClose: () => void;
  onBerhasil: () => void;
}) {
  const router = useRouter();
  const [jenis, setJenis] = React.useState<JenisSurat>(dokumen.jenis);
  const [kriteriaId, setKriteriaId] = React.useState(
    String(dokumen.kriteriaId),
  );
  const [nomorSurat, setNomorSurat] = React.useState(dokumen.nomorSurat);
  const [tanggalSurat, setTanggalSurat] = React.useState(dokumen.tanggalSurat);
  const [berlakuSampai, setBerlakuSampai] = React.useState(
    dokumen.berlakuSampai ?? "",
  );
  const [lokasiId, setLokasiId] = React.useState(
    dokumen.lokasiId ? String(dokumen.lokasiId) : "",
  );
  const [kodeMap, setKodeMap] = React.useState(dokumen.kodeMap ?? "");
  const [pengirim, setPengirim] = React.useState(dokumen.pengirim);
  const [perihal, setPerihal] = React.useState(dokumen.perihal);
  const [penerimaId, setPenerimaId] = React.useState(
    dokumen.penerimaId ? String(dokumen.penerimaId) : "",
  );
  const [errors, setErrors] = React.useState<EditErrors>({});
  const [sedangSimpan, setSedangSimpan] = React.useState(false);

  const tanggalMaks = React.useMemo(() => batasTanggalSuratMaks(), []);

  async function tanganiSimpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: EditErrors = validasiMetadataDokumenKlien({
      jenis,
      kriteriaId,
      nomorSurat,
      tanggalSurat,
      berlakuSampai,
      kodeMap,
      pengirim,
      perihal,
      penerimaId,
    });

    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }

    setSedangSimpan(true);
    try {
      const res = await fetch(`/api/dokumen/${dokumen.id}`, {
        method: "PATCH",
        credentials: "include",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jenis,
          kriteriaId: Number(kriteriaId),
          nomorSurat: nomorSurat.trim(),
          tanggalSurat,
          berlakuSampai: berlakuSampai || null,
          lokasiId: lokasiId ? Number(lokasiId) : null,
          kodeMap: kodeMap.trim() || null,
          pengirim: pengirim.trim(),
          perihal: perihal.trim(),
          penerimaId: penerimaId ? Number(penerimaId) : null,
        }),
      });
      const hasil = (await res.json()) as { ok?: boolean; pesan?: string };
      setSedangSimpan(false);

      if (!res.ok || !hasil.ok) {
        setErrors({
          ...(res.status === 409 ? { nomorSurat: hasil.pesan } : {}),
          umum: hasil.pesan ?? "Data dokumen gagal diperbarui.",
        });
        return;
      }

      onClose();
      onBerhasil();
      router.refresh();
    } catch {
      setSedangSimpan(false);
      setErrors({ umum: "Data dokumen gagal diperbarui, coba lagi." });
    }
  }

  return (
    <>
      {errors.umum && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#FECACA] bg-[var(--color-error-bg)] px-3 py-2.5 text-sm text-[var(--color-error)]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>{errors.umum}</span>
        </div>
      )}

      <form onSubmit={tanganiSimpan} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ubah-jenis">Jenis Dokumen</Label>
            <Select
              id="ubah-jenis"
              value={jenis}
              onChange={(e) => {
                const nextJenis = e.target.value as JenisSurat;
                setJenis(nextJenis);
                if (nextJenis !== "MASUK" && errors.penerimaId) {
                  setErrors((prev) => ({ ...prev, penerimaId: undefined }));
                }
              }}
              disabled={sedangSimpan}
            >
              {JENIS_DOKUMEN_VALUES.map((pilihan) => (
                <option key={pilihan} value={pilihan}>
                  {labelJenisDokumen(pilihan)}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ubah-kriteria">Kriteria</Label>
            <Select
              id="ubah-kriteria"
              value={kriteriaId}
              onChange={(e) => setKriteriaId(e.target.value)}
              disabled={sedangSimpan}
              aria-invalid={Boolean(errors.kriteriaId)}
            >
              {daftarKriteria.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.kode} - {k.nama}
                </option>
              ))}
            </Select>
            {errors.kriteriaId && (
              <p className="text-sm text-[var(--color-error)]">{errors.kriteriaId}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ubah-nomor">Nomor Surat / Dokumen</Label>
            <Input
              id="ubah-nomor"
              value={nomorSurat}
              onChange={(e) => setNomorSurat(e.target.value)}
              disabled={sedangSimpan}
              aria-invalid={Boolean(errors.nomorSurat)}
            />
            {errors.nomorSurat && (
              <p className="text-sm text-[var(--color-error)]">{errors.nomorSurat}</p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ubah-tanggal">Tanggal Dokumen</Label>
            <Input
              id="ubah-tanggal"
              type="date"
              max={tanggalMaks}
              value={tanggalSurat}
              onChange={(e) => setTanggalSurat(e.target.value)}
              disabled={sedangSimpan}
              aria-invalid={Boolean(errors.tanggalSurat)}
            />
            {errors.tanggalSurat && (
              <p className="text-sm text-[var(--color-error)]">{errors.tanggalSurat}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ubah-berlaku">Berlaku Sampai (Opsional)</Label>
          <Input
            id="ubah-berlaku"
            type="date"
            min={tanggalSurat || undefined}
            value={berlakuSampai}
            onChange={(e) => setBerlakuSampai(e.target.value)}
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.berlakuSampai)}
          />
          <p className="text-xs text-[var(--color-text-muted)]">
            Kosongkan jika dokumen berlaku tetap tanpa tanggal kedaluwarsa.
          </p>
          {errors.berlakuSampai && (
            <p className="text-sm text-[var(--color-error)]">
              {errors.berlakuSampai}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ubah-pengirim">Pengirim / Penerbit</Label>
          <Input
            id="ubah-pengirim"
            value={pengirim}
            onChange={(e) => setPengirim(e.target.value)}
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.pengirim)}
          />
          {errors.pengirim && (
            <p className="text-sm text-[var(--color-error)]">{errors.pengirim}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ubah-perihal">Perihal / Judul Dokumen</Label>
          <Input
            id="ubah-perihal"
            value={perihal}
            onChange={(e) => setPerihal(e.target.value)}
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.perihal)}
          />
          {errors.perihal && (
            <p className="text-sm text-[var(--color-error)]">{errors.perihal}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="ubah-penerima">
            Penerima {jenis === "MASUK" ? "" : "(Opsional)"}
          </Label>
          <Select
            id="ubah-penerima"
            value={penerimaId}
            onChange={(e) => setPenerimaId(e.target.value)}
            disabled={sedangSimpan}
            aria-invalid={Boolean(errors.penerimaId)}
          >
            <option value="">Tidak ada penerima khusus</option>
            {daftarPengguna.map((u) => (
              <option key={u.id} value={u.id}>
                {u.namaLengkap} ({u.unitKode ?? "Admin"})
              </option>
            ))}
          </Select>
          {errors.penerimaId && (
            <p className="text-sm text-[var(--color-error)]">{errors.penerimaId}</p>
          )}
        </div>

        <DokumenLokasiFields
          lokasiId={lokasiId}
          kodeMap={kodeMap}
          errorKodeMap={errors.kodeMap}
          disabled={sedangSimpan}
          daftarLokasi={daftarLokasi}
          onUbahLokasi={setLokasiId}
          onUbahKodeMap={setKodeMap}
          idPrefix="ubah"
        />

        <DialogFooter className="pt-2">
          <Button type="button" variant="outline" disabled={sedangSimpan} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" disabled={sedangSimpan}>
            {sedangSimpan ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              "Simpan Perubahan"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}
