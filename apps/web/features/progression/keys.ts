export const progressionKeys = {
  all: ["progression"] as const,
  list: () => [...progressionKeys.all, "list"] as const,
}
