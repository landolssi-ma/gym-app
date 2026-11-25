# Design

## Context

See proposal.md — Why.

The existing code has these specific issues that drive the design:

1. `GET /api/sport/programs` (list) returns programs without days. `DayEditor` casts the program to `unknown` to access `.days`, which is always `undefined` — the editor shows an empty list.
2. `DayEditor` is rendered inline inside the card (`{daysOpen && <DayEditor …/>}`) — expands the card height unpredictably and breaks the grid.
3. `CalendarIcon` is locally aliased to `DumbbellIcon` (shortcut comment in the file).
4. Several strings are hardcoded in English: `"weeks"`, `"Close schedule"`, `"Edit schedule"`, `"Rest"`.
5. Days are always added at `position: 0`; no UI for reordering or editing an existing day.

## Goals / Non-Goals

**Goals:**
- Fix the day list display bug (days always empty).
- Move day editing to a Dialog.
- Add reorder (up/down) and inline edit for days.
- Show a compact day-count summary on the card.
- Fix icon and i18n.
- Add `dayCount` to the list endpoint (avoid N+1 to show summary).

**Non-Goals:**
- Drag-and-drop reordering (up/down buttons are sufficient; shortcut to upgrade later).
- Changing the day data model or adding new fields.
- Any changes to workout execution or history.

## Decisions

### 1. Add `dayCount` to the list endpoint

**Decision**: extend `GET /api/sport/programs` to include `dayCount` per program via a subquery/join.

**Why**: the card needs to show how many days a program has. Without `dayCount`, it must call `GET /api/sport/programs/:id` for every card (N+1). With `dayCount`, the card renders a compact summary ("5 days") immediately.

**How**: use a Drizzle `sql` count subquery in the `select`:
```ts
sql<number>`(select count(*) from ${sportProgramDays} where ${sportProgramDays.programId} = ${sportPrograms.id})::int`.as("dayCount")
```

### 2. Keep the per-program fetch inside `DayEditor`

**Decision**: the Dialog that edits a program's schedule calls `useProgram(id)`, which fetches `GET /api/sport/programs/:id` (already includes full day list).

**Why**: the list endpoint should stay lightweight. Full schedule data is only needed when the user opens the editor dialog, not on first render.

### 3. Up/down buttons for reorder (not drag-and-drop)

**Decision**: each day row has an up (↑) and down (↓) button. Click swaps the `position` values of the two adjacent days via two sequential `PATCH` calls (or a compute step that sets the new position on each end of the swap).

**Why**: drag-and-drop requires a dependency (`@dnd-kit` or similar) that the codebase doesn't use yet. Up/down covers the need with zero new dependencies.

**Shortcut**: drag-and-drop, upgrade when UX warrants it.

### 4. Inline edit row in `DayEditor`

**Decision**: each day row has an "Edit" button that expands an inline form (name, rest toggle, muscle-group chips) pre-filled with current values. Saving calls `PATCH /:id/days/:dayId`.

**Why**: the existing `PATCH` endpoint is complete; only the UI was missing.

### 5. i18n keys

New keys added under `sport.programs` in `en.json`:
- `weeksUnit` — "weeks" (suffix after duration number)
- `editSchedule` — "Edit schedule"
- `closeSchedule` — "Close schedule"
- `daysCount` — "{count} days" (or "1 day")
- `noDays` — "No days yet"
- `reorderUp` — "Move up"
- `reorderDown` — "Move down"
- `editDay` — "Edit day"
- `saveDay` — "Save"

## Data Flow

```
ProgramsPanel
  └─ ProgramsList (usePrograms → GET /programs, now includes dayCount)
       └─ ProgramCard
            ├─ schedule summary: "{dayCount} days" badge
            └─ "Edit schedule" button → opens ScheduleDialog
                 └─ ScheduleDialog (useProgram(id) → GET /programs/:id with days)
                      └─ DayEditorContent
                           ├─ Day row: up/down (PATCH position) | edit expand | delete
                           └─ Add day form (POST /programs/:id/days)
```
