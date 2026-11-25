# Proposal

## Why

Users need a self-managed training tool within the app: they want to build, track and iterate on their own workout programs without an imposed coach or auto-generated sessions. Adding a sport module closes the gap between nutrition and exercise tracking, letting the user own her full fitness routine in one place.

## What Changes

- **New sport module** in the app shell: a top-level page at `/sport` with four sub-areas accessible via tabs.
- **Training programs**: create named programs with a weekly day/muscle-group schedule; modify, duplicate or delete them.
- **Exercise library**: a curated catalogue of exercises organised by 11 muscle groups, each with a detailed card (name, group, secondary muscles, difficulty, sets, reps, rest, equipment, demo media); users can add custom exercises.
- **Workout execution**: in-session UI to work through a program day — check off sets, log weight and reps, add notes, and run a rest timer — then save the session.
- **Training history and progression**: per-exercise performance log showing progressive overload and personal records over time.
- **New navigation item** in `config/nav.ts` for the sport section.
- **New API routes** under `/api/sport/*` (programs, exercises, sessions, history).
- **New database tables**: `sport_programs`, `sport_program_days`, `sport_exercises`, `sport_sessions`, `sport_session_sets`.

No breaking changes to existing capabilities.

## Capabilities

### New Capabilities

- `sport/programs`: Create, name, schedule, modify, duplicate and delete training programs; each program has named days with assigned muscle groups.
- `sport/exercise-library`: Browse and filter exercises by muscle group; view detailed exercise cards; create, edit and delete custom exercises.
- `sport/workout-execution`: Execute a program day session: view exercises, log sets (weight, reps, notes), use a rest timer, and save the completed session.
- `sport/training-history`: View per-exercise performance history (date, weight, reps) to track progressive overload and personal records.

### Modified Capabilities

_(none — no existing spec-level behavior changes)_

## Impact

- **`packages/db`**: four to five new Drizzle schema files and a migration; `schema-ownership.test.ts` assertions for every new table.
- **`packages/api`**: new routers in `src/routes/sport/`; new events in `packages/jobs/src/events.ts` if needed.
- **`apps/web`**: new feature directory `features/sport/`, new page tree `app/(app)/(shell)/sport/`, new nav item, i18n keys under `sport.*`.
- **`packages/i18n`**: new `sport.*` keys in `en.json`.
- No new external dependencies anticipated; rest-timer uses a plain `setInterval`.
