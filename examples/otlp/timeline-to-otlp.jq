# Turns what `mnema timeline <id> --json` prints into one OTLP/JSON trace: one span per entry.
#
# It reads the envelope of each entry and nothing else: `at`, `kind`, `who`, `subject`, `role`
# and `scope`. It never reads the whole event the entry also carries, so no title, rationale,
# note or payload can leave through it. Needs jq 1.6 or later.
#
# A span id is the last ten digits of the trace id and then the entry's place, counted from one.
# It is never all zeros, which OpenTelemetry does not allow, and it differs from one record to
# another, which a backend that holds span ids unique across traces needs. The place has six
# digits, so the ids of a timeline of a million entries or more repeat.

# `at` in nanoseconds since the epoch, as a string of digits. `fromdateiso8601` takes no
# fraction of a second, so the milliseconds are cut off first and put back after.
def nanoseconds:
  capture("^(?<whole>[^.Z]+)(?:[.](?<fraction>[0-9]+))?Z$") as $at
  | (($at.whole + "Z") | fromdateiso8601) as $seconds
  | ((($at.fraction // "") + "000")[0:3]) as $milliseconds
  | ($seconds | tostring) + $milliseconds + "000000";

def attribute($key; $value): { key: $key, value: { stringValue: ($value | tostring) } };

(.[0].subject // "" | gsub("-"; "")) as $trace
| {
    resourceSpans: [
      {
        resource: { attributes: [attribute("service.name"; "mnema")] },
        scopeSpans: [
          {
            scope: { name: "mnema.timeline" },
            spans: [
              to_entries[]
              | .key as $position
              | .value as $entry
              | ($entry.at | nanoseconds) as $time
              | {
                  traceId: $trace,
                  spanId: ($trace[-10:] + ("00000" + ($position + 1 | tostring))[-6:]),
                  name: $entry.kind,
                  kind: 1,
                  startTimeUnixNano: $time,
                  endTimeUnixNano: $time,
                  attributes: [
                    attribute("mnema.kind"; $entry.kind),
                    attribute("mnema.subject"; $entry.subject),
                    attribute("mnema.who"; $entry.who),
                    attribute("mnema.role"; $entry.role),
                    attribute("mnema.scope"; $entry.scope)
                  ]
                }
            ]
          }
        ]
      }
    ]
  }
