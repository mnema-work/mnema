Fixed

- **Two processes at the ledger's ceiling keep every line.** `noteSwallowed`, in the product and in the hook copy,
  checked that `log/swallowed.jsonl` existed and then read its size in a second call. Another process could rename
  the file over the older half between the two, the size read threw `ENOENT` and the line was dropped without a
  word. The size is now read in one call that gives 0 for a file that is not there, so the line lands in the new
  file.
