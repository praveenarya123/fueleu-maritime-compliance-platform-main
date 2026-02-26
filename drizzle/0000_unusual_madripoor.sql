CREATE TABLE `bank_entries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vessel_name` text NOT NULL,
	`year` integer NOT NULL,
	`amount` real NOT NULL,
	`operation_type` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `pool_members` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`pool_id` integer NOT NULL,
	`vessel_name` text NOT NULL,
	`adjusted_cb` real NOT NULL,
	`created_at` text NOT NULL,
	FOREIGN KEY (`pool_id`) REFERENCES `pools`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `pools` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`pool_name` text NOT NULL,
	`year` integer NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `routes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vessel_name` text NOT NULL,
	`vessel_type` text NOT NULL,
	`route_name` text NOT NULL,
	`fuel_type` text NOT NULL,
	`distance_nm` real NOT NULL,
	`fuel_consumption_mt` real NOT NULL,
	`year` integer NOT NULL,
	`ghg_intensity` real NOT NULL,
	`is_baseline` integer DEFAULT false,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ship_compliance` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`vessel_name` text NOT NULL,
	`year` integer NOT NULL,
	`compliance_balance` real NOT NULL,
	`banked_surplus` real DEFAULT 0,
	`adjusted_cb` real NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ship_compliance_vessel_name_unique` ON `ship_compliance` (`vessel_name`);