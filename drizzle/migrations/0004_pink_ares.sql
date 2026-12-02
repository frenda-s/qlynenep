CREATE TABLE `class_book_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`class_id` text NOT NULL,
	`week_number` integer NOT NULL,
	`good_lessons` integer DEFAULT 0 NOT NULL,
	`fair_lessons` integer DEFAULT 0 NOT NULL,
	`average_lessons` integer DEFAULT 0 NOT NULL,
	`weak_lessons` integer DEFAULT 0 NOT NULL,
	`bonus_points` integer DEFAULT 0 NOT NULL,
	`total_score` integer DEFAULT 0 NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`note` text,
	`created_by` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`class_id`) REFERENCES `classes`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `class_book_class_week_idx` ON `class_book_entries` (`class_id`,`week_number`);--> statement-breakpoint
CREATE TABLE `school_weeks` (
	`id` text PRIMARY KEY NOT NULL,
	`week_number` integer NOT NULL,
	`name` text NOT NULL,
	`start_date` integer NOT NULL,
	`end_date` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `school_weeks_week_number_unique` ON `school_weeks` (`week_number`);--> statement-breakpoint
CREATE INDEX `school_weeks_num_idx` ON `school_weeks` (`week_number`);