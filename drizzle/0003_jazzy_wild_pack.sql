ALTER TABLE `dokumen` ADD `berlaku_sampai` date;--> statement-breakpoint
CREATE INDEX `idx_dokumen_berlaku` ON `dokumen` (`berlaku_sampai`);