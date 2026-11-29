ALTER TABLE "sport_programs" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "sport_program_days" ADD COLUMN "exercise_ids" text[] DEFAULT '{}' NOT NULL;
