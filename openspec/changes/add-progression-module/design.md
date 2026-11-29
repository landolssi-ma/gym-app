# Design: add-progression-module

## Context

The sport module already manages programs, exercises, and sessions in `packages/db/src/schema/sport.ts` and `packages/api/src/routes/sport/`. File uploads follow a three-step pipeline (declare → PUT to presigned URL → confirm) governed by `packages/api/src/files.ts`; the purpose registry there controls allowed types, size, and visibility. Private files are served through signed 5-minute URLs via `GET /api/files/:id/download`. The app shell uses `apps/web/config/nav.ts` for sidebar items; each item requires a matching `nav.*` key in `en.json`.

## Goals / Non-Goals

**Goals**: add a minimal photo journal backed by the existing upload pipeline, with no extra storage abstraction.

**Non-goals**: photo ordering by user drag-and-drop; before/after comparison UI; compression or thumbnail generation; sharing photos with others.

## Decisions

### 1 — Reuse the existing file upload pipeline, don't store photo bytes in the DB

The three-step upload flow already handles presigned URLs, size enforcement, and confirmed-file tracking. Adding `progression-photo` as a purpose requires one line in `files.ts`. The progression photo record stores only the confirmed `fileId` as a FK to `files`; bytes live in R2.

Alternative considered: store base64 blobs in Postgres. Rejected — would bypass the size limit, bloat the DB, and duplicate work already done by the upload pipeline.

### 2 — `takenAt` is a Postgres `date` column, not a timestamp

Users care about the calendar day, not the exact time. Using `date` avoids timezone confusion and keeps the sort key simple. The API accepts `YYYY-MM-DD` strings and validates with Zod `z.string().date()`.

### 3 — Signed download URLs are generated at list time, not stored

Each `GET /api/sport/progression` call generates a fresh 5-minute signed URL per photo using the existing `GET /api/files/:id/download` logic (internally via `callApiInProcess`). This keeps the response always-fresh without a background job.

Alternative considered: return only file IDs and have the client call download per photo. Rejected — doubles the number of requests on the gallery page.

### 4 — Delete removes the object first, then the row

Following the same pattern as `DELETE /api/files/:id`: delete the R2 object (tolerating 404), then delete the DB row. This prevents orphaned objects even if the row delete fails partway.

### 5 — No separate `progression` package; feature lives in `apps/web/features/progression/`

The module has no cross-app concern. Following the sport pattern: API route in `packages/api/src/routes/sport/progression.ts`, schema in `packages/db/src/schema/sport.ts`, UI in `apps/web/features/progression/`.

## Data Model

```
sport_progression_photos
  id          uuid PK defaultRandom
  user_id     text NOT NULL → user(id) CASCADE DELETE
  file_id     uuid NOT NULL → files(id) CASCADE DELETE
  description text (nullable, max 500 chars enforced in API)
  taken_at    date NOT NULL
  created_at  timestamptz NOT NULL defaultNow
  INDEX (user_id, taken_at DESC)
```

## API Shape

```
POST   /api/sport/progression          body: { fileId, description?, takenAt }  → 201 { id, fileId, description, takenAt, createdAt }
GET    /api/sport/progression          → 200 { photos: [{ id, fileId, description, takenAt, createdAt, url }] }
DELETE /api/sport/progression/:id      → 200 { ok: true }
```

All routes run `requireUser`. `fileId` ownership is verified by querying `files` for `(id, userId)`. Deletion loops: delete R2 object (tolerates missing), delete row.

## UI Shape

`/progression` page renders inside `AppShell`. A single `ProgressionPanel` component (in `apps/web/features/progression/components/`) uses `useSuspenseQuery` over `GET /api/sport/progression`. It shows:

- An **upload button** that opens a dialog: file picker → `useUpload` hook (from `features/files`) → create photo record via `POST /api/sport/progression`.
- A **photo grid** (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`) where each card shows the image (via signed URL), date, and description, with a delete action.
- An **empty state** when no photos exist.

The upload dialog collects description and `takenAt` (date input, defaults to today). The `useUpload` hook from `features/files` handles the three-step flow; the create call fires after the hook's `onComplete`.

## Route Table

The three new routes are session-authenticated (no public or signature-verified exemption needed), so they do not need a `route-table.test.ts` entry — they must answer 401 without a session.
