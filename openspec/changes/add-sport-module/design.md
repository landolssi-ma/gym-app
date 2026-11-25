# Design

## Context

See proposal.md → Why for motivation. The existing project has workspace-owned tables (using `organization_id`) for collaborative data (projects, billing) and user-owned tables for personal data (Better Auth's `user`, profile fields). Training programs and workout history are personal to the individual user, not shared across a workspace, so they follow the user-owned pattern. The `projects` module in `packages/db/src/schema/projects.ts` is the reference for Drizzle conventions.

The nutrition module already in the app establishes the pattern for a personal-data module in this codebase: API routes under `/api/<module>`, a `features/<module>` directory in `apps/web`, and a `(shell)/<module>/page.tsx` with tabs.

## Goals / Non-Goals

**Goals:**
- User-scoped (not workspace-scoped) training data: programs, exercises, sessions, sets.
- Four API route files under `packages/api/src/routes/sport/`: programs, exercises, sessions, history.
- Five Drizzle schema tables in `packages/db/src/schema/`: `sport_programs`, `sport_program_days`, `sport_exercises`, `sport_sessions`, `sport_session_sets`.
- A single page at `/sport` with four tabs mirroring the nutrition page pattern.
- Client-side rest timer (plain `setInterval`) — no server involvement.

**Non-Goals:**
- Shared/collaborative workout data (no `organization_id`).
- AI-generated programs or coach suggestions — the spec explicitly excludes imposed sessions.
- Push notifications for rest timer.
- Video hosting — demo media is a URL field only.
- Offline / PWA support.

## Decisions

### User-owned data (not workspace-owned)
Training programs are personal. Using `user_id` (FK → `user.id`, cascade delete) instead of `organization_id` avoids a user seeing different programs when they switch workspaces, which would be confusing for a fitness tracker.

_Alternative_: Workspace-owned. Rejected — training history belongs to the person, not the team.

### Built-in exercises as seeded rows, not hardcoded constants
Built-in exercises live in the `sport_exercises` table with `user_id = NULL` (a convention borrowed from role/template patterns). The API filters them alongside user exercises. This avoids a parallel data structure and lets the seed script manage them.

_Alternative_: Hardcode built-ins as TypeScript constants. Rejected — harder to extend and inconsistent with the DB-as-source-of-truth pattern.

### Single `sport_session_sets` table, no denormalisation
Sets store `exercise_id`, `weight_kg` (nullable float), `reps`, `note` (nullable text), and `set_index` (order within the session for that exercise). Personal records are derived at query time (MAX aggregation), not cached, to avoid staleness on edit.

_Alternative_: Cache PRs in a separate `sport_prs` table. Rejected — adds write complexity for a small performance gain; a simple aggregation over `sport_session_sets` is fast enough at the data volumes of a personal tracker.

### Exercise name snapshot on delete
When a custom exercise is deleted, existing `sport_session_sets` rows keep `exercise_id` as a nullable FK (set null on delete) and the exercise name is copied into a `exercise_name_snapshot` text column at set-creation time. History rows therefore remain readable after the exercise is gone.

_Alternative_: Soft-delete exercises. Rejected — adds complexity and a `deleted_at` filter to every query.

### Tab-based UI at `/sport`
Four tabs (Programs, Exercise Library, Workout, History) under `AppShell`, identical structure to the nutrition page. No nested routing needed at this stage.

_Alternative_: Sub-routes (`/sport/programs`, `/sport/exercises`, …). Deferred — tabs keep the implementation minimal; sub-routes can be added later without changing the spec.

### Route organisation
Four route files inside `packages/api/src/routes/sport/`: `programs.ts`, `exercises.ts`, `sessions.ts`, `history.ts`, mounted at `/api/sport/programs`, `/api/sport/exercises`, `/api/sport/sessions`, `/api/sport/history`. Each uses `requireUser` as the only auth guard (personal data, no org role required).

## Risks / Trade-offs

- **`user_id = NULL` sentinel for built-in exercises** could confuse future contributors expecting all rows to be owned. A code comment in the schema explains the convention.
- **Aggregated PRs on every history request** may be slow at large set counts. Acceptable for a personal tracker; a caching layer can be added later without spec changes.
- **No organisation-level visibility** means a workspace admin cannot see a member's workouts. This is intentional (personal data) but should be noted for any future team-training feature.

## Migration Plan

1. Add five new schema files to `packages/db/src/schema/`.
2. Run `pnpm db:generate` and `pnpm db:migrate` (or `pnpm db:reset` during development before release).
3. Seed built-in exercises via `tooling/scripts/seed.ts`.
4. No data migration needed — all tables are new.
5. Rollback: drop the five tables; no existing data affected.
