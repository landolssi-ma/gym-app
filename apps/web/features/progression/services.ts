import { ApiError } from "@/lib/api-fetch"
import { apiClient } from "@/lib/hc-client"

type Client = ReturnType<typeof apiClient>

async function checked<R extends { ok: boolean; status: number; json(): Promise<unknown> }>(res: R): Promise<Exclude<Awaited<ReturnType<R["json"]>>, { error: string }>> {
  if (res.ok) return (await res.json()) as Exclude<Awaited<ReturnType<R["json"]>>, { error: string }>
  const body = (await res.json().catch(() => null)) as { error?: string } | null
  throw new ApiError(res.status, body?.error ?? "unknown")
}

export type PhotoInput = { fileId: string; description?: string; takenAt: string }

export const listPhotos = (api: Client) => api.api.sport.progression.$get().then(checked)
export const createPhoto = (api: Client, json: PhotoInput) => api.api.sport.progression.$post({ json }).then(checked)
export const deletePhoto = (api: Client, id: string) => api.api.sport.progression[":id"].$delete({ param: { id } }).then(checked)

export type ProgressionPhoto = Awaited<ReturnType<typeof listPhotos>>["photos"][number]
