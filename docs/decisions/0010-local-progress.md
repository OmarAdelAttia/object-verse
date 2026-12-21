# 0010: Progress stays on the device until there is an account

Accepted, 2026-12-19. The consequence about two tabs is replaced by [0017](0017-merging-progress.md)

## Context

Learning has to be possible without registration. Progress should survive a reload. Accounts and a server are planned for phase 6.

## Decision

Preferences and progress are stored in the local storage of the browser. A `ProgressRepository` reads and writes them, and the session receives it from outside. Tests pass a repository in memory, and phase 6 can pass one that talks to the API.

- The stored value carries a version. Data from another version is ignored.
- Everything that is read is checked field by field, because visitors and extensions can change it.
- If the browser does not store anything, the lesson works and says that the progress will be lost.

## Alternatives

- **Cookies.** Sent to the server with every request, for no benefit.
- **IndexedDB.** Made for large or searchable data. Our progress is a few hundred bytes.
- **An API now.** Would need hosting, accounts and a privacy process for a single lesson.

## Consequences

- No personal data leaves the device, and no consent banner is needed for tracking, because there is none.
- Progress does not move from a phone to a laptop.
- Two open tabs overwrite each other. The last one wins.
- The rules for merging local and synchronized progress are designed in [data models](../architecture/data-models.md#merging-local-and-synchronized-progress).
