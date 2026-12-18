// @reads-the-tree
/**
 * EVERY REPLY TO AN INPUT ITS SCHEMA ACCEPTS IS AN ANSWER OR A `Refused (CODE): ` LINE, AND A
 * REFUSAL WRITES NOTHING.
 *
 * The server speaks to agents through the tools it lists, each with an input schema it serves in
 * `tools/list`. A refusal the product makes leaves through one function, `refused` in
 * `src/mcp/server.ts`, as `isError: true` and a first text block `Refused (CODE): message`.
 * `an-input-that-breaks-a-schema-is-refused-and-writes-nothing.test.ts` holds what the SDK does
 * with an input the schema refuses; `a-refusal-leaves-nothing.test.ts` holds the refusals someone
 * chose by hand. This file draws inputs the served schema ACCEPTS, so they reach the handler, and
 * holds every reply to the product's shape, so a refusal worded another way, or a refusing path
 * that writes before it refuses, is found by a case nobody chose.
 *
 * THE GENERATOR reads the schema as `tools/list` serves it, not a copy, so a tool added tomorrow
 * is covered. It knows the keywords the server serves today: `type` (`object`, `string`,
 * `integer`, `array`), `required`, `enum`, `minLength`, `exclusiveMinimum`, `maximum`, `items`,
 * `minItems`, and `additionalProperties: false` (only the listed properties are drawn). `$schema`
 * and `description` say nothing about a value and are passed over. Any other keyword THROWS, so a
 * new one is never skipped in silence.
 *
 * WHAT IS HELD, for every drawn call, on a project and a home of their own copied from one
 * founded once:
 * - the reply is a success, or `isError: true` with a first text block that starts `Refused (`,
 *   a code of capital letters and underscores, then `): `;
 * - after a refusal, the public tree (`.mnema/` of the project) and `git status` are as they were
 *   before the call, the empty `locks/` directory a write's hold makes aside. The one entry a call may leave is the key's installation id in the private
 *   tree, which opening a writer mints and no clone receives (the header of
 *   `a-refusal-leaves-nothing` says why); this file asks the public tree and git, which is what a
 *   clone receives.
 *
 * The seed is fixed so the CI is the same run every time; `FC_SEED` explores another.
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
import fc from 'fast-check';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runInit } from '../src/commands/init.js';
import { buildMcpServer } from '../src/mcp/server.js';
import { GIT_WITHOUT_MAINTENANCE } from './support/git-without-maintenance.js';
import { isTheDerivedCache } from './support/the-cache-is-not-the-record.js';

const SEED = Number(process.env.FC_SEED);

/** How many inputs are drawn for each tool. */
const RUNS_PER_TOOL = 6;

/** The first text block of a refusal the product makes. */
const THE_SHAPE_OF_A_REFUSAL = /^Refused \([A-Z_]+\): /;

/** A schema as `tools/list` serves it, read only through `arbitraryFor`. */
type Schema = Readonly<Record<string, unknown>>;

/** The keywords that say nothing about a value. */
const ANNOTATIONS = new Set(['$schema', 'description']);

/** The keywords the generator reads, per type. Anything else throws. */
const UNDERSTOOD: Readonly<Record<string, ReadonlySet<string>>> = {
  object: new Set(['type', 'properties', 'required', 'additionalProperties']),
  string: new Set(['type', 'minLength', 'enum']),
  integer: new Set(['type', 'exclusiveMinimum', 'maximum']),
  array: new Set(['type', 'items', 'minItems']),
};

