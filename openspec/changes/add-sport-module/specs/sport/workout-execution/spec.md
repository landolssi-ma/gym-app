# Spec Delta

## Purpose

Guides a user through a live workout session for a chosen program day: tracking set completion, logged weight and reps per set, optional notes, and a rest timer, then persisting the saved session for later review.

## ADDED Requirements

### Requirement: Start a workout session
The system SHALL allow an authenticated user to start a session for a specific program day, creating a pending session record.

#### Scenario: Session started
- **WHEN** a user starts a session for a valid program day they own
- **THEN** the system creates a session record in `in_progress` status and returns it with its id and the list of exercises for that day

#### Scenario: Program day not owned
- **WHEN** the program day belongs to a different user
- **THEN** the system returns 404

### Requirement: Log a set
The system SHALL allow the user to record a completed set during a session, capturing weight (optional), actual reps, and an optional note.

#### Scenario: Set logged
- **WHEN** a user submits a set result for an exercise within their active session
- **THEN** the system stores the set and returns the updated session state

#### Scenario: Session not owned
- **WHEN** a user tries to log a set on a session they do not own
- **THEN** the system returns 404

#### Scenario: Completed session is immutable
- **WHEN** a user tries to log a set on a session already in `completed` status
- **THEN** the system returns 409 `invalid`

### Requirement: Rest timer
The system SHALL expose the configured rest duration from the exercise card so the client can display a countdown; the timer logic SHALL run client-side only.

#### Scenario: Rest duration available
- **WHEN** a session is started and exercise data is returned
- **THEN** each exercise includes its default rest duration in seconds so the client can run the timer without an additional request

### Requirement: Save and complete a session
The system SHALL allow the user to mark a session as completed, persisting all logged sets.

#### Scenario: Session completed
- **WHEN** a user submits the complete action on their in-progress session
- **THEN** the session status is set to `completed` and the completed-at timestamp is recorded

#### Scenario: Session with no sets
- **WHEN** a user completes a session that has no logged sets
- **THEN** the system accepts it and marks the session `completed` (empty sessions are valid)

### Requirement: Discard a session
The system SHALL allow the user to discard an in-progress session, removing it and all its logged sets.

#### Scenario: Session discarded
- **WHEN** a user discards their in-progress session
- **THEN** the session and all its set records are permanently deleted
