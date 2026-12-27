CREATE TABLE `campaign_versions` (
	`version` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`state` text NOT NULL,
	`content` text NOT NULL,
	`author` text NOT NULL,
	`editor` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_campaign_state_version` ON `campaign_versions` (`state`,`version`);