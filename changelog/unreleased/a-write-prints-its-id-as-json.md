Added

- **`mnema task create --json` and `mnema decision record --json` print the new record as one JSON object.** Standard
  output holds the object (`id`, the whole id, with `alias` or `adr`, `scope`, and `descriptionId` or
  `"alreadyRecorded": true` when they apply) and nothing else; the sentences they print without the flag go to
  standard error. Without `--json` both print what they printed before.
