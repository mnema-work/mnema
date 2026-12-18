/**
 * AN INPUT THAT BREAKS A TOOL'S SCHEMA IS REFUSED, NAMES THE PROPERTY, AND WRITES NOTHING.
 *
 * The server serves an input schema for every tool in `tools/list`, and a call that breaks one is
 * answered before any handler runs, by the SDK and in its own words. No test read those schemas:
 * `a-refusal-leaves-nothing` holds the refusals someone chose by hand, the product's own, and not
 * this kind for every tool.
 *
 * WHAT IS ASSERTED, for every tool the server lists, on a project and a home of its own per tool:
 * - a call with `{}` is an error whose first text names each required property, and where the
 *   schema requires none it is answered: so a field made optional by mistake, which lets `{}` reach
 *   a handler that refuses it on its own, is seen;
 * - for each property, a call with that property alone set to a value of the wrong type (a number
 *   for a text or a choice, a text for a whole number or a list) is an error whose first text names
 *   the property;
 * - after every refused call, the public tree (`.mnema/` of the project) and `git status` are as
 *   they were.
 *
 * Only `isError` and the property's name are held, not the SDK's wording: the words are the SDK's.
 * The one entry a call may leave is the key's installation id in the private tree, which opening a
 * writer mints and no clone receives (the header of `a-refusal-leaves-nothing` says why); this
 * file asks the public tree and git, which is what a clone receives.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runInit } from '../src/commands/init.js';
import { buildMcpServer } from '../src/mcp/server.js';
import { GIT_WITHOUT_MAINTENANCE } from './support/git-without-maintenance.js';
import { isTheDerivedCache } from './support/the-cache-is-not-the-record.js';

/** The part of a property's schema this file reads to pick a value of the wrong type. */
interface PropertySchema {
  readonly type?: string | readonly string[];
  readonly enum?: readonly unknown[];
}

/** A value no schema of that shape accepts, or `undefined` for a shape this file cannot break. */
function wrongFor(schema: PropertySchema): unknown {
  if (schema.enum !== undefined) return 42;
  const type = Array.isArray(schema.type) ? schema.type : [schema.type];
  if (type.includes('string')) return 42;
  if (type.includes('integer') || type.includes('number')) return 'many';
  if (type.includes('array') || type.includes('object') || type.includes('boolean')) {
    return 'not of this shape';
  }
  return undefined;
}

/** Whether `text` names `property` as a word of its own: `id` in `Invalid` is not a naming. */
function names(text: string, property: string): boolean {
  return new RegExp(`(^|[^A-Za-z0-9_])${property}([^A-Za-z0-9_]|$)`).test(text);
}

/** Every directory and every file under `.mnema/` of `project`, each file with its digest. */
function publicTreeOf(project: string): string[] {
  const out: string[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      // The cache a read leaves is derived and is not what this snapshot is about.
      if (isTheDerivedCache(path)) continue;
      const shown = path.slice(project.length + 1);
      if (statSync(path).isDirectory()) {
        out.push(`D ${shown}`);
        walk(path);
      } else {
        out.push(`F ${createHash('sha256').update(readFileSync(path)).digest('hex')} ${shown}`);
      }
    }
  };
  walk(join(project, '.mnema'));
  return out;
}

let p0: string;
let gitHome: string;

const git = (dir: string, ...args: string[]) =>
  spawnSync('git', args, {
    cwd: dir,
    encoding: 'utf-8',
    env: {
      PATH: process.env.PATH ?? '',
      HOME: gitHome,
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_GLOBAL: GIT_WITHOUT_MAINTENANCE,
    },
  });

/** What `git status` says of `project`, every untracked file listed. */
function statusOf(project: string): string {
  const ran = git(project, 'status', '--porcelain', '--untracked-files=all');
  expect(ran.status, ran.stderr).toBe(0);
  return ran.stdout;
}

