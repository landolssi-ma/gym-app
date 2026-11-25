# Spec Delta

## Purpose

Provides a browsable catalogue of exercises organised by 11 muscle groups, with detailed per-exercise cards, and allows users to create, edit and delete their own custom exercises alongside the built-in ones.

## ADDED Requirements

### Requirement: Browse exercises by muscle group
The system SHALL provide a list of exercises filterable by muscle group; the available groups SHALL be: Glutes, Quadriceps, Hamstrings, Calves, Back, Chest, Shoulders, Biceps, Triceps, Abs, Cardio.

#### Scenario: List all exercises
- **WHEN** an authenticated user requests exercises without a filter
- **THEN** the system returns all built-in and the user's custom exercises

#### Scenario: Filter by muscle group
- **WHEN** an authenticated user requests exercises for a specific muscle group
- **THEN** the system returns only exercises whose primary group matches

#### Scenario: Invalid muscle group rejected
- **WHEN** a request names a muscle group not in the allowed set
- **THEN** the system returns 400 `invalid`

### Requirement: Exercise detail card
Each exercise SHALL carry: name, primary muscle group, secondary muscle groups (zero or more), difficulty level (Beginner/Intermediate/Advanced), default sets, default reps, default rest duration in seconds, required equipment (free text), and an optional demo media URL.

#### Scenario: Read exercise detail
- **WHEN** an authenticated user requests an exercise by id
- **THEN** the system returns all fields of the exercise card

#### Scenario: Unknown exercise
- **WHEN** an exercise id does not exist
- **THEN** the system returns 404

### Requirement: Create a custom exercise
The system SHALL allow an authenticated user to create a custom exercise with the same fields as a built-in exercise; it SHALL be visible only to that user.

#### Scenario: Successful creation
- **WHEN** a user submits a valid exercise with at least a name and primary muscle group
- **THEN** the system creates it and returns it with a generated id and `custom: true`

#### Scenario: Missing required field
- **WHEN** a user submits an exercise without a name or primary muscle group
- **THEN** the system returns 400 `invalid`

### Requirement: Edit a custom exercise
The system SHALL allow the owner to update any field of a custom exercise they created.

#### Scenario: Successful update
- **WHEN** the owner submits changed fields for their custom exercise
- **THEN** the system persists the update and returns the updated card

#### Scenario: Cannot edit built-in exercise
- **WHEN** a user tries to update a built-in exercise
- **THEN** the system returns 403 `forbidden`

#### Scenario: Cross-account isolation
- **WHEN** a user tries to update a custom exercise owned by a different user
- **THEN** the system returns 404

### Requirement: Delete a custom exercise
The system SHALL allow the owner to delete a custom exercise; built-in exercises SHALL NOT be deletable.

#### Scenario: Successful deletion
- **WHEN** the owner deletes their custom exercise
- **THEN** the exercise is removed; session history entries that referenced it retain the exercise name as a snapshot

#### Scenario: Cannot delete built-in exercise
- **WHEN** a user tries to delete a built-in exercise
- **THEN** the system returns 403 `forbidden`
