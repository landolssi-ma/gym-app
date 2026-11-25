export const sportKeys = {
  all: ["sport"] as const,
  programs: () => [...sportKeys.all, "programs"] as const,
  program: (id: string) => [...sportKeys.programs(), id] as const,
  exercises: (group?: string) => [...sportKeys.all, "exercises", group ?? "all"] as const,
  exercise: (id: string) => [...sportKeys.all, "exercise", id] as const,
  sessions: () => [...sportKeys.all, "sessions"] as const,
  exerciseHistory: (exerciseId: string) => [...sportKeys.all, "history", exerciseId] as const,
}
