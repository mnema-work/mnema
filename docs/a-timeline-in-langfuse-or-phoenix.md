# A record's timeline in Langfuse or Phoenix

A team that watches its agents in an observability tool can put what mnema recorded beside them.
This recipe turns the history of one record into an OpenTelemetry trace written as OTLP/JSON, and
sends it to [Langfuse](https://langfuse.com) or [Arize Phoenix](https://arize.com/docs/phoenix).
It needs `mnema`, `jq` 1.6 or later and `curl`; the Phoenix route also needs Docker.

The two routes were not tried the same way. **Phoenix was run**, version 23.2.0 in Docker on one
machine, behind an OpenTelemetry Collector 0.167.0. **Langfuse was not run**: its request below is
written from its documentation as read on 22 December 2026. The outputs on this page come from
those runs, on a scratch project whose record holds made-up words.

## Make the trace from the envelope

[`timeline-to-otlp.jq`](../examples/otlp/timeline-to-otlp.jq) is the filter. It is in this
repository and not in the npm package, so take the file from here and save it where you run the
commands. In your project, with the id of the record you want to send:

```sh
mnema timeline <id> --json > timeline.json
jq -f timeline-to-otlp.jq timeline.json > trace.json
```

**The record's words stay on your machine.** An observability backend should not receive them by
default: they are your reasoning, and whoever has the backend's keys would read them. In each entry
of the timeline the whole event, words included, is under `event`:

```console
$ jq -c '.[0] | keys' timeline.json
["at","event","kind","role","scope","subject","who"]
```

An entry whose event an agent executed also has `which`, the name that agent declared. The filter
does not read it, so the trace does not say which agent acted.

The filter never reads `event` either, so `event.payload` (the title, the rationale, a note) is not in
what it writes. The record used here is a decision to paint a kiosk teal because of an awning:

```console
$ grep -c -i -e teal -e awning timeline.json trace.json
timeline.json:3
trace.json:0
```

The trace has one span for each event. An event is an instant, with no duration and no parent to
give it, so a span starts and ends at the time of its event, and the filter invents no span to hold
them:

```console
$ jq -c '.resourceSpans[0].scopeSpans[0].spans[] | [.name, .traceId, .spanId]' trace.json
["decision.recorded","01a29c2dc4007000a7c780c3fcc62663","c3fcc62663000001"]
["decision.transitioned","01a29c2dc4007000a7c780c3fcc62663","c3fcc62663000002"]
["decision.transitioned","01a29c2dc4007000a7c780c3fcc62663","c3fcc62663000003"]
```

The trace id is the record's id without the dashes. A span id is the last ten digits of that and
the event's place in the timeline, so that two records do not share one. Each span carries five
attributes, and they are all that describes the event:

```console
$ jq -c '.resourceSpans[0].scopeSpans[0].spans[0].attributes[] | [.key, .value.stringValue]' trace.json
["mnema.kind","decision.recorded"]
["mnema.subject","01a29c2d-c400-7000-a7c7-80c3fcc62663"]
["mnema.who","mnid:89d9202880ae47e0bc4ab855dda718e9444351cb73935dc81cb19ed13becb6f0"]
["mnema.role","subject"]
["mnema.scope","public"]
```

`mnema.who` is the identity that signed, and `mnema.scope` is the tree the event is in. A timeline
reads every tree this machine can see, so the envelope of a private event is sent with the rest.

## Send it to Langfuse

Not run here. Langfuse's
[OpenTelemetry page](https://langfuse.com/integrations/native/opentelemetry) says its endpoint takes
OTLP over HTTP as JSON or protobuf (not gRPC), with the secret key as a Bearer token and the project
in a header, so no Collector is needed. Set `LANGFUSE_HOST` to your region's address (such as
`https://cloud.langfuse.com`) or to your own instance (3.22.0 or later, that page says), and put the project's id and secret key in
`LANGFUSE_PROJECT_ID` and `LANGFUSE_SECRET_KEY` from wherever you keep secrets:

```sh
curl -sS "$LANGFUSE_HOST/api/public/otel/v1/traces" \
  -H "Authorization: Bearer $LANGFUSE_SECRET_KEY" \
  -H "langfuse-project-id: $LANGFUSE_PROJECT_ID" \
  -H "x-langfuse-ingestion-version: 4" \
  -H "Content-Type: application/json" \
  --data-binary @trace.json
```

## Send it to Phoenix through a Collector

Phoenix takes OTLP over HTTP at `/v1/traces`, and version 23.2.0 takes it as protobuf only. Sent
the JSON once it was running (it is started below), it answered:

```console
$ curl -sS -w '\n%{http_code}\n' http://127.0.0.1:6006/v1/traces -H 'Content-Type: application/json' --data-binary @trace.json
Unsupported content type: application/json
415
```

A [pull request that makes it take JSON](https://github.com/Arize-ai/phoenix/pull/17586) was open
when this was written. Until a release has it, an OpenTelemetry Collector receives the JSON and
forwards protobuf. Save this as `collector.yaml`:

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318
exporters:
  otlp_http:
    endpoint: http://mnema-otlp-try:6006
service:
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [otlp_http]
```

Then start both, published on this machine's loopback address only:

```sh
docker network create mnema-otlp
docker run -d --name mnema-otlp-try --network mnema-otlp -p 127.0.0.1:6006:6006 \
  -e PHOENIX_ENABLE_AUTH=false -e PHOENIX_TELEMETRY_ENABLED=false \
  arizephoenix/phoenix:version-23.2.0
docker run -d --name mnema-otlp-collector --network mnema-otlp -p 127.0.0.1:4318:4318 \
  -v "$PWD/collector.yaml:/etc/otelcol/config.yaml:ro" \
  otel/opentelemetry-collector:0.167.0
```

`PHOENIX_ENABLE_AUTH=false` is for this local try. Without it, the same container answered the
Collector with 401 and the Collector dropped the spans, while still answering `curl` with success.
For a Phoenix with authentication on, the Collector's exporter needs an API key; this page does not
set one up.

When Phoenix has started (`docker logs mnema-otlp-try` says so), send the trace to the Collector:

```console
$ curl -sS http://127.0.0.1:4318/v1/traces -H 'Content-Type: application/json' --data-binary @trace.json
{"partialSuccess":{}}
```

That is the Collector saying it took the spans, not that Phoenix has them. Wait a few seconds and
ask Phoenix:

```console
$ curl -sS http://127.0.0.1:6006/v1/projects/default/spans | jq -c --arg trace "$(jq -r '.resourceSpans[0].scopeSpans[0].spans[0].traceId' trace.json)" '.data[] | select(.context.trace_id == $trace) | [.name, .context.span_id, .start_time]'
["decision.transitioned","c3fcc62663000003","2026-12-22T05:16:18.207000+00:00"]
["decision.transitioned","c3fcc62663000002","2026-12-22T05:16:14.725000+00:00"]
["decision.recorded","c3fcc62663000001","2026-12-22T05:16:14.725000+00:00"]
```

The trace is also in the `default` project at `http://127.0.0.1:6006`. Its spans carry the time of
each event, so for an older record widen the time range shown.

Sending the same trace again added no span, and sending the record again after it had more events
added only the new ones. When you are done:

```sh
docker rm -f mnema-otlp-try mnema-otlp-collector
docker network rm mnema-otlp
```

## What the copy in a backend is not

It is a one-way copy of the envelope. It is not the record and it proves nothing: the backend holds
a copy that anyone with its keys can change or delete, and nothing in it shows whether it matches.
`mnema verify` is still how a record is checked. It is not kept in step either: you send it when you
choose, and a span id follows the event's place, so if a merge brings in events that fall before
ones already sent, a second send no longer lines up with the first.
