/**
 * `task create` AND `decision record` ASKED FOR `--json` PRINT ONE OBJECT ON STANDARD OUTPUT, AND
 * THE SENTENCES THEY PRINT TODAY ON STANDARD ERROR.
 *
 * A script that needed the id of what it had just written had to parse `Created task t-0b76 (<id>)`
 * or search by title, while every verb that reads takes `--json`. These cases drive the program's
 * `run` entry with captured streams: the object holds the whole id and what the result already
 * carried, nothing else is on standard output, every line of today is on standard error, and a
 * decision recorded twice answers the first one's id with `alreadyRecorded`.
 *
 * What it does not cover: the other writes that print their id in a sentence (`observe`,
 * `skill create`, `task handoff`, `link`). Each is its own change.
 */

import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type CliIo, run } from '../src/program.js';

let sandbox: string;
let repo: string;
let originalCwd: string;
let originalXdg: string | undefined;
let originalHome: string | undefined;

/** The CLI's two streams, captured. */
function capture(): { io: CliIo; out: string[]; err: string[] } {
  const out: string[] = [];
  const err: string[] = [];
  return {
    io: { out: (line) => out.push(line), err: (line) => err.push(line), fail: () => {} },
    out,
    err,
  };
}

/** Runs one line of the CLI and returns what it printed on each stream. */
async function mnema(...args: string[]): Promise<{ out: string[]; err: string[] }> {
  const c = capture();
  await run(args, c.io);
  return { out: c.out, err: c.err };
}

beforeEach(async () => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-json-write-'));
  repo = join(sandbox, 'repo');
  mkdirSync(repo, { recursive: true });
  originalCwd = process.cwd();
  originalXdg = process.env.XDG_DATA_HOME;
  originalHome = process.env.HOME;
  process.env.XDG_DATA_HOME = join(sandbox, 'data');
  process.env.HOME = join(sandbox, 'home');
  delete process.env.MNEMA_RUN;
  process.chdir(repo);
  await mnema('init');
});

afterEach(() => {
  process.chdir(originalCwd);
  if (originalXdg === undefined) delete process.env.XDG_DATA_HOME;
  else process.env.XDG_DATA_HOME = originalXdg;
  if (originalHome === undefined) delete process.env.HOME;
  else process.env.HOME = originalHome;
  rmSync(sandbox, { recursive: true, force: true });
});

const A_WHOLE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('a write asked for --json prints one object', () => {
  it('task create: the whole id, the alias and the tree on stdout, today’s lines on stderr', async () => {
    const plain = await mnema('task', 'create', 'without json');
    const asked = await mnema('task', 'create', 'x', '--description', 'what it is', '--json');
    const task = JSON.parse(asked.out.join('\n')) as Record<string, string>;
    expect(Object.keys(task).sort()).toEqual(['alias', 'descriptionId', 'id', 'scope']);
    expect(task.id).toMatch(A_WHOLE_ID);
    expect(task.alias).toMatch(/^t-/);
    expect(task.scope).toBe('public');
    expect(task.descriptionId).toMatch(A_WHOLE_ID);
    // The sentences of today, every one, on the other stream and in the same order.
    expect(asked.err[0]).toBe(`Created task ${task.alias} (${task.id})`);
    expect(asked.err[1]).toBe(`  The description is observation ${task.descriptionId} about it.`);
    expect(asked.err).toHaveLength(plain.out.length + 1);
  });

  it('decision record: the id, the label and the tree, and the same id again with alreadyRecorded', async () => {
    const first = await mnema('decision', 'record', 'Use A', 'Because A.', '--json');
    const decision = JSON.parse(first.out.join('\n')) as Record<string, unknown>;
    expect(decision).toEqual({
      id: expect.stringMatching(A_WHOLE_ID),
      adr: 'ADR-1',
      scope: 'public',
    });
    expect(first.err[0]).toBe(`Recorded decision ADR-1 (${decision.id})`);
    expect(first.err.length).toBeGreaterThan(1);

    const again = await mnema('decision', 'record', 'Use A', 'Because A.', '--json');
    expect(JSON.parse(again.out.join('\n'))).toEqual({ ...decision, alreadyRecorded: true });
    expect(again.err).toHaveLength(1);
  });

  it('without --json, prints on stdout what it printed before and nothing on stderr', async () => {
    const task = await mnema('task', 'create', 'plain');
    expect(task.out[0]).toMatch(/^Created task t-\S+ \([0-9a-f-]{36}\)$/);
    expect(task.err).toEqual([]);
    const decision = await mnema('decision', 'record', 'Use B', 'Because B.');
    expect(decision.out[0]).toMatch(/^Recorded decision ADR-1 \([0-9a-f-]{36}\)$/);
    expect(decision.err).toEqual([]);
  });
});
