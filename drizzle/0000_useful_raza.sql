CREATE TABLE `dokumen` (
	`id` int AUTO_INCREMENT NOT NULL,
	`jenis` enum('MASUK','KELUAR') NOT NULL,
	`nomor_surat` varchar(100) NOT NULL,
	`tanggal_surat` date NOT NULL,
	`pengirim` varchar(150) NOT NULL,
	`perihal` varchar(255) NOT NULL,
	`unit_id` int NOT NULL,
	`pengunggah_id` int NOT NULL,
	`penerima_id` int,
	`dibuat_pada` timestamp NOT NULL DEFAULT (now()),
	`diubah_pada` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dokumen_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_dokumen_nomor` UNIQUE(`nomor_surat`)
);
--> statement-breakpoint
CREATE TABLE `dokumen_versi` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`dokumen_id` int NOT NULL,
	`versi_ke` int NOT NULL,
	`nama_file_asli` varchar(255) NOT NULL,
	`path_penyimpanan` varchar(500) NOT NULL,
	`tipe_mime` varchar(100) NOT NULL,
	`ukuran_byte` int unsigned NOT NULL,
	`sha256` char(64) NOT NULL,
	`catatan` varchar(255),
	`teks_ocr` longtext,
	`status_ocr` enum('MENUNGGU','PROSES','SELESAI','GAGAL') NOT NULL DEFAULT 'MENUNGGU',
	`pesan_ocr` varchar(255),
	`diunggah_oleh` int NOT NULL,
	`diunggah_pada` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `dokumen_versi_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_versi_dokumen` UNIQUE(`dokumen_id`,`versi_ke`)
);
--> statement-breakpoint
CREATE TABLE `log_aktivitas` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`pengguna_id` int NOT NULL,
	`dokumen_id` int,
	`aksi` enum('BUKA','UNDUH','UBAH','UNGGAH') NOT NULL,
	`ip_address` varchar(45),
	`dibuat_pada` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `log_aktivitas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifikasi` (
	`id` bigint unsigned AUTO_INCREMENT NOT NULL,
	`penerima_id` int NOT NULL,
	`dokumen_id` int NOT NULL,
	`pesan` varchar(255) NOT NULL,
	`dibuat_pada` timestamp NOT NULL DEFAULT (now()),
	`dibaca_pada` datetime,
	CONSTRAINT `notifikasi_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `pengguna` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(190) NOT NULL,
	`nama_lengkap` varchar(120) NOT NULL,
	`kata_sandi_hash` varchar(255) NOT NULL,
	`peran` enum('ADMIN','MANAJER','STAF') NOT NULL,
	`unit_id` int,
	`gagal_login` int NOT NULL DEFAULT 0,
	`terkunci_sampai` datetime,
	`dibuat_pada` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `pengguna_id` PRIMARY KEY(`id`),
	CONSTRAINT `uq_pengguna_email` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `sesi` (
	`id` char(64) NOT NULL,
	`pengguna_id` int NOT NULL,
	`kedaluwarsa_pada` datetime NOT NULL,
	`dibuat_pada` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sesi_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `unit` (
	`id` int AUTO_INCREMENT NOT NULL,
	`kode` varchar(20) NOT NULL,
	`nama` varchar(100) NOT NULL,
	CONSTRAINT `unit_id` PRIMARY KEY(`id`),
	CONSTRAINT `unit_kode_unique` UNIQUE(`kode`)
);
--> statement-breakpoint
ALTER TABLE `dokumen` ADD CONSTRAINT `dokumen_unit_id_unit_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dokumen` ADD CONSTRAINT `dokumen_pengunggah_id_pengguna_id_fk` FOREIGN KEY (`pengunggah_id`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dokumen` ADD CONSTRAINT `dokumen_penerima_id_pengguna_id_fk` FOREIGN KEY (`penerima_id`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dokumen_versi` ADD CONSTRAINT `dokumen_versi_dokumen_id_dokumen_id_fk` FOREIGN KEY (`dokumen_id`) REFERENCES `dokumen`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `dokumen_versi` ADD CONSTRAINT `dokumen_versi_diunggah_oleh_pengguna_id_fk` FOREIGN KEY (`diunggah_oleh`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `log_aktivitas` ADD CONSTRAINT `log_aktivitas_pengguna_id_pengguna_id_fk` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `log_aktivitas` ADD CONSTRAINT `log_aktivitas_dokumen_id_dokumen_id_fk` FOREIGN KEY (`dokumen_id`) REFERENCES `dokumen`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifikasi` ADD CONSTRAINT `notifikasi_penerima_id_pengguna_id_fk` FOREIGN KEY (`penerima_id`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `notifikasi` ADD CONSTRAINT `notifikasi_dokumen_id_dokumen_id_fk` FOREIGN KEY (`dokumen_id`) REFERENCES `dokumen`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `pengguna` ADD CONSTRAINT `pengguna_unit_id_unit_id_fk` FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `sesi` ADD CONSTRAINT `sesi_pengguna_id_pengguna_id_fk` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_dokumen_tanggal` ON `dokumen` (`tanggal_surat`);--> statement-breakpoint
CREATE INDEX `idx_dokumen_pengirim` ON `dokumen` (`pengirim`);--> statement-breakpoint
CREATE INDEX `idx_dokumen_unit` ON `dokumen` (`unit_id`);--> statement-breakpoint
CREATE INDEX `idx_log_dokumen` ON `log_aktivitas` (`dokumen_id`,`dibuat_pada`);--> statement-breakpoint
CREATE INDEX `idx_notifikasi_penerima` ON `notifikasi` (`penerima_id`,`dibaca_pada`);--> statement-breakpoint
CREATE INDEX `idx_sesi_pengguna` ON `sesi` (`pengguna_id`);