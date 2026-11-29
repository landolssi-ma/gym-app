import { boolean, date, index, integer, pgTable, real, text, timestamp, uuid } from "drizzle-orm/pg-core"

import { organization, user } from "./auth"
import { files } from "./files"

const tz = (name: string) => timestamp(name, { withTimezone: true })

export const sportPrograms = pgTable(
  "sport_programs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    durationWeeks: integer("duration_weeks"),
    createdAt: tz("created_at").notNull().defaultNow(),
    updatedAt: tz("updated_at").notNull().defaultNow(),
  },
  (t) => [index("sport_programs_user_id_idx").on(t.userId, t.createdAt)],
)

export const sportProgramDays = pgTable(
  "sport_program_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    programId: uuid("program_id")
      .notNull()
      .references(() => sportPrograms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isRest: boolean("is_rest").notNull().default(false),
    muscleGroups: text("muscle_groups").array().notNull().default([]),
    position: integer("position").notNull().default(0),
  },
  (t) => [index("sport_program_days_program_id_idx").on(t.programId, t.position)],
)

// user_id = NULL marks a built-in exercise seeded by the platform.
export const sportExercises = pgTable(
  "sport_exercises",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    muscleGroup: text("muscle_group").notNull(),
    secondaryMuscles: text("secondary_muscles").array().notNull().default([]),
    difficulty: text("difficulty").notNull().default("Beginner"),
    defaultSets: integer("default_sets").notNull().default(3),
    defaultReps: integer("default_reps").notNull().default(10),
    defaultRestSeconds: integer("default_rest_seconds").notNull().default(60),
    equipment: text("equipment").notNull().default(""),
    demoUrl: text("demo_url"),
    isCustom: boolean("is_custom").notNull().default(false),
    createdAt: tz("created_at").notNull().defaultNow(),
  },
  (t) => [index("sport_exercises_muscle_group_idx").on(t.muscleGroup), index("sport_exercises_user_id_idx").on(t.userId)],
)

export const sportSessions = pgTable(
  "sport_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    programDayId: uuid("program_day_id").references(() => sportProgramDays.id, { onDelete: "set null" }),
    status: text("status").notNull().default("in_progress"),
    startedAt: tz("started_at").notNull().defaultNow(),
    completedAt: tz("completed_at"),
  },
  (t) => [index("sport_sessions_user_id_idx").on(t.userId, t.startedAt)],
)

export const sportSessionSets = pgTable(
  "sport_session_sets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sportSessions.id, { onDelete: "cascade" }),
    exerciseId: uuid("exercise_id").references(() => sportExercises.id, { onDelete: "set null" }),
    exerciseNameSnapshot: text("exercise_name_snapshot").notNull(),
    weightKg: real("weight_kg"),
    reps: integer("reps").notNull(),
    note: text("note"),
    setIndex: integer("set_index").notNull().default(0),
  },
  (t) => [index("sport_session_sets_session_id_idx").on(t.sessionId, t.setIndex)],
)

export const sportProgressionPhotos = pgTable(
  "sport_progression_photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    // Who uploaded — set null if the user is removed from the platform (org keeps the record).
    uploadedBy: text("uploaded_by").references(() => user.id, { onDelete: "set null" }),
    fileId: uuid("file_id")
      .notNull()
      .references(() => files.id, { onDelete: "cascade" }),
    description: text("description"),
    takenAt: date("taken_at").notNull(),
    createdAt: tz("created_at").notNull().defaultNow(),
  },
  (t) => [index("sport_progression_photos_org_id_idx").on(t.organizationId, t.takenAt)],
)
