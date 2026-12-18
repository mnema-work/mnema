Added

- **A record's timeline can be sent to an observability tool as an OTLP trace.** `examples/otlp/timeline-to-otlp.jq` turns
  what `timeline <id> --json` prints into one OTLP/JSON trace, one span per event, carrying the time and five
  attributes of the envelope (kind, subject, who, role, scope) and never a word of the event itself.
