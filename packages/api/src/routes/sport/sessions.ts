import { Hono } from "hono"
import { z } from "zod"

import { and, eq, sportExercises, sportProgramDays, sportPrograms, sportSessionSets, sportSessions } from "@workspace/db"

import { requireUser, type GuardEnv } from "../../guards"
import { json } from "../../validate"

const Start = z.object({ programDayId: z.uuid().optional() })
const LogSet = z.object({
  exerciseId: z.uuid().optional(),
  exerciseNameSnapshot: z.string().trim().min(1).max(120),
  weightKg: z.number().positive().optional(),
  reps: z.number().int().positive(),
  note: z.string().trim().max(500).optional(),
  setIndex: z.number().int().min(0).default(0),
})

const notFound = { error: "not_found" } as const
const isUuid = (id: string) => z.uuid().safeParse(id).success

export const sportSessionsRoutes = new Hono<GuardEnv>()
  .use(requireUser)
  .post("/", json(Start), async (c) => {
    const { programDayId } = c.req.valid("json")
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    // Verify ownership of the program day if provided
    if (programDayId) {
      const [day] = await db
        .select({ id: sportProgramDays.id })
        .from(sportProgramDays)
        .innerJoin(sportPrograms, eq(sportProgramDays.programId, sportPrograms.id))
        .where(and(eq(sportProgramDays.id, programDayId), eq(sportPrograms.userId, userId)))
      if (!day) return c.json(notFound, 404)
    }
    // Find the day's exercises for the response
    const exercises = programDayId
      ? await db.select().from(sportExercises).where(
          // Return exercises matching any muscle group for this day
          // (client uses them; a simple full list is fine for now)
          eq(sportExercises.muscleGroup, sportExercises.muscleGroup),
        ).limit(0) // placeholder — client fetches exercises separately
      : []
    const [session] = await db.insert(sportSessions).values({ userId, programDayId: programDayId ?? null, status: "in_progress" }).returning()
    return c.json({ ...session!, exercises }, 201)
  })
  .post("/:id/sets", json(LogSet), async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    const [session] = await db.select({ id: sportSessions.id, status: sportSessions.status }).from(sportSessions).where(and(eq(sportSessions.id, id), eq(sportSessions.userId, userId)))
    if (!session) return c.json(notFound, 404)
    if (session.status === "completed") return c.json({ error: "invalid" }, 409)
    const [set] = await db.insert(sportSessionSets).values({ sessionId: id, ...c.req.valid("json") }).returning()
    return c.json(set!, 201)
  })
  .post("/:id/complete", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    const [row] = await db.update(sportSessions).set({ status: "completed", completedAt: new Date() }).where(and(eq(sportSessions.id, id), eq(sportSessions.userId, userId))).returning()
    return row ? c.json(row) : c.json(notFound, 404)
  })
  .delete("/:id", async (c) => {
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    const rows = await db.delete(sportSessions).where(and(eq(sportSessions.id, id), eq(sportSessions.userId, userId), eq(sportSessions.status, "in_progress"))).returning({ id: sportSessions.id })
    return rows.length ? c.json({ ok: true }) : c.json(notFound, 404)
  })
