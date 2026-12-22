# A timeline as an OTLP trace

A team that watches its agents in an observability tool can put what mnema recorded beside them.
`timeline-to-otlp.jq` turns the history of one record, as `mnema timeline <id> --json` prints it,
into one OpenTelemetry trace written as OTLP/JSON: one span per event, in the order the timeline
gives them. It needs `jq` 1.6 or later. From the root of a project, with `mnema` on the `PATH`:

```sh
mnema timeline <id> --json > timeline.json
jq -f examples/otlp/timeline-to-otlp.jq timeline.json
```

Or in one line: `mnema timeline <id> --json | jq -f examples/otlp/timeline-to-otlp.jq`.

What leaves the machine is the envelope of each event and nothing else: its time, as the span's
start and end, and five attributes, `mnema.kind`, `mnema.subject`, `mnema.who`, `mnema.role` and
`mnema.scope`. The words are not in it: no title, no rationale, no note, nothing of what the
timeline carries under `event`, which the filter never reads. The trace is named after the
record (its id without the dashes), each span id after the record and the event's place in it, and
the resource is `service.name` `mnema`. Sending the trace to Langfuse or Phoenix is on
[its own page](../../docs/a-timeline-in-langfuse-or-phoenix.md).

It is a one-way copy. A backend holds what it was sent where anyone with its keys can change or
delete it, and nothing in the copy proves it matches the record, so `mnema verify` is still how a
record is checked. `packages/code/tests/the-otlp-filter-keeps-the-envelope-only.test.ts` runs the
filter over a real timeline and holds that it keeps to the envelope.