/** Values that satisfy `schema`, drawn by fast-check; throws on a keyword it does not know. */
function arbitraryFor(schema: Schema, where: string): fc.Arbitrary<unknown> {
  const type = schema.type;
  if (typeof type !== 'string' || !(type in UNDERSTOOD)) {
    throw new Error(`${where}: a type this generator does not draw: ${JSON.stringify(type)}`);
  }
  const known = UNDERSTOOD[type] as ReadonlySet<string>;
  for (const keyword of Object.keys(schema)) {
    if (!ANNOTATIONS.has(keyword) && !known.has(keyword)) {
      throw new Error(`${where}: a keyword this generator does not read: ${keyword} (${type})`);
    }
  }
  switch (type) {
    case 'string': {
      if (schema.enum !== undefined) return fc.constantFrom(...(schema.enum as unknown[]));
      return fc.string({ minLength: (schema.minLength as number | undefined) ?? 0 });
    }
    case 'integer': {
      const above = schema.exclusiveMinimum as number | undefined;
      const max = schema.maximum as number | undefined;
      return fc.integer({
        min: above === undefined ? Number.MIN_SAFE_INTEGER : above + 1,
        max: max ?? Number.MAX_SAFE_INTEGER,
      });
    }
    case 'array': {
      const items = schema.items as Schema | undefined;
      if (items === undefined) throw new Error(`${where}: an array with no items schema`);
      return fc.array(arbitraryFor(items, `${where}[]`), {
        minLength: (schema.minItems as number | undefined) ?? 0,
        maxLength: 3,
      });
    }
    default: {
      // An object: every required property drawn, every other one drawn or left out.
      if (schema.additionalProperties !== false) {
        throw new Error(`${where}: an object that takes properties it does not list`);
      }
      const properties = (schema.properties ?? {}) as Record<string, Schema>;
      const required = new Set((schema.required ?? []) as string[]);
      const shape: Record<string, fc.Arbitrary<unknown>> = {};
      for (const [name, property] of Object.entries(properties)) {
        shape[name] = arbitraryFor(property, `${where}.${name}`);
      }
      return fc.record(shape, {
        requiredKeys: Object.keys(properties).filter((name) => required.has(name)),
      });
    }
  }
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
        // Not the `locks/` directory itself: a write takes the tail's hold before its handler
        // decides, and that hold makes the directory its lock lives in. Git keeps it out and no
        // clone receives it; a file left inside it is still listed.
        if (shown !== join('.mnema', 'locks')) out.push(`D ${shown}`);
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

/** A served project and home of their own, copied from the one founded once, and a client. */
async function connected(): Promise<{
  project: string;
  client: Client;
  done: () => Promise<void>;
}> {
  const where = mkdtempSync(join(tmpdir(), 'mnema-a-valid-input-'));
  const project = join(where, 'project');
  const home = join(where, 'home');
  cpSync(join(p0, 'project'), project, { recursive: true });
  cpSync(join(p0, 'home'), home, { recursive: true });
  const { server } = buildMcpServer({ cwd: project, env: { home }, log: () => {} });
  const client = new Client({ name: 'claude-code', version: '1.0.0' }, { capabilities: {} });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([client.connect(clientTransport), server.connect(serverTransport)]);
  return {
    project,
    client,
    done: async () => {
      await client.close();
      rmSync(where, { recursive: true, force: true });
    },
  };
}

/** The project and its home as they are before any call: founded, and committed. */
beforeAll(() => {
  p0 = mkdtempSync(join(tmpdir(), 'mnema-a-valid-input-p0-'));
  gitHome = join(p0, 'git-home');
  const project = join(p0, 'project');
  const home = join(p0, 'home');
  for (const dir of [gitHome, project, home]) mkdirSync(dir, { recursive: true });
  expect(git(project, 'init', '-q').status).toBe(0);
  const founded = runInit({ cwd: project, env: { home } });
  if ('refused' in founded) throw new Error(`init refused: ${JSON.stringify(founded.refused)}`);
  // Every file init wrote, named one by one: the record and the instructions it hands each host.
  const written = git(project, 'ls-files', '--others', '--exclude-standard', '-z');
  const paths = written.stdout.split('\0').filter((path) => path !== '');
  expect(git(project, 'add', '--', ...paths).status).toBe(0);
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

describe('an input every tool’s served schema accepts', () => {
  it('is answered, or refused as `Refused (CODE): ` with nothing written, for every tool listed', async () => {
    const listing = await connected();
    const { tools } = await listing.client.listTools().finally(listing.done);
    expect(tools.length).toBeGreaterThan(0);

    /** Each tool, with how many drawn calls it answered and how many it refused. */
    const seen = new Map<string, { answered: number; refused: number }>();
    for (const tool of tools) {
      const counts = { answered: 0, refused: 0 };
      seen.set(tool.name, counts);
      const inputs = arbitraryFor(tool.inputSchema as Schema, tool.name);
      await fc.assert(
        fc.asyncProperty(inputs, async (args) => {
          const { project, client, done } = await connected();
          try {
            const before = { tree: publicTreeOf(project), status: statusOf(project) };
            const reply = (await client.callTool({
              name: tool.name,
              arguments: args as Record<string, unknown>,
            })) as { isError?: boolean; content?: { type: string; text?: string }[] };
            const said = `${tool.name} ${JSON.stringify(args)}`;
            if (reply.isError !== true) {
              counts.answered += 1;
              return;
            }
            counts.refused += 1;
            const first = reply.content?.[0];
            expect(first?.type, said).toBe('text');
            expect(first?.text ?? '', said).toMatch(THE_SHAPE_OF_A_REFUSAL);
            expect(publicTreeOf(project), said).toEqual(before.tree);
            expect(statusOf(project), said).toBe(before.status);
          } finally {
            await done();
          }
        }),
        { seed: SEED, numRuns: RUNS_PER_TOOL },
      );
    }

    // Every tool listed was drawn for, the number of times asked.
    expect([...seen.keys()].sort()).toEqual(tools.map((tool) => tool.name).sort());
    for (const [name, { answered, refused }] of seen) {
      expect(answered + refused, name).toBeGreaterThanOrEqual(RUNS_PER_TOOL);
    }
    // Its own ceiling: a project and a home copied per drawn call, a server over each, and a walk of
    // the tree and a `git status` process around every call.
  }, 120_000);
});
