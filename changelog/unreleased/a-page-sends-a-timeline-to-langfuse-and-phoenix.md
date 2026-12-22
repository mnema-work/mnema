Added

- **A page on sending a record's timeline to Langfuse or Phoenix.** `docs/a-timeline-in-langfuse-or-phoenix.md` goes from
  `mnema timeline <id> --json` to a trace carrying the envelope only and sends it: to Phoenix through an OpenTelemetry
  Collector (run, with Phoenix 23.2.0), and to Langfuse directly (written from its documentation, not run).
