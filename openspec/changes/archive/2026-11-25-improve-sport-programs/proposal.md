# Proposal

## Why

The sport programs panel shipped functional but with several UX bugs and rough edges: the day editor is embedded inline inside each program card (clutters the grid), it fails to show existing days (the list endpoint doesn't include days, so the cast to `unknown` returns undefined), days can't be edited or reordered after creation, and several labels are hardcoded in English instead of going through `t()`.

## What Changes

- Fix the DayEditor so it fetches the program's full day schedule via `useProgram(id)` (the endpoint already returns days; the hook already exists).
- Move the DayEditor out of the inline card expansion and into a dedicated `Dialog` to keep the programs grid clean.
- Show a compact weekly schedule summary in each `ProgramCard` (day names + muscle-group badges, truncated), replacing the broken inline editor.
- Add day editing: an inline edit form in the dialog that patches name, rest flag and muscle groups via the existing `PATCH /api/sport/programs/:id/days/:dayId`.
- Add day reordering via up/down controls that update `position` via the existing `PATCH` endpoint — no new API endpoint needed.
- Replace the `CalendarIcon` shortcut (currently aliased to `DumbbellIcon`) with the proper `CalendarDaysIcon` already exported from `@workspace/ui/components/icons`.
- Complete i18n coverage: move all hardcoded English strings ("weeks", "Edit schedule", "Close schedule", "Rest") into `en.json` under `sport.programs.*`.

## Capabilities

### New Capabilities

_(none — no new API endpoints or system behaviors are introduced)_

### Modified Capabilities

- `sport/programs`: add an explicit requirement that the owner can reorder days by updating their position, and that the program list includes each program's day count so the card can render a schedule summary without an extra fetch.

## Impact

- `apps/web/features/sport/components/programs-panel.tsx` — primary change
- `packages/i18n/src/en.json` — new i18n keys under `sport.programs`
- `packages/api/src/routes/sport/programs.ts` — list endpoint extended to return day count per program
- No schema migration required (all data already exists)
- No new API routes; no breaking changes to existing routes
