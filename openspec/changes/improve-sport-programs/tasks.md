# Tasks

## 1. API — Add `dayCount` to program list

- [x] 1.1 In `packages/api/src/routes/sport/programs.ts`, extend the `GET /` handler to include a `dayCount` subquery (Drizzle `sql` count of `sportProgramDays` where `programId = sportPrograms.id`) in the select columns. Update the `programCols` object or use a separate column alias. Verify that `GET /api/sport/programs` now returns `dayCount` for each program.

## 2. i18n — Add missing keys

- [ ] 2.1 Add the following keys under `sport.programs` in `packages/i18n/src/en.json`: `weeksUnit` ("weeks"), `editSchedule` ("Edit schedule"), `daysCount` ("{count, plural, one {# day} other {# days}}"), `noDays` ("No days yet"), `reorderUp` ("Move up"), `reorderDown` ("Move down"), `editDay` ("Edit"), `saveDay` ("Save changes"). Keep the existing keys unchanged.

## 3. UI — Rewrite `programs-panel.tsx`

- [ ] 3.1 Replace the inline `CalendarIcon` alias (currently `DumbbellIcon`) with the `CalendarDaysIcon` already exported from `@workspace/ui/components/icons`. Add `CalendarDaysIcon` to the import and remove the local alias function.

- [ ] 3.2 Replace the hardcoded `"weeks"` suffix in `ProgramCard` with `t("sport.programs.weeksUnit")`.

- [ ] 3.3 Replace the hardcoded `"Edit schedule"` / `"Close schedule"` button labels with `t("sport.programs.editSchedule")`.

- [ ] 3.4 Add a schedule summary to `ProgramCard`: display `t("sport.programs.daysCount", { count: program.dayCount })` as a small badge or muted text below the program name, using `dayCount` from the updated list response.

- [ ] 3.5 Extract the day editor into a `ScheduleDialog` component: a `Dialog` whose trigger is the "Edit schedule" button on the card. Inside the dialog, call `useProgram(programId)` (already in hooks.ts) to load the program with its full day list. This fixes the bug where days were always empty.

- [ ] 3.6 In `ScheduleDialog`, render each existing day with:
  - Up (↑) and down (↓) buttons that swap positions of adjacent days via `actions.updateDay.mutateAsync` — compute new positions client-side (swap the two values). Disable ↑ for the first day and ↓ for the last.
  - An "Edit" button that expands an inline form pre-filled with the day's current `name`, `isRest` and `muscleGroups`. Submitting calls `actions.updateDay.mutateAsync`. Use `t("sport.programs.editDay")` and `t("sport.programs.saveDay")`.
  - The existing delete button (keep as-is).

- [ ] 3.7 Keep the "Add day" form at the bottom of `ScheduleDialog`, pre-filling `position` with `days.length` so new days are appended in order (instead of always using position 0).

## 4. Verification

- [ ] 4.1 Run `pnpm typecheck` and fix any errors.
- [ ] 4.2 Run `pnpm test` and confirm all tests pass. No new tests are needed (the UI changes are purely presentational and the API change is covered by existing route-table tests).
