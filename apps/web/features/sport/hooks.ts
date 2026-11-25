"use client"

import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"

import { apiFetch } from "@/lib/api-fetch"
import { apiClient } from "@/lib/hc-client"

import { sportKeys } from "./keys"
import * as services from "./services"

const api = () => apiClient(apiFetch)

// Programs
export function usePrograms() {
  return useSuspenseQuery({ queryKey: sportKeys.programs(), queryFn: () => services.listPrograms(api()) })
}

export function useProgram(id: string) {
  return useSuspenseQuery({ queryKey: sportKeys.program(id), queryFn: () => services.getProgram(api(), id) })
}

export function useProgramActions() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: sportKeys.all })
  return {
    create: useMutation({ mutationFn: (input: Parameters<typeof services.createProgram>[1]) => services.createProgram(api(), input), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, ...input }: { id: string } & Parameters<typeof services.updateProgram>[2]) => services.updateProgram(api(), id, input), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => services.deleteProgram(api(), id), onSuccess: invalidate }),
    duplicate: useMutation({ mutationFn: (id: string) => services.duplicateProgram(api(), id), onSuccess: invalidate }),
    addDay: useMutation({ mutationFn: ({ id, ...input }: { id: string } & Parameters<typeof services.createProgramDay>[2]) => services.createProgramDay(api(), id, input), onSuccess: invalidate }),
    updateDay: useMutation({ mutationFn: ({ id, dayId, ...input }: { id: string; dayId: string } & Parameters<typeof services.updateProgramDay>[3]) => services.updateProgramDay(api(), id, dayId, input), onSuccess: invalidate }),
    removeDay: useMutation({ mutationFn: ({ id, dayId }: { id: string; dayId: string }) => services.deleteProgramDay(api(), id, dayId), onSuccess: invalidate }),
  }
}

// Exercises
export function useExercises(group?: string) {
  return useSuspenseQuery({ queryKey: sportKeys.exercises(group), queryFn: () => services.listExercises(api(), group) })
}

export function useExerciseActions() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: sportKeys.all })
  return {
    create: useMutation({ mutationFn: (input: Parameters<typeof services.createExercise>[1]) => services.createExercise(api(), input), onSuccess: invalidate }),
    update: useMutation({ mutationFn: ({ id, ...input }: { id: string } & Parameters<typeof services.updateExercise>[2]) => services.updateExercise(api(), id, input), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: string) => services.deleteExercise(api(), id), onSuccess: invalidate }),
  }
}

// Sessions
export function useSessionActions() {
  const qc = useQueryClient()
  const invalidate = () => qc.invalidateQueries({ queryKey: sportKeys.all })
  return {
    start: useMutation({ mutationFn: (input: Parameters<typeof services.startSession>[1]) => services.startSession(api(), input), onSuccess: invalidate }),
    logSet: useMutation({ mutationFn: ({ id, ...input }: { id: string } & Parameters<typeof services.logSet>[2]) => services.logSet(api(), id, input) }),
    complete: useMutation({ mutationFn: (id: string) => services.completeSession(api(), id), onSuccess: invalidate }),
    discard: useMutation({ mutationFn: (id: string) => services.discardSession(api(), id), onSuccess: invalidate }),
  }
}

// History
export function useSessionHistory() {
  return useSuspenseQuery({ queryKey: sportKeys.sessions(), queryFn: () => services.listSessions(api()) })
}

export function useExerciseHistory(exerciseId: string) {
  return useQuery({ queryKey: sportKeys.exerciseHistory(exerciseId), queryFn: () => services.getExerciseHistory(api(), exerciseId), enabled: !!exerciseId })
}
