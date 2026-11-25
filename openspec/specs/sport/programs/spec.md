# sport/programs Specification

## Purpose

TBD

## Requirements

### Requirement: Reorder program days
The system SHALL allow the owner to change the display order of days within a program by updating each day's numeric position through the existing PATCH day endpoint; the list of days returned by the program detail endpoint SHALL be ordered by position ascending.

#### Scenario: Reorder a day upward
- **WHEN** the owner updates a day's position to a lower value than its current position
- **THEN** the day appears earlier in the schedule returned by the program detail endpoint

#### Scenario: Reorder a day downward
- **WHEN** the owner updates a day's position to a higher value than its current position
- **THEN** the day appears later in the schedule returned by the program detail endpoint

### Requirement: Program list includes day count
The system SHALL include the total number of days configured for each program in the program list response, so that clients can display a schedule summary without an additional per-program request.

#### Scenario: List programs returns day counts
- **WHEN** an authenticated user requests their program list
- **THEN** each program object in the response includes a `dayCount` integer equal to the number of days associated with that program

#### Scenario: Program with no days reports zero
- **WHEN** a program has no days configured
- **THEN** its `dayCount` is 0
