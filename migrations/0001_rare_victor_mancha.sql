CREATE TABLE `external_ids` (
	`id` text PRIMARY KEY NOT NULL,
	`title_id` text NOT NULL,
	`provider` text NOT NULL,
	`provider_media_type` text,
	`external_id` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	FOREIGN KEY (`title_id`) REFERENCES `titles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `external_ids_provider_external_unique` ON `external_ids` (`provider`,`provider_media_type`,`external_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `external_ids_title_provider_unique` ON `external_ids` (`title_id`,`provider`);