import { ApiError } from "@/lib/api-fetch"
import { apiClient } from "@/lib/hc-client"

type Client = ReturnType<typeof apiClient>

async function checked<R extends { ok: boolean; status: number; json(): Promise<unknown> }>(res: R): Promise<Exclude<Awaited<ReturnType<R["json"]>>, { error: string }>> {
  if (res.ok) return (await res.json()) as Exclude<Awaited<ReturnType<R["json"]>>, { error: string }>
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  throw new ApiError(res.status, body?.error ?? "unknown")
}

// Programs
export const listPrograms = (api: Client) => api.api.sport.programs.$get().then(checked)
export const createProgram = (api: Client, json: { name: string; durationWeeks?: number }) => api.api.sport.programs.$post({ json }).then(checked)
export const getProgram = (api: Client, id: string) => api.api.sport.programs[":id"].$get({ param: { id } }).then(checked)
export const updateProgram = (api: Client, id: string, json: { name?: string; durationWeeks?: number | null }) => api.api.sport.programs[":id"].$patch({ param: { id }, json }).then(checked)
export const deleteProgram = (api: Client, id: string) => api.api.sport.programs[":id"].$delete({ param: { id } }).then(checked)
export const duplicateProgram = (api: Client, id: string) => api.api.sport.programs[":id"].duplicate.$post({ param: { id } }).then(checked)

// Program days
export const listProgramDays = (api: Client, id: string) => api.api.sport.programs[":id"].days.$get({ param: { id } }).then(checked)
export const createProgramDay = (api: Client, id: string, json: { name: string; isRest?: boolean; muscleGroups?: string[]; position?: number }) =>
  api.api.sport.programs[":id"].days.$post({ param: { id }, json }).then(checked)
export const updateProgramDay = (api: Client, id: string, dayId: string, json: { name?: string; isRest?: boolean; muscleGroups?: string[]; position?: number }) =>
  api.api.sport.programs[":id"].days[":dayId"].$patch({ param: { id, dayId }, json }).then(checked)
export const deleteProgramDay = (api: Client, id: string, dayId: string) =>
  api.api.sport.programs[":id"].days[":dayId"].$delete({ param: { id, dayId } }).then(checked)

// Exercises
export const listExercises = (api: Client, group?: string) => api.api.sport.exercises.$get({ query: group ? { group } : {} }).then(checked)
export const getExercise = (api: Client, id: string) => api.api.sport.exercises[":id"].$get({ param: { id } }).then(checked)
export const createExercise = (api: Client, json: Parameters<Client["api"]["sport"]["exercises"]["$post"]>[0]["json"]) => api.api.sport.exercises.$post({ json }).then(checked)
export const updateExercise = (api: Client, id: string, json: Parameters<Client["api"]["sport"]["exercises"][":id"]["$patch"]>[0]["json"]) =>
  api.api.sport.exercises[":id"].$patch({ param: { id }, json }).then(checked)
export const deleteExercise = (api: Client, id: string) => api.api.sport.exercises[":id"].$delete({ param: { id } }).then(checked)

// Sessions
export const startSession = (api: Client, json: { programDayId?: string }) => api.api.sport.sessions.$post({ json }).then(checked)
export const logSet = (api: Client, id: string, json: { exerciseId?: string; exerciseNameSnapshot: string; weightKg?: number; reps: number; note?: string; setIndex?: number }) =>
  api.api.sport.sessions[":id"].sets.$post({ param: { id }, json }).then(checked)
export const completeSession = (api: Client, id: string) => api.api.sport.sessions[":id"].complete.$post({ param: { id } }).then(checked)
export const discardSession = (api: Client, id: string) => api.api.sport.sessions[":id"].$delete({ param: { id } }).then(checked)

// History
export const listSessions = (api: Client) => api.api.sport.history.sessions.$get().then(checked)
export const getExerciseHistory = (api: Client, exerciseId: string) => api.api.sport.history.exercises[":exerciseId"].$get({ param: { exerciseId } }).then(checked)

export type Program = Awaited<ReturnType<typeof listPrograms>>["programs"][number]
export type ProgramDay = Awaited<ReturnType<typeof listProgramDays>>["days"][number]
export type Exercise = Awaited<ReturnType<typeof listExercises>>["exercises"][number]
export type CompletedSession = Awaited<ReturnType<typeof listSessions>>["sessions"][number]
