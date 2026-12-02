CREATE TABLE `kriteria` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kode` varchar(20) NOT NULL,
	`nama` varchar(100) NOT NULL,
	`deskripsi` varchar(255),
	CONSTRAINT `kriteria_id` PRIMARY KEY(`id`),
	CONSTRAINT `kriteria_kode_unique` UNIQUE(`kode`)
);
--> statement-breakpoint
INSERT IGNORE INTO `kriteria` (`kode`, `nama`, `deskripsi`) VALUES
  ('SURAT', 'Surat Menyurat', 'Surat masuk dan surat keluar resmi antar instansi atau unit kerja.'),
  ('KEPEGAWAIAN', 'Kepegawaian & SK', 'Surat pengangkatan pegawai, SK jabatan, mutasi, kontrak kerja, dan cuti.'),
  ('IJAZAH', 'Ijazah & Pendidikan', 'Ijazah, transkrip nilai, sertifikat pelatihan, dan dokumen pendidikan.'),
  ('AKREDITASI', 'Akreditasi & Perizinan', 'Surat akreditasi, sertifikat akreditasi, izin operasional, dan SK pendirian.'),
  ('ASET', 'Aset, Tanah & Bangunan', 'Sertifikat tanah dan bangunan, IMB, akta hibah, serta kepemilikan aset.'),
  ('KEUANGAN', 'Keuangan & Anggaran', 'Laporan keuangan, SPK, faktur, kuitansi, dan dokumen perpajakan.'),
  ('LAINNYA', 'Dokumen Lainnya', 'Arsip dokumen lain di luar kategori utama.');
--> statement-breakpoint
ALTER TABLE `dokumen` MODIFY COLUMN `jenis` enum('MASUK','KELUAR','ARSIP') NOT NULL;
--> statement-breakpoint
ALTER TABLE `dokumen` ADD `kriteria_id` int;
--> statement-breakpoint
UPDATE `dokumen` SET `kriteria_id` = (SELECT `id` FROM `kriteria` WHERE `kode` = 'SURAT' LIMIT 1) WHERE `kriteria_id` IS NULL;
--> statement-breakpoint
ALTER TABLE `dokumen` MODIFY COLUMN `kriteria_id` int NOT NULL;
--> statement-breakpoint
ALTER TABLE `dokumen` ADD CONSTRAINT `dokumen_kriteria_id_kriteria_id_fk` FOREIGN KEY (`kriteria_id`) REFERENCES `kriteria`(`id`) ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX `idx_dokumen_jenis` ON `dokumen` (`jenis`);
--> statement-breakpoint
CREATE INDEX `idx_dokumen_kriteria` ON `dokumen` (`kriteria_id`);