Changed

- **The command reference names everything in the data directory.** The "Layout on disk" block of the command reference
  named only `global/` and `identity/` of `~/.mnema`; it now names every entry the code puts there, the session journal, the
  count of tool calls, the cache, the agents' key roots and what a backup and a restore keep, each with whether the record
  depends on it and whether it is safe to delete. A test holds the block to that list.
