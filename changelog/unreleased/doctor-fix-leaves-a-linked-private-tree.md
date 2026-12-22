Fixed

- **`mnema doctor --fix private-tree` does not follow a symlinked private tree.** An old `.mnema/private/` that is, holds or is reached through a symbolic link is left as it is, and `mnema doctor` says so. So is one with a file or a folder you cannot read.
