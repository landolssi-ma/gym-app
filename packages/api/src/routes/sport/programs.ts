import { Hono } from "hono"
import { z } from "zod"

import { and, asc, desc, eq, sql, sportProgramDays, sportPrograms } from "@workspace/db"

import { requireUser, type GuardEnv } from "../../guards"
import { json } from "../../validate"

const name = z.string().trim().min(1).max(120)
const description = z.string().trim().max(500)
const Create = z.object({ name, description: description.optional(), durationWeeks: z.number().int().positive().optional() })
const Update = z.object({ name, description: description.nullable(), durationWeeks: z.number().int().positive().nullable() }).partial()

const MUSCLE_GROUPS = ["Glutes", "Quadriceps", "Hamstrings", "Calves", "Back", "Chest", "Shoulders", "Biceps", "Triceps", "Abs", "Cardio"] as const
const muscleGroups = z.array(z.enum(MUSCLE_GROUPS))

const exerciseIdList = z.array(z.string().uuid())
const DayCreate = z.object({ name: z.string().trim().min(1).max(60), isRest: z.boolean().default(false), muscleGroups: muscleGroups.default([]), exerciseIds: exerciseIdList.default([]), position: z.number().int().default(0) })
const DayUpdate = z.object({ name: z.string().trim().min(1).max(60), isRest: z.boolean(), muscleGroups: muscleGroups, exerciseIds: exerciseIdList, position: z.number().int() }).partial()

const notFound = { error: "not_found" } as const
const isUuid = (id: string) => z.uuid().safeParse(id).success

const programCols = { id: sportPrograms.id, userId: sportPrograms.userId, name: sportPrograms.name, description: sportPrograms.description, durationWeeks: sportPrograms.durationWeeks, createdAt: sportPrograms.createdAt, updatedAt: sportPrograms.updatedAt }
const programListCols = {
  ...programCols,
  dayCount: sql<number>`(select count(*)::int from ${sportProgramDays} where ${sportProgramDays.programId} = ${sportPrograms.id})`.as("day_count"),
  muscleGroupsSummary: sql<string[]>`COALESCE((SELECT array_agg(DISTINCT mg ORDER BY mg) FROM (SELECT unnest(${sportProgramDays.muscleGroups}) AS mg FROM ${sportProgramDays} WHERE ${sportProgramDays.programId} = ${sportPrograms.id} AND ${sportProgramDays.isRest} = false) sub), '{}')`.as("muscle_groups_summary"),
}
const dayCols = { id: sportProgramDays.id, programId: sportProgramDays.programId, name: sportProgramDays.name, isRest: sportProgramDays.isRest, muscleGroups: sportProgramDays.muscleGroups, exerciseIds: sportProgramDays.exerciseIds, position: sportProgramDays.position }

const own = (userId: string, id: string) => and(eq(sportPrograms.userId, userId), eq(sportPrograms.id, id))

export const sportProgramsRoutes = new Hono<GuardEnv>()
  .use(requireUser)
  // Programs CRUD
  .get("/", async (c) => {
    const rows = await c.var.deps.db.select(programListCols).from(sportPrograms).where(eq(sportPrograms.userId, c.var.userId)).orderBy(desc(sportPrograms.createdAt))
    return c.json({ programs: rows })
  })
  .post("/", json(Create), async (c) => {
    const [row] = await c.var.deps.db.insert(sportPrograms).values({ userId: c.var.userId, ...c.req.valid("json") }).returning(programCols)
    return c.json(row!, 201)
  })
  .get("/:id", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [program] = await c.var.deps.db.select(programCols).from(sportPrograms).where(own(c.var.userId, id))
    if (!program) return c.json(notFound, 404)
    const days = await c.var.deps.db.select(dayCols).from(sportProgramDays).where(eq(sportProgramDays.programId, id)).orderBy(asc(sportProgramDays.position))
    return c.json({ ...program, days })
  })
  .patch("/:id", json(Update), async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [row] = await c.var.deps.db.update(sportPrograms).set({ ...c.req.valid("json"), updatedAt: new Date() }).where(own(c.var.userId, id)).returning(programCols)
    return row ? c.json(row) : c.json(notFound, 404)
  })
  .delete("/:id", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const rows = await c.var.deps.db.delete(sportPrograms).where(own(c.var.userId, id)).returning({ id: sportPrograms.id })
    return rows.length ? c.json({ ok: true }) : c.json(notFound, 404)
  })
  .post("/:id/duplicate", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    const [source] = await db.select(programCols).from(sportPrograms).where(own(userId, id))
    if (!source) return c.json(notFound, 404)
    const days = await db.select(dayCols).from(sportProgramDays).where(eq(sportProgramDays.programId, id)).orderBy(asc(sportProgramDays.position))
    const [copy] = await db.insert(sportPrograms).values({ userId, name: `${source.name} (copy)`, description: source.description, durationWeeks: source.durationWeeks }).returning(programCols)
    if (days.length) {
      await db.insert(sportProgramDays).values(days.map((d) => ({ ...d, id: undefined, programId: copy!.id })))
    }
    return c.json(copy!, 201)
  })
  // Program days
  .get("/:id/days", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [program] = await c.var.deps.db.select({ id: sportPrograms.id }).from(sportPrograms).where(own(c.var.userId, id))
    if (!program) return c.json(notFound, 404)
    const days = await c.var.deps.db.select(dayCols).from(sportProgramDays).where(eq(sportProgramDays.programId, id)).orderBy(asc(sportProgramDays.position))
    return c.json({ days })
  })
  .post("/:id/days", json(DayCreate), async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const [program] = await c.var.deps.db.select({ id: sportPrograms.id }).from(sportPrograms).where(own(c.var.userId, id))
    if (!program) return c.json(notFound, 404)
    const [day] = await c.var.deps.db.insert(sportProgramDays).values({ programId: id, ...c.req.valid("json") }).returning(dayCols)
    return c.json(day!, 201)
  })
  .patch("/:id/days/:dayId", json(DayUpdate), async (c) => {
    const { id, dayId } = c.req.param()
    if (!isUuid(id) || !isUuid(dayId)) return c.json(notFound, 404)
    const [program] = await c.var.deps.db.select({ id: sportPrograms.id }).from(sportPrograms).where(own(c.var.userId, id))
    if (!program) return c.json(notFound, 404)
    const [day] = await c.var.deps.db.update(sportProgramDays).set(c.req.valid("json")).where(and(eq(sportProgramDays.id, dayId), eq(sportProgramDays.programId, id))).returning(dayCols)
    return day ? c.json(day) : c.json(notFound, 404)
  })
  .delete("/:id/days/:dayId", async (c) => {
    const { id, dayId } = c.req.param()
    if (!isUuid(id) || !isUuid(dayId)) return c.json(notFound, 404)
    const [program] = await c.var.deps.db.select({ id: sportPrograms.id }).from(sportPrograms).where(own(c.var.userId, id))
    if (!program) return c.json(notFound, 404)
    const rows = await c.var.deps.db.delete(sportProgramDays).where(and(eq(sportProgramDays.id, dayId), eq(sportProgramDays.programId, id))).returning({ id: sportProgramDays.id })
    return rows.length ? c.json({ ok: true }) : c.json(notFound, 404)
  })
