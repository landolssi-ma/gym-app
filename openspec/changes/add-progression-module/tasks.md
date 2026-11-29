# Tasks

## 1. Database schema and file purpose

- [x] 1.1 Create `packages/db/src/schema/sport.ts` with the `sport_progression_photos` table: columns `id` (uuid PK), `userId` (text NOT NULL → `user.id` CASCADE DELETE), `fileId` (uuid NOT NULL → `files.id` CASCADE DELETE), `description` (text, nullable), `takenAt` (date NOT NULL), `createdAt` (timestamptz NOT NULL defaultNow). Add index on `(userId, takenAt)`.
- [x] 1.2 Export `sportProgressionPhotos` from `packages/db/src/schema/index.ts` and re-export it from `packages/db/src/index.ts` alongside the other schema symbols.
- [x] 1.3 Add `progression-photo` to `FILE_PURPOSES` in `packages/api/src/files.ts`: `{ types: IMAGES, maxSize: 10 * MB, visibility: "private" }`.
- [x] 1.4 Regenerate the baseline migration: delete `packages/db/drizzle/`, run `pnpm db:generate`, then `pnpm db:reset` to apply it locally. Verify `pnpm test` passes.

## 2. API route

- [x] 2.1 Create `packages/api/src/routes/sport/progression.ts`: a Hono app mounted with `requireUser`. Implement three routes:
  - `POST /` — validate `{ fileId: z.string().uuid(), description: z.string().trim().max(500).optional(), takenAt: z.string().date() }`. Query `files` for `(id = fileId, uploadedBy = userId, status = 'ready', purpose = 'progression-photo')`; return 404 `not_found` if absent. Insert into `sport_progression_photos`; return 201.
  - `GET /` — select all rows for `userId`, ordered by `takenAt DESC, createdAt DESC`. For each row, generate a 5-minute signed download URL via `deps.storage.downloadUrl("private", file.key)` (look up `files.key` with a join). Return `{ photos: [...] }`.
  - `DELETE /:id` — look up the photo by `(id, userId)`; 404 if absent. Delete the R2 object (tolerate missing via try/catch). Delete the DB row. Return `{ ok: true }`.
- [x] 2.2 Mount the progression router in `packages/api/src/index.ts`: import `sportProgressionRoutes` and add `.route("/api/sport/progression", sportProgressionRoutes)` in the route chain. Verify `pnpm typecheck && pnpm test` passes; the route table test should confirm all three new routes answer 401 without a session.

## 3. i18n, icon, and navigation

- [x] 3.1 Add `"progression": "Progression"` under the `nav` key in `packages/i18n/src/en.json`.
- [x] 3.2 Add a `sport.progression` namespace in `packages/i18n/src/en.json` with at least: `empty`, `upload`, `uploadTitle`, `descriptionLabel`, `descriptionPlaceholder`, `takenAtLabel`, `save`, `cancel`, `delete`, `deleteTitle`, `deleteBody`.
- [x] 3.3 Export `CameraIcon` from `packages/ui/src/components/icons.tsx` (add to an existing `export {…} from "lucide-react"` line or a new one).
- [x] 3.4 Add `{ href: "/progression", label: "nav.progression", Icon: CameraIcon }` to the `NAV` array in `apps/web/config/nav.ts`, placed after the sport entry (if present) or after dashboard. Import `CameraIcon` from `@workspace/ui/components/icons`. Verify `pnpm typecheck` passes.

## 4. Feature and page

- [x] 4.1 Create `apps/web/features/progression/keys.ts` with a `progressionKeys` query-key factory following the pattern of `apps/web/features/sport/keys.ts`.
- [x] 4.2 Create `apps/web/features/progression/services.ts` with typed `hc` client calls: `listPhotos(api)`, `createPhoto(api, json)`, `deletePhoto(api, id)`.
- [x] 4.3 Create `apps/web/features/progression/hooks.ts` with `usePhotos()` (suspense query over `listPhotos`), `usePhotoActions()` (mutations for create and delete via `useMutation`, each invalidating the photos query on success).
- [x] 4.4 Create `apps/web/features/progression/components/progression-panel.tsx` — a `"use client"` component that:
  - Shows an empty state with an upload prompt when no photos exist.
  - Renders a `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4` photo grid where each card displays the photo (via `url`), date (`takenAt`), and optional description, plus a delete icon button that opens `ConfirmDeleteDialog`.
  - Provides an upload dialog (triggered by a button in the top-right of `AppShell`'s `actions` prop): file input + description textarea + date input (defaults to today) → calls `useUpload("progression-photo")` → on success calls `createPhoto({ fileId, description, takenAt })`.
  - Wraps data in `FeatureBoundary` with a skeleton. All text uses `t("sport.progression.*")` keys.
- [x] 4.5 Create `apps/web/features/progression/index.ts` exporting `ProgressionPanel` and the hooks/services needed by the page.
- [x] 4.6 Create `apps/web/app/(app)/(shell)/progression/page.tsx` using `AppShell` with title `t("nav.progression")` and rendering `<ProgressionPanel />`. Verify `pnpm typecheck && pnpm test` passes.
