import { Hono } from "hono"
import { z } from "zod"

import { asc, and, desc, eq, max, sportExercises, sportProgramDays, sportSessionSets, sportSessions } from "@workspace/db"

import { requireUser, type GuardEnv } from "../../guards"

const notFound = { error: "not_found" } as const
const isUuid = (id: string) => z.uuid().safeParse(id).success

export const sportHistoryRoutes = new Hono<GuardEnv>()
  .use(requireUser)
  .get("/sessions", async (c) => {
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    const sessions = await db
      .select({
        id: sportSessions.id, userId: sportSessions.userId, programDayId: sportSessions.programDayId,
        status: sportSessions.status, startedAt: sportSessions.startedAt, completedAt: sportSessions.completedAt,
      })
      .from(sportSessions)
      .where(and(eq(sportSessions.userId, userId), eq(sportSessions.status, "completed")))
      .orderBy(desc(sportSessions.completedAt))
    return c.json({ sessions })
  })
  .get("/exercises/:exerciseId", async (c) => {
    const exerciseId = c.req.param("exerciseId")
    if (!isUuid(exerciseId)) return c.json(notFound, 404)
    const { db, userId } = { db: c.var.deps.db, userId: c.var.userId }
    // Verify exercise exists (built-in or owned by user)
    const [ex] = await db.select({ id: sportExercises.id }).from(sportExercises).where(eq(sportExercises.id, exerciseId))
    if (!ex) return c.json(notFound, 404)
    // All logged sets for this exercise across completed sessions, ordered by session date
    const sets = await db
      .select({
        sessionId: sportSessionSets.sessionId, weightKg: sportSessionSets.weightKg,
        reps: sportSessionSets.reps, note: sportSessionSets.note, setIndex: sportSessionSets.setIndex,
        completedAt: sportSessions.completedAt,
      })
      .from(sportSessionSets)
      .innerJoin(sportSessions, eq(sportSessionSets.sessionId, sportSessions.id))
      .where(and(eq(sportSessionSets.exerciseId, exerciseId), eq(sportSessions.userId, userId), eq(sportSessions.status, "completed")))
      .orderBy(asc(sportSessions.completedAt), asc(sportSessionSets.setIndex))
    // Personal records: max weight and max reps
    const [pr] = await db
      .select({ maxWeightKg: max(sportSessionSets.weightKg), maxReps: max(sportSessionSets.reps) })
      .from(sportSessionSets)
      .innerJoin(sportSessions, eq(sportSessionSets.sessionId, sportSessions.id))
      .where(and(eq(sportSessionSets.exerciseId, exerciseId), eq(sportSessions.userId, userId), eq(sportSessions.status, "completed")))
    return c.json({ sets, pr: pr ?? { maxWeightKg: null, maxReps: null } })
  })
