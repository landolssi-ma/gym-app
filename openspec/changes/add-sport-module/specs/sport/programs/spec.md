# Spec Delta

## Purpose

Lets a user create and self-manage structured training programs: named multi-week plans with a weekly day schedule, each day assigned to one or more muscle groups, with no coach or auto-generated content imposed.

## ADDED Requirements

### Requirement: Create a training program
The system SHALL allow an authenticated user to create a training program by providing a name and an optional duration in weeks, scoped to their account.

#### Scenario: Successful creation
- **WHEN** a user submits a valid program name
- **THEN** the system creates the program and returns it with a generated id

#### Scenario: Blank name rejected
- **WHEN** a user submits an empty or whitespace-only name
- **THEN** the system returns 400 `invalid`

### Requirement: List and read programs
The system SHALL return only the programs owned by the authenticated user; programs from other accounts SHALL NOT be accessible.

#### Scenario: List programs
- **WHEN** an authenticated user requests their program list
- **THEN** the system returns all programs belonging to that user, ordered by creation date descending

#### Scenario: Read single program
- **WHEN** an authenticated user requests a program by id
- **THEN** the system returns the program with its full day schedule

#### Scenario: Cross-account isolation
- **WHEN** a user requests a program id that belongs to a different user
- **THEN** the system returns 404

### Requirement: Update a program
The system SHALL allow the owner to rename a program and change its duration.

#### Scenario: Successful update
- **WHEN** the owner submits a valid updated name or duration
- **THEN** the system persists the change and returns the updated program

#### Scenario: Non-owner update rejected
- **WHEN** a user tries to update a program they do not own
- **THEN** the system returns 404

### Requirement: Delete a program
The system SHALL allow the owner to permanently delete a program and all its associated days and sessions.

#### Scenario: Successful deletion
- **WHEN** the owner deletes a program
- **THEN** the program and all its days are removed; completed sessions referencing it remain in history with a null program reference

#### Scenario: Non-owner deletion rejected
- **WHEN** a user tries to delete a program they do not own
- **THEN** the system returns 404

### Requirement: Duplicate a program
The system SHALL allow the owner to create a full copy of an existing program, including its day schedule.

#### Scenario: Successful duplication
- **WHEN** the owner duplicates a program
- **THEN** the system creates a new program with the same name (suffixed to indicate it is a copy) and an identical day schedule, returning the new program

### Requirement: Manage program days
The system SHALL allow the owner to add, update and remove days within a program; each day SHALL have a name (e.g. "Monday"), a rest flag, and an optional list of target muscle groups.

#### Scenario: Add a day
- **WHEN** the owner adds a day with a name and muscle groups
- **THEN** the system appends the day to the program's schedule

#### Scenario: Mark day as rest
- **WHEN** the owner marks a day as a rest day
- **THEN** the day is stored with no muscle groups and the rest flag set

#### Scenario: Remove a day
- **WHEN** the owner removes a day
- **THEN** the day is deleted from the schedule; existing sessions for that day are unaffected
