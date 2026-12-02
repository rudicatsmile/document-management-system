CREATE TABLE `lokasi_arsip` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kode` varchar(20) NOT NULL,
	`nama` varchar(100) NOT NULL,
	`ruangan` varchar(100),
	`keterangan` varchar(255),
	CONSTRAINT `lokasi_arsip_id` PRIMARY KEY(`id`),
	CONSTRAINT `lokasi_arsip_kode_unique` UNIQUE(`kode`)
);
--> statement-breakpoint
INSERT IGNORE INTO `lokasi_arsip` (`kode`, `nama`, `ruangan`, `keterangan`) VALUES
  ('LEM-A-R1', 'Lemari A - Rak 1', 'Ruang Tata Usaha', 'Surat menyurat dan ordner arsip aktif tahun berjalan.'),
  ('LEM-B-R1', 'Lemari B - Rak 1', 'Ruang Tata Usaha', 'Berkas kepegawaian, SK pengangkatan pegawai, dan salinan ijazah.'),
  ('BRK-01', 'Brankas Aset 01', 'Ruang Pimpinan', 'Dokumen vital asli: sertifikat tanah/bangunan dan sertifikat akreditasi.'),
  ('RAK-INAKTIF', 'Rak Arsip Inaktif', 'Gudang Arsip', 'Boks dokumen keuangan dan arsip tahun sebelumnya.');
--> statement-breakpoint
ALTER TABLE `dokumen` ADD `lokasi_id` int;--> statement-breakpoint
ALTER TABLE `dokumen` ADD `kode_map` varchar(100);--> statement-breakpoint
ALTER TABLE `dokumen` ADD CONSTRAINT `dokumen_lokasi_id_lokasi_arsip_id_fk` FOREIGN KEY (`lokasi_id`) REFERENCES `lokasi_arsip`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_dokumen_lokasi` ON `dokumen` (`lokasi_id`);