export type PeranPengguna = "ADMIN" | "MANAJER" | "STAF";
export type JenisSurat = "MASUK" | "KELUAR" | "ARSIP";
export type StatusOcr = "MENUNGGU" | "PROSES" | "SELESAI" | "GAGAL";
export type AksiLog = "BUKA" | "UNDUH" | "UBAH" | "UNGGAH";
export type StatusBerlaku =
  | "PERMANEN"
  | "KEDALUWARSA"
  | "SEGERA_HABIS"
  | "PERHATIAN"
  | "AKTIF";
export type FilterStatusBerlaku =
  | ""
  | "PERLU_PERHATIAN"
  | "KEDALUWARSA"
  | "SEGERA_HABIS"
  | "PERHATIAN"
  | "PERMANEN"
  | "AKTIF";

export interface UnitItem {
  id: number;
  kode: string;
  nama: string;
}

export interface UnitStatItem extends UnitItem {
  jumlahPengguna: number;
  jumlahDokumen: number;
}

export interface KriteriaItem {
  id: number;
  kode: string;
  nama: string;
  deskripsi: string | null;
}

export interface KriteriaStatItem extends KriteriaItem {
  jumlahDokumen: number;
}

export interface LokasiArsipItem {
  id: number;
  kode: string;
  nama: string;
  ruangan: string | null;
  keterangan: string | null;
}

export interface LokasiArsipStatItem extends LokasiArsipItem {
  jumlahDokumen: number;
}

export interface PenggunaItem {
  id: number;
  email: string;
  namaLengkap: string;
  peran: PeranPengguna;
  unitId: number | null;
  unitKode: string | null;
  unitNama: string | null;
  fotoVersi: string | null;
  gagalLogin: number;
  terkunciSampai: string | null;
  dibuatPada: string;
}

export interface DokumenVersiItem {
  id: number;
  dokumenId: number;
  versiKe: number;
  namaFileAsli: string;
  tipeMime: string;
  ukuranByte: number;
  sha256: string;
  catatan: string | null;
  teksOcr: string | null;
  statusOcr: StatusOcr;
  pesanOcr: string | null;
  diunggahOleh: number;
  namaPengunggah: string;
  diunggahPada: string;
}

export interface DokumenItem {
  id: number;
  jenis: JenisSurat;
  kriteriaId: number;
  kriteriaKode: string;
  kriteriaNama: string;
  nomorSurat: string;
  tanggalSurat: string;
  berlakuSampai: string | null;
  pengirim: string;
  perihal: string;
  unitId: number;
  unitKode: string;
  unitNama: string;
  lokasiId: number | null;
  lokasiKode: string | null;
  lokasiNama: string | null;
  lokasiRuangan: string | null;
  kodeMap: string | null;
  pengunggahId: number;
  namaPengunggah: string;
  penerimaId: number | null;
  namaPenerima: string | null;
  dibuatPada: string;
  diubahPada: string;
  versiAktif: DokumenVersiItem;
}

export interface LogAktivitasItem {
  id: number;
  penggunaId: number;
  namaPengguna: string;
  dokumenId: number | null;
  nomorSurat: string | null;
  aksi: AksiLog;
  ipAddress: string | null;
  dibuatPada: string;
}

export interface NotifikasiItem {
  id: number;
  penerimaId: number;
  dokumenId: number;
  nomorSurat: string;
  pesan: string;
  dibuatPada: string;
  dibacaPada: string | null;
}

export interface StatistikKriteriaItem {
  kriteriaId: number;
  kriteriaKode: string;
  kriteriaNama: string;
  jumlahDokumen: number;
}

export interface StatistikUnitItem {
  unitId: number;
  unitKode: string;
  unitNama: string;
  jumlahDokumen: number;
}

export interface DashboardRingkasan {
  totalDokumen: number;
  jumlahMasuk: number;
  jumlahKeluar: number;
  jumlahArsip: number;
  jumlahKedaluwarsa: number;
  jumlahSegeraHabis: number;
  jumlahPerhatian: number;
  jumlahOcrMenunggu: number;
  jumlahOcrGagal: number;
  dokumenPeringatanBerlaku: DokumenItem[];
  statistikKriteria: StatistikKriteriaItem[];
  statistikUnit: StatistikUnitItem[];
  dokumenTerbaru: DokumenItem[];
}
