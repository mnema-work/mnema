Added

- **A task closes from DRAFT or READY in one command.** `task move complete <id> --note "<text>" --through` writes the
  moves the workflow already has (`submit`, `start`, then `complete`), under one lock, and refuses with nothing written
  when the note is missing or the task is in another state. The format and the readers do not change.