/** The project and its home as they are before any call: founded, and committed. */
beforeAll(() => {
  p0 = mkdtempSync(join(tmpdir(), 'mnema-a-broken-schema-p0-'));
  gitHome = join(p0, 'git-home');
  const project = join(p0, 'project');
  const home = join(p0, 'home');
  for (const dir of [gitHome, project, home]) mkdirSync(dir, { recursive: true });
  expect(git(project, 'init', '-q').status).toBe(0);
  const founded = runInit({ cwd: project, env: { home } });
  if ('refused' in founded) throw new Error(`init refused: ${JSON.stringify(founded.refused)}`);
  expect(git(project, 'add', '--', '.').status).toBe(0);
  const committed = git(
    project,
    '-c',
    'user.name=example-user-probe',
    '-c',
    'user.email=probe@example.invalid',
    'commit',
    '-q',
    '-m',
    'founded',
  );
  expect(committed.status, committed.stderr).toBe(0);
  expect(statusOf(project)).toBe('');
});

afterAll(() => {
  rmSync(p0, { recursive: true, force: true });
});

describe('an input that breaks a tool’s schema', () => {
  it('is refused for every tool the server lists, names the property, and writes nothing', async () => {
    /** Each tool the server lists, with how many calls broke its schema. */
    const seen: { tool: string; calls: number }[] = [];
    let listed = 0;
    for (let at = 0; ; at += 1) {
      // A project and a home of its own per tool, copied from the one founded once.
      const where = mkdtempSync(join(tmpdir(), 'mnema-a-broken-schema-'));
      try {
        const project = join(where, 'project');
        const home = join(where, 'home');
        cpSync(join(p0, 'project'), project, { recursive: true });
        cpSync(join(p0, 'home'), home, { recursive: true });
        const { server } = buildMcpServer({ cwd: project, env: { home }, log: () => {} });
        const client = new Client({ name: 'claude-code', version: '1.0.0' }, { capabilities: {} });
        const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
        await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
        try {
          const { tools } = await client.listTools();
          listed = tools.length;
          const tool = tools[at];
          if (tool === undefined) break;
          const schema = tool.inputSchema as {
            required?: readonly string[];
            properties?: Record<string, PropertySchema>;
          };
          const asked: {
            args: Record<string, unknown>;
            refused: boolean;
            mustName: readonly string[];
          }[] = [];
          seen.push({ tool: tool.name, calls: 0 });
          // The empty call, asked of every tool: refused naming each field the schema requires, or,
          // where it requires none, answered. A field made optional by mistake is caught by the
          // second half, because its handler is then reached with nothing and refuses on its own.
          const required = schema.required ?? [];
          asked.push({ args: {}, refused: required.length > 0, mustName: required });
          for (const [property, shape] of Object.entries(schema.properties ?? {})) {
            const wrong = wrongFor(shape);
            expect(wrong, `${tool.name}.${property}: a shape this file cannot break`).toBeDefined();
            asked.push({ args: { [property]: wrong }, refused: true, mustName: [property] });
          }
          for (const { args, refused, mustName } of asked) {
            const before = { tree: publicTreeOf(project), status: statusOf(project) };
            const reply = (await client.callTool({ name: tool.name, arguments: args })) as {
              isError?: boolean;
              content?: { type: string; text?: string }[];
            };
            const text = reply.content?.[0]?.text ?? '';
            (seen[seen.length - 1] as { calls: number }).calls += 1;
            expect(reply.isError === true, `${tool.name} ${JSON.stringify(args)}: ${text}`).toBe(
              refused,
            );
            for (const property of mustName) {
              expect(names(text, property), `${tool.name} ${JSON.stringify(args)}: ${text}`).toBe(
                true,
              );
            }
            // An answered empty call is a read the schema lets through, which may build the derived
            // cache beside the record; what it does is its own tool's tests' business, not this file's.
            if (!refused) continue;
            expect(publicTreeOf(project), `${tool.name} ${JSON.stringify(args)}`).toEqual(
              before.tree,
            );
            expect(statusOf(project), `${tool.name} ${JSON.stringify(args)}`).toBe(before.status);
          }
        } finally {
          await client.close();
        }
      } finally {
        rmSync(where, { recursive: true, force: true });
      }
    }
    // Every tool listed was reached, once each, and asked at least the empty call.
    expect(listed).toBeGreaterThan(0);
    expect(seen).toHaveLength(listed);
    expect(new Set(seen.map((one) => one.tool)).size).toBe(listed);
    expect(seen.filter((one) => one.calls === 0)).toEqual([]);
    // Its own ceiling: a project and a home copied per tool and about a hundred calls, each followed by
    // a walk of the tree and a `git status` process.
  }, 120_000);
});
