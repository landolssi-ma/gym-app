# Proposal

## Why

Users tracking their fitness with the sport module have no way to document their physical transformation over time. A body-progress photo journal gives them a visual record — uploading a photo with a date and description lets them scroll back through their history and see how far they have come.

## What Changes

- **New sidebar nav item** `/progression` placed below the sport entry, visible to all signed-in users.
- **New page** at `apps/web/app/(app)/(shell)/progression/page.tsx` with a gallery view and an upload action.
- **New DB table** `sport_progression_photos` storing one row per photo: `id`, `userId`, `fileId` (FK to files), `description`, `takenAt` (the date the photo was taken, supplied by the user), and `createdAt`.
- **New file purpose** `progression-photo`: private, images only (JPEG/PNG/WebP), max 10 MB.
- **New API routes** under `/api/sport/progression`:
  - `POST /` — create a photo record after the file upload is confirmed ready.
  - `GET /` — list the user's photos (most recent first), each with a signed download URL valid for 5 minutes.
  - `DELETE /:id` — delete a photo record and its stored object.
- **New feature folder** `apps/web/features/progression/` with services, hooks, and UI components following the existing sport module pattern.
- **New i18n keys** under `sport.progression`.

## Capabilities

### New Capabilities

- `sport/progression`: Body-progress photo journal — users upload private photos with a date and description, list them chronologically, and delete them.

### Modified Capabilities

- `file-uploads`: Add `progression-photo` as a new private purpose (images only, 10 MB max). This extends the purpose registry without changing any existing requirement.

## Impact

- `packages/api/src/files.ts` — add `progression-photo` purpose.
- `packages/db/src/schema/sport.ts` — add `sport_progression_photos` table.
- `packages/db/drizzle/` — regenerate baseline migration.
- `packages/api/src/routes/sport/` — add `progression.ts` route file and wire it into the sport router.
- `packages/api/tests/route-table.test.ts` — register the new public-or-signed routes.
- `packages/i18n/src/en.json` — add `sport.progression.*` keys and `nav.progression`.
- `packages/ui/src/components/icons.tsx` — export `CameraIcon` (or suitable icon) for the nav and upload button.
- `apps/web/config/nav.ts` — add the progression nav item.
- `apps/web/features/progression/` — new feature (services, hooks, components, index).
- `apps/web/app/(app)/(shell)/progression/page.tsx` — new page.
