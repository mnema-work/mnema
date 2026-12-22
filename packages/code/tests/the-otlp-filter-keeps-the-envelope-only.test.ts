/**
 * The OTLP filter in `examples/otlp/` keeps to the envelope: run over a real timeline, it writes
 * one span per event, with the time and the five attributes of the envelope, and no word of what
 * the event says.
 *
 * The timeline is the built binary's own, in a scratch repository with a home of its own, and the
 * filter is the shipped file, run by the `jq` on the PATH. The words are planted where only the
 * payload holds them, so finding one in the trace means the filter read the event.
 */

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MNEMA_CLI } from './support/the-cli.js';

const FILTER = fileURLToPath(
  new URL('../../../examples/otlp/timeline-to-otlp.jq', import.meta.url),
);

/** The only attributes a span may carry: the envelope of the event, in this order. */
const THE_ENVELOPE = ['mnema.kind', 'mnema.subject', 'mnema.who', 'mnema.role', 'mnema.scope'];

let sandbox: string;
let repo: string;
let home: string;

/** Runs the built binary in the scratch repository, in its own home. */
function mnema(args: readonly string[]): { status: number | null; out: string; err: string } {
  const ran = spawnSync(process.execPath, [MNEMA_CLI, ...args], {
    cwd: repo,
    encoding: 'utf-8',
    env: { PATH: process.env.PATH ?? '', HOME: home },
  });
  return { status: ran.status, out: ran.stdout, err: ran.stderr };
}

interface Entry {
  readonly at: string;
  readonly kind: string;
  readonly subject: string;
}

interface Span {
  readonly traceId: string;
  readonly spanId: string;
  readonly name: string;
  readonly startTimeUnixNano: string;
  readonly endTimeUnixNano: string;
  readonly attributes: readonly { readonly key: string; readonly value: { stringValue: string } }[];
}

interface Trace {
  readonly resourceSpans: readonly {
    readonly resource: {
      readonly attributes: readonly { key: string; value: { stringValue: string } }[];
    };
    readonly scopeSpans: readonly {
      readonly scope: { name: string };
      readonly spans: readonly Span[];
    }[];
  }[];
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-otlp-filter-'));
  repo = join(sandbox, 'repo');
  home = join(sandbox, 'home');
  mkdirSync(repo, { recursive: true });
  mkdirSync(home, { recursive: true });
  const initialised = spawnSync('git', ['init', '-q', '.'], { cwd: repo, encoding: 'utf-8' });
  expect(initialised.status, initialised.stderr).toBe(0);
  const founded = mnema(['init', '--yes', '--hosts', 'none']);
  expect(founded.status, founded.err).toBe(0);
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

describe('the OTLP filter', () => {
  it('writes one span per event, with the envelope and never a word of the event', () => {
    const jq = spawnSync('jq', ['--version'], { encoding: 'utf-8' });
    expect(
      jq.error,
      'this test runs the filter with `jq`, which is not on the PATH',
    ).toBeUndefined();

    const recorded = mnema(['decision', 'record', 'zebra-title', 'zebra-rationale']);
    expect(recorded.status, recorded.err).toBe(0);
    const id = /\(([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\)/.exec(
      recorded.out,
    )?.[1];
    expect(id, recorded.out).toBeDefined();

    const timeline = mnema(['timeline', id as string, '--json']);
    expect(timeline.status, timeline.err).toBe(0);
    const entries = JSON.parse(timeline.out) as Entry[];
    expect(entries.length).toBeGreaterThan(0);
    // The words are in what the filter reads from: finding none in the trace means something.
    expect(timeline.out).toContain('zebra-rationale');

    const filtered = spawnSync('jq', ['-f', FILTER], { input: timeline.out, encoding: 'utf-8' });
    expect(filtered.status, filtered.stderr).toBe(0);
    const text = filtered.stdout;
    const trace = JSON.parse(text) as Trace;

    const [resource] = trace.resourceSpans;
    expect(resource?.resource.attributes).toEqual([
      { key: 'service.name', value: { stringValue: 'mnema' } },
    ]);
    const [scope] = resource?.scopeSpans ?? [];
    expect(scope?.scope.name).toBe('mnema.timeline');
    const spans = scope?.spans ?? [];

    expect(spans).toHaveLength(entries.length);
    const traceId = (entries[0] as Entry).subject.replaceAll('-', '');
    expect(traceId).toMatch(/^[0-9a-f]{32}$/);
    spans.forEach((span, at) => {
      const entry = entries[at] as Entry;
      expect(span.traceId).toBe(traceId);
      expect(span.spanId).toMatch(/^[0-9a-f]{16}$/);
      expect(span.name).toBe(entry.kind);
      expect(span.startTimeUnixNano).toMatch(/^[0-9]+$/);
      expect(span.endTimeUnixNano).toBe(span.startTimeUnixNano);
      expect(BigInt(span.startTimeUnixNano)).toBe(BigInt(Date.parse(entry.at)) * 1_000_000n);
      expect(span.attributes.map((attribute) => attribute.key)).toEqual(THE_ENVELOPE);
    });
    expect(new Set(spans.map((span) => span.spanId)).size).toBe(spans.length);
    // An all-zero span id is invalid in OpenTelemetry, and a backend drops the span that has it.
    expect(spans.map((span) => span.spanId)).not.toContain('0'.repeat(16));

    expect(text).not.toContain('zebra-title');
    expect(text).not.toContain('zebra-rationale');
    expect(text).not.toContain('payload');
  });

  it('gives the spans of two records ids of their own', () => {
    // A backend may hold span ids unique across every trace it has (Phoenix does), so ids that
    // only count the position would have the second record sent dropped whole.
    const spanIdsOf = (title: string): string[] => {
      const recorded = mnema(['decision', 'record', title, 'because']);
      expect(recorded.status, recorded.err).toBe(0);
      const id = /\(([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\)/.exec(
        recorded.out,
      )?.[1] as string;
      const timeline = mnema(['timeline', id, '--json']);
      const filtered = spawnSync('jq', ['-f', FILTER], { input: timeline.out, encoding: 'utf-8' });
      expect(filtered.status, filtered.stderr).toBe(0);
      const [resource] = (JSON.parse(filtered.stdout) as Trace).resourceSpans;
      return (resource?.scopeSpans[0]?.spans ?? []).map((span) => span.spanId);
    };

    const first = spanIdsOf('first');
    const second = spanIdsOf('second');

    expect(first.length).toBeGreaterThan(0);
    expect(second).toHaveLength(first.length);
    expect(second.filter((spanId) => first.includes(spanId))).toEqual([]);
  });

  it('never reads the event, so what it does not read cannot leave', () => {
    expect(readFileSync(FILTER, 'utf-8')).not.toContain('.event');
  });
});
