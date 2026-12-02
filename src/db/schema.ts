import {
  bigint,
  char,
  date,
  datetime,
  index,
  int,
  longtext,
  mysqlEnum,
  mysqlTable,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const unit = mysqlTable("unit", {
  id: int("id").autoincrement().primaryKey(),
  kode: varchar("kode", { length: 20 }).notNull().unique(),
  nama: varchar("nama", { length: 100 }).notNull(),
});

export const kriteria = mysqlTable("kriteria", {
  id: int("id").autoincrement().primaryKey(),
  kode: varchar("kode", { length: 20 }).notNull().unique(),
  nama: varchar("nama", { length: 100 }).notNull(),
  deskripsi: varchar("deskripsi", { length: 255 }),
});

export const lokasiArsip = mysqlTable("lokasi_arsip", {
  id: int("id").autoincrement().primaryKey(),
  kode: varchar("kode", { length: 20 }).notNull().unique(),
  nama: varchar("nama", { length: 100 }).notNull(),
  ruangan: varchar("ruangan", { length: 100 }),
  keterangan: varchar("keterangan", { length: 255 }),
});

export const pengguna = mysqlTable(
  "pengguna",
  {
    id: int("id").autoincrement().primaryKey(),
    email: varchar("email", { length: 190 }).notNull(),
    namaLengkap: varchar("nama_lengkap", { length: 120 }).notNull(),
    kataSandiHash: varchar("kata_sandi_hash", { length: 255 }).notNull(),
    fotoProfil: varchar("foto_profil", { length: 255 }),
    peran: mysqlEnum("peran", ["ADMIN", "MANAJER", "STAF"]).notNull(),
    unitId: int("unit_id").references(() => unit.id),
    gagalLogin: int("gagal_login").notNull().default(0),
    terkunciSampai: datetime("terkunci_sampai"),
    dibuatPada: timestamp("dibuat_pada").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("uq_pengguna_email").on(t.email)],
);

export const sesi = mysqlTable(
  "sesi",
  {
    id: char("id", { length: 64 }).primaryKey(),
    penggunaId: int("pengguna_id")
      .notNull()
      .references(() => pengguna.id),
    kedaluwarsaPada: datetime("kedaluwarsa_pada").notNull(),
    dibuatPada: timestamp("dibuat_pada").notNull().defaultNow(),
  },
  (t) => [index("idx_sesi_pengguna").on(t.penggunaId)],
);

export const dokumen = mysqlTable(
  "dokumen",
  {
    id: int("id").autoincrement().primaryKey(),
    jenis: mysqlEnum("jenis", ["MASUK", "KELUAR", "ARSIP"]).notNull(),
    kriteriaId: int("kriteria_id")
      .notNull()
      .references(() => kriteria.id),
    nomorSurat: varchar("nomor_surat", { length: 100 }).notNull(),
    tanggalSurat: date("tanggal_surat", { mode: "string" }).notNull(),
    berlakuSampai: date("berlaku_sampai", { mode: "string" }),
    pengirim: varchar("pengirim", { length: 150 }).notNull(),
    perihal: varchar("perihal", { length: 255 }).notNull(),
    unitId: int("unit_id")
      .notNull()
      .references(() => unit.id),
    lokasiId: int("lokasi_id").references(() => lokasiArsip.id),
    kodeMap: varchar("kode_map", { length: 100 }),
    pengunggahId: int("pengunggah_id")
      .notNull()
      .references(() => pengguna.id),
    penerimaId: int("penerima_id").references(() => pengguna.id),
    dibuatPada: timestamp("dibuat_pada").notNull().defaultNow(),
    diubahPada: timestamp("diubah_pada").notNull().defaultNow().onUpdateNow(),
  },
  (t) => [
    uniqueIndex("uq_dokumen_nomor").on(t.nomorSurat),
    index("idx_dokumen_jenis").on(t.jenis),
    index("idx_dokumen_kriteria").on(t.kriteriaId),
    index("idx_dokumen_tanggal").on(t.tanggalSurat),
    index("idx_dokumen_berlaku").on(t.berlakuSampai),
    index("idx_dokumen_pengirim").on(t.pengirim),
    index("idx_dokumen_unit").on(t.unitId),
    index("idx_dokumen_lokasi").on(t.lokasiId),
  ],
);

export const dokumenVersi = mysqlTable(
  "dokumen_versi",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .autoincrement()
      .primaryKey(),
    dokumenId: int("dokumen_id")
      .notNull()
      .references(() => dokumen.id),
    versiKe: int("versi_ke").notNull(),
    namaFileAsli: varchar("nama_file_asli", { length: 255 }).notNull(),
    pathPenyimpanan: varchar("path_penyimpanan", { length: 500 }).notNull(),
    tipeMime: varchar("tipe_mime", { length: 100 }).notNull(),
    ukuranByte: int("ukuran_byte", { unsigned: true }).notNull(),
    sha256: char("sha256", { length: 64 }).notNull(),
    catatan: varchar("catatan", { length: 255 }),
    teksOcr: longtext("teks_ocr"),
    statusOcr: mysqlEnum("status_ocr", [
      "MENUNGGU",
      "PROSES",
      "SELESAI",
      "GAGAL",
    ])
      .notNull()
      .default("MENUNGGU"),
    pesanOcr: varchar("pesan_ocr", { length: 255 }),
    diunggahOleh: int("diunggah_oleh")
      .notNull()
      .references(() => pengguna.id),
    diunggahPada: timestamp("diunggah_pada").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("uq_versi_dokumen").on(t.dokumenId, t.versiKe)],
);

export const logAktivitas = mysqlTable(
  "log_aktivitas",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .autoincrement()
      .primaryKey(),
    penggunaId: int("pengguna_id")
      .notNull()
      .references(() => pengguna.id),
    dokumenId: int("dokumen_id").references(() => dokumen.id),
    aksi: mysqlEnum("aksi", ["BUKA", "UNDUH", "UBAH", "UNGGAH"]).notNull(),
    ipAddress: varchar("ip_address", { length: 45 }),
    dibuatPada: timestamp("dibuat_pada").notNull().defaultNow(),
  },
  (t) => [index("idx_log_dokumen").on(t.dokumenId, t.dibuatPada)],
);

export const notifikasi = mysqlTable(
  "notifikasi",
  {
    id: bigint("id", { mode: "number", unsigned: true })
      .autoincrement()
      .primaryKey(),
    penerimaId: int("penerima_id")
      .notNull()
      .references(() => pengguna.id),
    dokumenId: int("dokumen_id")
      .notNull()
      .references(() => dokumen.id),
    pesan: varchar("pesan", { length: 255 }).notNull(),
    dibuatPada: timestamp("dibuat_pada").notNull().defaultNow(),
    dibacaPada: datetime("dibaca_pada"),
  },
  (t) => [index("idx_notifikasi_penerima").on(t.penerimaId, t.dibacaPada)],
);
