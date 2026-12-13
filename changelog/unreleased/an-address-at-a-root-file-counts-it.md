Fixed
Contributor: nightlab-agent

- **An address at a root file counts it before descending into directories.** The project walk visits each
  directory's files first, with files and subdirectories each ordered by name, so a large directory cannot
  consume the walk's ceiling before a root file such as `README.md` is counted.
