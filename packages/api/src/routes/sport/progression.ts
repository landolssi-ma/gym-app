import { Hono } from "hono"
import { z } from "zod"

import { and, eq, files, sportProgressionPhotos } from "@workspace/db"

import { removeFile } from "../files"
import { requireActiveOrg, requireUser, type GuardEnv } from "../../guards"
import { json } from "../../validate"

const Create = z.object({
  fileId: z.string().uuid(),
  description: z.string().trim().max(500).optional(),
  takenAt: z.string().date(),
})

const notFound = { error: "not_found" } as const
const isUuid = (id: string) => z.uuid().safeParse(id).success

export const sportProgressionRoutes = new Hono<GuardEnv>()
  .use(requireUser, requireActiveOrg)
  .post("/", json(Create), async (c) => {
    const { deps, orgId, userId } = c.var
    const { fileId, description, takenAt } = c.req.valid("json")

    // Verify the file belongs to this user/org and is a confirmed progression photo.
    const [file] = await deps.db
      .select({ id: files.id })
      .from(files)
      .where(and(eq(files.id, fileId), eq(files.organizationId, orgId), eq(files.uploadedBy, userId), eq(files.status, "ready"), eq(files.purpose, "progression-photo")))
    if (!file) return c.json(notFound, 404)

    const [row] = await deps.db
      .insert(sportProgressionPhotos)
      .values({ organizationId: orgId, uploadedBy: userId, fileId, description, takenAt })
      .returning({ id: sportProgressionPhotos.id, fileId: sportProgressionPhotos.fileId, description: sportProgressionPhotos.description, takenAt: sportProgressionPhotos.takenAt, createdAt: sportProgressionPhotos.createdAt })
    return c.json(row!, 201)
  })
  .get("/", async (c) => {
    const { deps, orgId, userId } = c.var

    const rows = await deps.db
      .select({
        id: sportProgressionPhotos.id,
        fileId: sportProgressionPhotos.fileId,
        description: sportProgressionPhotos.description,
        takenAt: sportProgressionPhotos.takenAt,
        createdAt: sportProgressionPhotos.createdAt,
        fileKey: files.key,
      })
      .from(sportProgressionPhotos)
      .innerJoin(files, eq(sportProgressionPhotos.fileId, files.id))
      .where(and(eq(sportProgressionPhotos.organizationId, orgId), eq(sportProgressionPhotos.uploadedBy, userId)))
      .orderBy(sportProgressionPhotos.takenAt, sportProgressionPhotos.createdAt)

    const photos = await Promise.all(
      rows.map(async ({ fileKey, ...p }) => ({
        ...p,
        url: await deps.storage.downloadUrl("private", fileKey),
      })),
    )
    return c.json({ photos })
  })
  .delete("/:id", async (c) => {
    const { deps, orgId, userId } = c.var
    const id = c.req.param("id")
    if (!isUuid(id)) return c.json(notFound, 404)

    // Find the photo (verify ownership) and join to get the file key for cleanup.
    const [row] = await deps.db
      .select({ fileId: sportProgressionPhotos.fileId, fileKey: files.key, fileVisibility: files.visibility })
      .from(sportProgressionPhotos)
      .innerJoin(files, eq(sportProgressionPhotos.fileId, files.id))
      .where(and(eq(sportProgressionPhotos.id, id), eq(sportProgressionPhotos.organizationId, orgId), eq(sportProgressionPhotos.uploadedBy, userId)))
    if (!row) return c.json(notFound, 404)

    // Delete via removeFile: removes the R2 object (tolerates missing), deletes the files row,
    // and the CASCADE FK on fileId removes the sport_progression_photos row automatically.
    await removeFile(deps, { id: row.fileId, key: row.fileKey, visibility: row.fileVisibility })
    return c.json({ ok: true })
  })
