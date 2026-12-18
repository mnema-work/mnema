/**
 * `mnema show` TAKES THE START OF AN ID THAT BEGINS ONE RECORD, AND REFUSES ONE THAT BEGINS SEVERAL.
 *
 * An id quoted short in a conversation, a pull request or a note is its first characters, and
 * `show` answered `No record <word> here.` to it. Ids are UUID version 7, whose first 13 characters
 * are the millisecond of the write, so that start names one record. These cases run the built CLI
 * over a record of each of the five kinds `show` serves, in the public tree and the private one,
 * and hold the start to serve what the whole id serves. They hold the rule itself on ids fed to it,
 * and that the verb refuses a start that several ids share, serving nothing and naming each of them.
 *
 * What it does not cover: the verbs that write. They keep taking whole ids on purpose, because a
 * write against the record a start happened to pick cannot be taken back.
 */

import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DiscoveryEnv } from '@mnema/core';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runDecision } from '../src/commands/decision.js';
import { runInit } from '../src/commands/init.js';
import { runMemory } from '../src/commands/memory.js';
import { runObserve } from '../src/commands/observe.js';
import { runSkill } from '../src/commands/skill.js';
import { runTask } from '../src/commands/task.js';
import { isTheStartOfAnId, resolvePrefix } from '../src/label-as-address.js';
import { MNEMA_CLI } from './support/the-cli.js';

const A = '01a28a34-6938-7000-a910-ac39725260a7';
const B = '01a28a34-6938-7000-8d5f-d7d5eeea0d7b';
const C = '01a28a35-0000-7000-8000-000000000000';

describe('the rule for the start of an id, over the ids found', () => {
  it('names the one id the start begins', () => {
    expect(resolvePrefix('01a28a34-6938', [A])).toEqual({ kind: 'one', id: A });
  });

  it('leaves a start that begins none as typed', () => {
    expect(resolvePrefix('01a28a34-6938', [])).toEqual({ kind: 'as-typed' });
  });

  it('refuses a start that begins several, naming each, and asks for more of the id', () => {
    const resolved = resolvePrefix('01a28a34-6938', [B, A, A]);
    expect(resolved).toMatchObject({ kind: 'many', ids: [A, B].sort() });
    const message = resolved.kind === 'many' ? resolved.message : '';
    expect(message).toContain(A);
    expect(message).toContain(B);
    expect(message).toContain('Type more of the id.');
  });

  it('reads as typed a word under eight characters, a whole id, a label and anything not hex', () => {
    for (const word of ['01a28a3', A, 'ADR-1', 'task-1', '01a28a34-69g8']) {
      expect(isTheStartOfAnId(word)).toBe(false);
      expect(resolvePrefix(word, [A, B, C])).toEqual({ kind: 'as-typed' });
    }
  });
});

describe('mnema show <the start of an id>', () => {
  let sandbox: string;
  let repo: string;
  let env: DiscoveryEnv;
  const records: { kind: string; scope: string; id: string }[] = [];

  /** Runs the built CLI in the repository, under a home of the sandbox's own. */
  const show = (...args: string[]) => {
    const run = spawnSync(process.execPath, [MNEMA_CLI, 'show', ...args], {
      cwd: repo,
      env: {
        HOME: join(sandbox, 'home'),
        XDG_DATA_HOME: join(sandbox, 'data'),
        PATH: process.env.PATH ?? '',
      },
      encoding: 'utf-8',
    });
    return { status: run.status, out: run.stdout, err: run.stderr };
  };

  beforeAll(() => {
    sandbox = mkdtempSync(join(tmpdir(), 'mnema-show-start-'));
    repo = join(sandbox, 'repo');
    mkdirSync(repo, { recursive: true });
    env = { home: join(sandbox, 'home') };
    runInit({ cwd: repo, env });
    const ctx = { cwd: repo, env };
    for (const scope of ['public', 'private'] as const) {
      const made = [
        ['decision', runDecision(ctx, { title: `Use A ${scope}`, rationale: 'Because A.', scope })],
        ['task', runTask(ctx, { title: `Do A ${scope}`, scope })],
        ['memory', runMemory(ctx, { content: `A note ${scope}`, scope })],
        ['skill', runSkill(ctx, { name: `skill-${scope}`, body: 'Do it so.', scope })],
      ] as const;
      for (const [kind, result] of made) {
        if (!result.ok) throw new Error(`setup: ${kind} refused`);
        records.push({ kind, scope, id: result.id });
      }
      const task = records.find((r) => r.kind === 'task' && r.scope === scope)?.id as string;
      const observed = runObserve(ctx, { about: task, topic: 'note', text: 'seen', scope });
      if (!observed.ok) throw new Error('setup: observation refused');
      records.push({ kind: 'observation', scope, id: observed.id });
    }
  });

  afterAll(() => {
    rmSync(sandbox, { recursive: true, force: true });
  });

  it('serves for its first 13 characters what it serves for the whole id, for each kind and tree', () => {
    expect(records.map((r) => `${r.kind} ${r.scope}`).sort()).toHaveLength(10);
    for (const record of records) {
      const whole = show(record.id);
      // Thirteen characters, or more for the rare pair written within one millisecond.
      let length = 13;
      while (
        records.some((r) => r.id !== record.id && r.id.startsWith(record.id.slice(0, length)))
      ) {
        length += 1;
      }
      const start = show(record.id.slice(0, length));
      expect(whole.status, `${record.kind} in ${record.scope}`).toBe(0);
      expect(start, `${record.kind} in ${record.scope}`).toEqual(whole);
    }
    // Its own ceiling: twenty runs of the built CLI, each a node start.
  }, 120_000);

  it('refuses a start that several ids share, serving nothing and naming each', () => {
    // The first eight characters are the high bits of the clock, shared by records written
    // within a minute: take the start the most of them share.
    const byStart = new Map<string, string[]>();
    for (const { id } of records)
      byStart.set(id.slice(0, 8), [...(byStart.get(id.slice(0, 8)) ?? []), id]);
    const [start, ids] = [...byStart.entries()].sort((a, b) => b[1].length - a[1].length)[0] as [
      string,
      string[],
    ];
    expect(ids.length).toBeGreaterThan(1);
    const refused = show(start);
    expect(refused.status).toBe(1);
    expect(refused.out).toBe('');
    expect(refused.err.trim().split('\n')).toHaveLength(1);
    for (const id of ids) expect(refused.err).toContain(id);
    expect(refused.err).toContain('Type more of the id.');
  }, 20_000);

  it('answers as it did a start under eight characters, one that begins nothing, and ADR-1', () => {
    const [first] = records;
    const short = show((first as { id: string }).id.slice(0, 7));
    expect(short.status).toBe(1);
    expect(short.err).toContain(`No record ${(first as { id: string }).id.slice(0, 7)} here.`);
    const nothing = show('ffffffff-ffff');
    expect(nothing.status).toBe(1);
    expect(nothing.err).toContain('No record ffffffff-ffff here.');
    // A label goes the way it went: here two trees each number their own decision ADR-1, so the
    // label is refused with both ids, by the label's own rule and not the start's.
    const label = show('ADR-1');
    expect(label.status).toBe(1);
    expect(label.out).toBe('');
    expect(label.err).toContain('ADR-1 names 2 decisions here');
    for (const decision of records.filter((r) => r.kind === 'decision')) {
      expect(label.err).toContain(decision.id);
    }
  }, 20_000);
});
