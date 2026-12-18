Added

- **`mnema refs --live` reads the links as they act now.** It leaves out a link its author took back, says a link
  asserted more than once (again after a retraction, or by a second identity) as one row, and puts each record's
  state and title on its row, so the open tasks under a parent are `mnema refs <parent> --direction in --live`.
  `--json` carries the same links and the two fields. Without `--live` the answer is what it was.
