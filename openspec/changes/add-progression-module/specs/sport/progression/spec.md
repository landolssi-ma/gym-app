# sport/progression Specification — DELTA

## Purpose

Lets a signed-in user build a private photo journal of their physical transformation. They upload photos with a date and description, browse them in reverse-chronological order, and delete them when no longer wanted.

## ADDED Requirements

### Requirement: Photos are uploaded through the standard file pipeline

A user SHALL upload a progression photo using the existing three-step file upload flow (declare → PUT to presigned URL → confirm). The purpose `progression-photo` SHALL be accepted and SHALL enforce images only (JPEG, PNG, WebP) with a maximum size of 10 MB. File bytes SHALL never pass through the app server.

#### Scenario: Disallowed content type is rejected
Given a user declares a file with purpose `progression-photo` and a non-image content type (e.g. `application/pdf`), when the declaration is submitted, then the API SHALL return 400 `invalid_file`.

#### Scenario: Oversized image is rejected
Given a user declares an image larger than 10 MB with purpose `progression-photo`, when the declaration is submitted, then the API SHALL return 400 `invalid_file`.

---

### Requirement: A photo record is created after upload confirmation

After confirming a file upload, a user SHALL create a photo record by supplying the confirmed `fileId`, an optional `description` (max 500 characters), and a `takenAt` date (the calendar date the photo was taken). The system SHALL store the record linked to the authenticated user. `takenAt` SHALL be a date, not a datetime — time-of-day is not stored.

#### Scenario: Missing fileId is rejected
Given a create request with no `fileId`, the API SHALL return 400 `invalid`.

#### Scenario: File belonging to another user is rejected
Given a `fileId` that belongs to a different user's confirmed file, the API SHALL return 404 `not_found` as if the file did not exist.

#### Scenario: Description exceeds max length
Given a `description` longer than 500 characters, the API SHALL return 400 `invalid`.

---

### Requirement: Photos are listed in reverse-chronological order

A user SHALL retrieve their progression photos ordered by `takenAt` descending (most recent first), with ties broken by `createdAt` descending. Each item in the response SHALL include the photo record fields and a signed download URL valid for 5 minutes. The list SHALL include only photos belonging to the authenticated user.

#### Scenario: Empty list when no photos exist
Given a user with no progression photos, the list endpoint SHALL return an empty array and 200.

---

### Requirement: A photo is deleted by its owner

A user SHALL delete a progression photo by its id. The system SHALL remove the stored object from the bucket and then delete the database record. Deleting an object already absent from the bucket SHALL still succeed. Another user's photo id SHALL return 404 `not_found`.

#### Scenario: Already-deleted object succeeds
Given the stored object has already been removed from the bucket, when the user requests deletion of the photo record, then the API SHALL return 200 and remove the database record.

---

### Requirement: Progression is accessible from the sidebar

The progression feature SHALL appear as a nav item in the application sidebar, below the sport entry. It SHALL be visible to all authenticated users without any role or feature restriction.
