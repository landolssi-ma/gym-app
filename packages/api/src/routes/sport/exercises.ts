import { Hono } from "hono"
import { z } from "zod"

import { and, desc, eq, isNull, or, sportExercises, sportSessionSets } from "@workspace/db"

import { requireUser, type GuardEnv } from "../../guards"
import { json } from "../../validate"

export const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number]

const muscleGroup = z.enum(MUSCLE_GROUPS)
const Create = z.object({
  name: z.string().trim().min(1).max(120),
  muscleGroup,
  secondaryMuscles: z.array(muscleGroup).default([]),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]).default("Beginner"),
  defaultSets: z.number().int().positive().default(3),
  defaultReps: z.number().int().positive().default(10),
  defaultRestSeconds: z.number().int().min(0).default(60),
  equipment: z.string().trim().max(120).default(""),
  demoUrl: z.url().optional(),
})
const Update = Create.partial()

const notFound = { error: "not_found" } as const
const forbidden = { error: "forbidden" } as const
const isUuid = (id: string) => z.uuid().safeParse(id).success

const cols = {
  id: sportExercises.id, userId: sportExercises.userId, name: sportExercises.name, muscleGroup: sportExercises.muscleGroup,
  secondaryMuscles: sportExercises.secondaryMuscles, difficulty: sportExercises.difficulty,
  defaultSets: sportExercises.defaultSets, defaultReps: sportExercises.defaultReps,
  defaultRestSeconds: sportExercises.defaultRestSeconds, equipment: sportExercises.equipment,
  demoUrl: sportExercises.demoUrl, isCustom: sportExercises.isCustom, createdAt: sportExercises.createdAt,
}

export const sportExercisesRoutes = new Hono<GuardEnv>()
  .use(requireUser)
  .get("/", async (c) => {
    const group = c.req.query("group")
    if (group && !MUSCLE_GROUPS.includes(group as MuscleGroup)) return c.json({ error: "invalid" }, 400)
    const where = and(
      or(isNull(sportExercises.userId), eq(sportExercises.userId, c.var.userId)),
      group ? eq(sportExercises.muscleGroup, group) : undefined,
    )
    const rows = await c.var.deps.db.select(cols).from(sportExercises).where(where).orderBy(desc(sportExercises.createdAt))
    return c.json({ exercises: rows })
  })
  .get("/:id", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [row] = await c.var.deps.db.select(cols).from(sportExercises).where(
      and(eq(sportExercises.id, id), or(isNull(sportExercises.userId), eq(sportExercises.userId, c.var.userId))),
    )
    return row ? c.json(row) : c.json(notFound, 404)
  })
  .post("/", json(Create), async (c) => {
    const [row] = await c.var.deps.db.insert(sportExercises).values({ userId: c.var.userId, isCustom: true, ...c.req.valid("json") }).returning(cols)
    return c.json(row!, 201)
  })
  .patch("/:id", json(Update), async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    // Load first to distinguish not-found from built-in
    const [ex] = await c.var.deps.db.select({ id: sportExercises.id, userId: sportExercises.userId }).from(sportExercises).where(eq(sportExercises.id, id))
    if (!ex) return c.json(notFound, 404)
    if (!ex.userId) return c.json(forbidden, 403)
    if (ex.userId !== c.var.userId) return c.json(notFound, 404)
    const [row] = await c.var.deps.db.update(sportExercises).set(c.req.valid("json")).where(eq(sportExercises.id, id)).returning(cols)
    return row ? c.json(row) : c.json(notFound, 404)
  })
  .delete("/:id", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [ex] = await c.var.deps.db.select({ id: sportExercises.id, userId: sportExercises.userId }).from(sportExercises).where(eq(sportExercises.id, id))
    if (!ex) return c.json(notFound, 404)
    if (!ex.userId) return c.json(forbidden, 403)
    if (ex.userId !== c.var.userId) return c.json(notFound, 404)
    // Null out FK on existing sets; snapshot was written at set-creation time
    await c.var.deps.db.update(sportSessionSets).set({ exerciseId: null }).where(eq(sportSessionSets.exerciseId, id))
    await c.var.deps.db.delete(sportExercises).where(eq(sportExercises.id, id))
    return c.json({ ok: true })
  })
