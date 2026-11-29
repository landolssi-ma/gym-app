CREATE TABLE "sport_exercises" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"name" text NOT NULL,
	"muscle_group" text NOT NULL,
	"secondary_muscles" text[] DEFAULT '{}' NOT NULL,
	"difficulty" text DEFAULT 'Beginner' NOT NULL,
	"default_sets" integer DEFAULT 3 NOT NULL,
	"default_reps" integer DEFAULT 10 NOT NULL,
	"default_rest_seconds" integer DEFAULT 60 NOT NULL,
	"equipment" text DEFAULT '' NOT NULL,
	"demo_url" text,
	"is_custom" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sport_program_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"program_id" uuid NOT NULL,
	"name" text NOT NULL,
	"is_rest" boolean DEFAULT false NOT NULL,
	"muscle_groups" text[] DEFAULT '{}' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sport_programs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"duration_weeks" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sport_session_sets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"exercise_id" uuid,
	"exercise_name_snapshot" text NOT NULL,
	"weight_kg" real,
	"reps" integer NOT NULL,
	"note" text,
	"set_index" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sport_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"program_day_id" uuid,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "sport_exercises" ADD CONSTRAINT "sport_exercises_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_program_days" ADD CONSTRAINT "sport_program_days_program_id_sport_programs_id_fk" FOREIGN KEY ("program_id") REFERENCES "public"."sport_programs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_programs" ADD CONSTRAINT "sport_programs_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_session_sets" ADD CONSTRAINT "sport_session_sets_session_id_sport_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."sport_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_session_sets" ADD CONSTRAINT "sport_session_sets_exercise_id_sport_exercises_id_fk" FOREIGN KEY ("exercise_id") REFERENCES "public"."sport_exercises"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_sessions" ADD CONSTRAINT "sport_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_sessions" ADD CONSTRAINT "sport_sessions_program_day_id_sport_program_days_id_fk" FOREIGN KEY ("program_day_id") REFERENCES "public"."sport_program_days"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sport_exercises_muscle_group_idx" ON "sport_exercises" USING btree ("muscle_group");--> statement-breakpoint
CREATE INDEX "sport_exercises_user_id_idx" ON "sport_exercises" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sport_program_days_program_id_idx" ON "sport_program_days" USING btree ("program_id","position");--> statement-breakpoint
CREATE INDEX "sport_programs_user_id_idx" ON "sport_programs" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "sport_session_sets_session_id_idx" ON "sport_session_sets" USING btree ("session_id","set_index");--> statement-breakpoint
CREATE INDEX "sport_sessions_user_id_idx" ON "sport_sessions" USING btree ("user_id","started_at");--> statement-breakpoint
CREATE TABLE "sport_progression_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"organization_id" text NOT NULL,
	"uploaded_by" text,
	"file_id" uuid NOT NULL,
	"description" text,
	"taken_at" date NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sport_progression_photos" ADD CONSTRAINT "sport_progression_photos_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_progression_photos" ADD CONSTRAINT "sport_progression_photos_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sport_progression_photos" ADD CONSTRAINT "sport_progression_photos_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sport_progression_photos_org_id_idx" ON "sport_progression_photos" USING btree ("organization_id","taken_at");
