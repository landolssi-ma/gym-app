# Spec Delta

## Purpose

Records and surfaces a user's completed workout sessions and per-exercise performance history, enabling visualisation of progressive overload and personal records over time.

## ADDED Requirements

### Requirement: List completed sessions
The system SHALL return the user's completed sessions in reverse chronological order, each with its program day name, date, and a summary of sets logged.

#### Scenario: Sessions listed
- **WHEN** an authenticated user requests their session history
- **THEN** the system returns completed sessions belonging to that user, newest first

#### Scenario: Empty history
- **WHEN** the user has no completed sessions
- **THEN** the system returns an empty list

#### Scenario: Cross-account isolation
- **WHEN** a user requests session history
- **THEN** only sessions owned by that user are returned

### Requirement: Per-exercise performance history
The system SHALL return all logged sets for a given exercise across all completed sessions, ordered by session date ascending, so the client can render a progressive overload timeline.

#### Scenario: Exercise history returned
- **WHEN** a user requests history for an exercise they have logged
- **THEN** the system returns a list of entries, each with session date, weight and reps for every set in that session

#### Scenario: No history for exercise
- **WHEN** the user has never logged the requested exercise
- **THEN** the system returns an empty list

### Requirement: Personal records
The system SHALL track the best-ever weight × reps combination per exercise per user and return it alongside the exercise history.

#### Scenario: Personal record included
- **WHEN** a user requests exercise history
- **THEN** the response includes the highest weight and the highest rep count ever recorded for that exercise for that user

#### Scenario: PR updated after new session
- **WHEN** a user completes a session with a new best weight or rep count for an exercise
- **THEN** the personal record for that exercise reflects the new best on the next history request
