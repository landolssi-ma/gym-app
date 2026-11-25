// pnpm db:seed: local demo data. Safe to run again: every row has a fixed id and an existing row is
// left as it is. Every seeded person signs in with the email code (read from the dev log) or with
// the password below. Local only: refuses any database host but localhost.
import { hashPassword } from "@workspace/auth/password"
import { account, createDb, sportExercises, user } from "@workspace/db"

// The only place these credentials exist.
export const SEED_PASSWORD = "acme-local-demo-password"
const PEOPLE = [
  { id: "seed-owner", name: "Olivia Owner", email: "owner@example.com" },
  { id: "seed-member", name: "Max Member", email: "member@example.com" },
  { id: "seed-admin", name: "Ada Admin", email: "admin@example.com", role: "admin" },
] as const

const DAY = 86_400_000
const now = Date.now()
process.loadEnvFile(new URL("../../apps/web/.env", import.meta.url).pathname)
const url = process.env.DATABASE_URL // eslint-disable-line turbo/no-undeclared-env-vars
if (!url || !["localhost", "127.0.0.1"].includes(new URL(url).hostname)) throw new Error("db:seed runs against local Postgres only (DATABASE_URL in apps/web/.env)")
const { db, end } = createDb(url)

try {
  const hash = await hashPassword(SEED_PASSWORD)
  const at = new Date(now - 30 * DAY)
  await db
    .insert(user)
    .values(PEOPLE.map((p) => ({ ...p, emailVerified: true, verifiedAt: at, createdAt: at })))
    .onConflictDoNothing()
  await db
    .insert(account)
    .values(PEOPLE.map((p) => ({ id: `${p.id}-credential`, accountId: p.id, providerId: "credential", userId: p.id, password: hash, createdAt: at, updatedAt: at })))
    .onConflictDoNothing()

  // Built-in exercises: user_id = NULL marks platform content, not user-owned.
  await db
    .insert(sportExercises)
    .values([
      { id: "00000000-0000-4000-8000-00000000e001", name: "Hip Thrust", muscleGroup: "Glutes", secondaryMuscles: ["Quadriceps", "Hamstrings"], difficulty: "Intermediate", defaultSets: 4, defaultReps: 12, defaultRestSeconds: 90, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e002", name: "Squat", muscleGroup: "Quadriceps", secondaryMuscles: ["Glutes", "Hamstrings"], difficulty: "Beginner", defaultSets: 4, defaultReps: 10, defaultRestSeconds: 90, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e003", name: "Romanian Deadlift", muscleGroup: "Hamstrings", secondaryMuscles: ["Glutes", "Back"], difficulty: "Intermediate", defaultSets: 3, defaultReps: 10, defaultRestSeconds: 90, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e004", name: "Standing Calf Raise", muscleGroup: "Calves", secondaryMuscles: [], difficulty: "Beginner", defaultSets: 4, defaultReps: 15, defaultRestSeconds: 60, equipment: "Machine" },
      { id: "00000000-0000-4000-8000-00000000e005", name: "Lat Pulldown", muscleGroup: "Back", secondaryMuscles: ["Biceps"], difficulty: "Beginner", defaultSets: 3, defaultReps: 12, defaultRestSeconds: 75, equipment: "Cable machine" },
      { id: "00000000-0000-4000-8000-00000000e006", name: "Bench Press", muscleGroup: "Chest", secondaryMuscles: ["Triceps", "Shoulders"], difficulty: "Intermediate", defaultSets: 4, defaultReps: 10, defaultRestSeconds: 90, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e007", name: "Overhead Press", muscleGroup: "Shoulders", secondaryMuscles: ["Triceps"], difficulty: "Intermediate", defaultSets: 3, defaultReps: 10, defaultRestSeconds: 75, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e008", name: "Barbell Curl", muscleGroup: "Biceps", secondaryMuscles: [], difficulty: "Beginner", defaultSets: 3, defaultReps: 12, defaultRestSeconds: 60, equipment: "Barbell" },
      { id: "00000000-0000-4000-8000-00000000e009", name: "Triceps Pushdown", muscleGroup: "Triceps", secondaryMuscles: [], difficulty: "Beginner", defaultSets: 3, defaultReps: 12, defaultRestSeconds: 60, equipment: "Cable machine" },
      { id: "00000000-0000-4000-8000-00000000e010", name: "Plank", muscleGroup: "Abs", secondaryMuscles: ["Back"], difficulty: "Beginner", defaultSets: 3, defaultReps: 1, defaultRestSeconds: 60, equipment: "None" },
      { id: "00000000-0000-4000-8000-00000000e011", name: "Running", muscleGroup: "Cardio", secondaryMuscles: [], difficulty: "Beginner", defaultSets: 1, defaultReps: 1, defaultRestSeconds: 0, equipment: "None" },
    ])
    .onConflictDoNothing()
  console.log(`seeded: ${PEOPLE.map((p) => p.email).join(", ")} (password in tooling/scripts/seed.ts)`)
} finally {
  await end()
}
