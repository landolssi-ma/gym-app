# Tasks

## 1. Database schema

- [x] 1.1 Add `packages/db/src/schema/sport.ts` with tables `sport_programs` (id, user_id, name, duration_weeks, created_at, updated_at), `sport_program_days` (id, program_id, name, is_rest, muscle_groups text[], position), `sport_exercises` (id, user_id nullable, name, muscle_group, secondary_muscles text[], difficulty, default_sets, default_reps, default_rest_seconds, equipment, demo_url, is_custom, created_at), `sport_sessions` (id, user_id, program_day_id nullable, status, started_at, completed_at), `sport_session_sets` (id, session_id, exercise_id nullable, exercise_name_snapshot, weight_kg, reps, note, set_index); verify `pnpm db:generate` produces a migration with all five tables
- [x] 1.2 Export the new tables from `packages/db/src/schema/index.ts` and verify `pnpm typecheck` passes in `packages/db`
- [x] 1.3 Add built-in exercises (one per muscle group as a minimum set) to `tooling/scripts/seed.ts` with `user_id = NULL`; verify `pnpm db:seed` runs without error and the exercises appear in the database

## 2. API — programs routes

- [x] 2.1 Create `packages/api/src/routes/sport/programs.ts` with `GET /api/sport/programs` (list user's programs), `POST /api/sport/programs` (create), `GET /api/sport/programs/:id` (read with days), `PATCH /api/sport/programs/:id` (update name/duration), `DELETE /api/sport/programs/:id` (delete with cascade), `POST /api/sport/programs/:id/duplicate`; each route runs `requireUser` and scopes all queries to `c.var.userId`; verify cross-account requests return 404
- [x] 2.2 Add `GET /api/sport/programs/:id/days`, `POST /api/sport/programs/:id/days`, `PATCH /api/sport/programs/:id/days/:dayId`, `DELETE /api/sport/programs/:id/days/:dayId` to the same router; verify day mutations on another user's program return 404
- [x] 2.3 Mount the programs router on the Hono app in `packages/api/src/index.ts`; add `GET /api/sport/programs` and all sport routes to `route-table.test.ts`; verify `pnpm test` passes

## 3. API — exercises routes

- [x] 3.1 Create `packages/api/src/routes/sport/exercises.ts` with `GET /api/sport/exercises` (list built-ins + user customs, optional `?group=` filter), `GET /api/sport/exercises/:id`, `POST /api/sport/exercises` (create custom), `PATCH /api/sport/exercises/:id` (custom only, returns 403 on built-in), `DELETE /api/sport/exercises/:id` (custom only, sets FK null on existing sets and copies name snapshot); verify built-in delete returns 403 and cross-account custom edit returns 404
- [x] 3.2 Mount exercises router and add its routes to `route-table.test.ts`; verify `pnpm test` passes

## 4. API — sessions and history routes

- [x] 4.1 Create `packages/api/src/routes/sport/sessions.ts` with `POST /api/sport/sessions` (start, creates `in_progress` session), `POST /api/sport/sessions/:id/sets` (log a set, 409 if session is `completed`), `POST /api/sport/sessions/:id/complete`, `DELETE /api/sport/sessions/:id` (discard in-progress only); verify completed-session mutation returns 409
- [x] 4.2 Create `packages/api/src/routes/sport/history.ts` with `GET /api/sport/history/sessions` (completed sessions, reverse chron) and `GET /api/sport/history/exercises/:exerciseId` (all logged sets + PR); verify cross-account isolation returns only the requesting user's data
- [x] 4.3 Mount both routers, add routes to `route-table.test.ts`; verify `pnpm test` passes

## 5. i18n strings

- [x] 5.1 Add all `sport.*` keys to `packages/i18n/src/en.json`: page title, tab labels (Programs, Exercise Library, Workout, History), form labels, button labels, empty-state messages, error messages; verify `pnpm typecheck` passes (missing key fails typecheck)

## 6. App — feature directory and services

- [x] 6.1 Create `apps/web/features/sport/` with `index.ts`, `services.ts` (typed `hc` calls for all sport endpoints), `hooks.ts` (TanStack Query hooks for each service), and an `index.ts` barrel; verify `pnpm typecheck` passes in `apps/web`
- [x] 6.2 Add a sport nav item to `apps/web/config/nav.ts` with the appropriate icon and label `t("sport.navLabel")`; verify the item appears in the sidebar after a dev server restart

## 7. App — program management UI

- [ ] 7.1 Create `apps/web/features/sport/components/programs-panel.tsx` with list, create, edit, duplicate and delete program flows; use `ConfirmDeleteDialog` for deletion; wrap in `FeatureBoundary` with a skeleton; verify CRUD actions call the correct service methods
- [ ] 7.2 Create the program day schedule editor within `programs-panel.tsx`: add/edit/remove days, set muscle groups or mark as rest; verify day changes persist via the API

## 8. App — exercise library UI

- [ ] 8.1 Create `apps/web/features/sport/components/exercise-library.tsx` with muscle-group filter tabs, exercise card grid, and exercise detail sheet; verify built-in exercises load and filter correctly
- [ ] 8.2 Add create/edit/delete flows for custom exercises within `exercise-library.tsx`; verify that built-in exercises show no edit/delete controls

## 9. App — workout execution UI

- [ ] 9.1 Create `apps/web/features/sport/components/workout-panel.tsx` with program-day selector, exercise list, per-set checkboxes with weight/reps/note inputs, and a Start/Complete/Discard session flow; verify session creation and set logging call the correct service methods
- [ ] 9.2 Add a client-side rest timer (plain `setInterval`, countdown from exercise's `default_rest_seconds`) to the workout panel; verify the timer starts after a set is checked off and can be reset

## 10. App — history and progression UI

- [ ] 10.1 Create `apps/web/features/sport/components/history-panel.tsx` with a completed-session list and an exercise-selector that shows per-exercise weight/reps history table; display the personal record prominently; verify the history loads from the API and shows the correct PR

## 11. App — sport page

- [ ] 11.1 Create `apps/web/app/(app)/(shell)/sport/page.tsx` using `AppShell` with four tabs (Programs, Exercise Library, Workout, History) each rendering the corresponding panel component; verify the page loads at `/sport` with no console errors and all four tabs are navigable

## 12. Integration verification

- [ ] 12.1 Run `pnpm lint` and `pnpm typecheck` across the monorepo; verify both pass with no new errors
- [ ] 12.2 Run `pnpm test` and confirm the route-table test covers every new sport route and no existing test is broken

## Workflow follow-up

- Archive the change after review with `/openspec-archive-change add-sport-module`.
- Sync delta specs to main specs during archive.
