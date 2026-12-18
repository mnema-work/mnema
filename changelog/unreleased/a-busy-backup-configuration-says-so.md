Fixed

- **A setup that waits on another says so about `backup.json`.** When a second backup setup held the file that keeps
  each project's folder for more than two seconds, the refusal was the record's own sentence about a tail being
  written by another session, which sent a person looking for a second agent. It now says that `backup.json` is being
  changed by another backup setup, which process holds its lock, to run the command again when that one has finished,
  and which lock file to delete if no mnema is running. Nothing was changed, as before.
