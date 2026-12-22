/**
 * THE HOT PATH, MEASURED: the commands the plugin's `hooks/hooks.json` runs at every edit and when
 * a session opens, started as processes against records of 1,000 and 3,000 decisions, cold and
 * warm, and judged against `budget.json` (`verdict.mjs` says how).
 *
 * WHICH COMMANDS. They are READ from `hooks.json`, not written here, so a hook that changes is a
 * hook that is measured:
 * - the edit: the command of the PreToolUse group for `Write|Edit` that runs the gate for the host
 *   that pushes the rules of the path beside the write (`--host qwen`). Claude Code reaches the same
 *   function through a call into the long-lived server, which is not a process the hook starts; the
 *   command is what a host whose hooks are processes pays at every edit, the same read of the same
 *   record, plus a process;
 * - the opening: the two SessionStart commands every session runs, the document (`session-start`)
 *   and the notes (`session-recall`).
 * A command that is not there is an instrument that measures nothing, so it is refused (exit 2).
 *
 * TWO BUILDS, ONE RUN. A runner is not the same machine every week, so the milliseconds of one
 * week say nothing against those of another. The build under measurement (this repository) is
 * measured beside the FIRST BUILD (the commit `budget.json` names in `firstCommit`, checked out and
 * built in the directory `--first` gives), each with its own hooks file and plugin, on a record its
 * own writer wrote, and the starts of the two alternate, so what loads the machine loads both.
 *
 * COLD AND WARM. Warm is the cache the CLI keeps in the tree already built; cold is the same
 * record with that file deleted before the run, which is a clone's first read.
 *
 * THE SANDBOX. The records are written by `generate.mjs` under the machine's temporary folder with
 * a home of their own, and every command runs with an empty environment but that home, a PATH and
 * what the hook needs: never the real HOME, never this clone's `.mnema/`.
 *
 * IT IS NOT A GATE. A verdict that says "over" opens one issue under a title that never changes (or
 * comments on the open one) and blocks nothing: that is the point of putting the signal there.
 *
 * Usage:
 *   node measure.mjs scan --first <built checkout of the first commit> --out reading.json [--runs 5] [--sizes 1000,3000]
 *   node measure.mjs table reading.json     (the markdown table and the verdict, on stdout)
 *   node measure.mjs tell reading.json      (opens the issue, or comments on it, when over)
 *
 * `scan` refuses a `--first` directory that is not at that commit, and `table` and `tell` refuse a
 * reading that lacks a cell or a sample, so neither can read as within the budget.
 *
 * Exit: 0 it measured, 2 it could not.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { generate, THE_FILE_TO_EDIT } from './generate.mjs';
import { cellKey, judge, median, refuseAPartialReading } from './verdict.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');

/** The title of the one issue, stable on purpose: the next run looks for an open issue by it and comments there. */
export const THE_TITLE = 'The hot path is over its budget';

/**
 * @typedef {{ matcher?: string, type?: string, command?: string }} Hook
 * @typedef {{ name: string, command: string, edit?: true }} Spec
 * @typedef {{ firstCommit: string, runs: number, sizes: number[], generatedInSeconds: number, writes: number, cells: import('./verdict.mjs').Cell[] }} Reading
 * @typedef {{ root: string, specs: Spec[], bin: string, sizes: Record<number, { repo: string, home: string }> }} Build
 */

/** The names of the three commands measured, in the order they are read and printed. */
export const THE_NAMES = /** @type {const} */ ([
  'before an edit',
  'session start, the document',
  'session start, the notes',
]);

/**
 * Reads the three commands out of the hooks file, and refuses one that is not there.
 *
 * @param {{ hooks?: Record<string, { matcher?: string, hooks?: Hook[] }[]> }} hooks
 * @returns {Spec[]}
 */
export function theCommandsOf(hooks) {
  /** @type {(event: string) => Hook[]} */
  const commandsOf = (event) =>
    (hooks.hooks?.[event] ?? []).flatMap((group) =>
      (group.hooks ?? []).map((hook) => ({
        ...hook,
        ...(group.matcher !== undefined ? { matcher: group.matcher } : {}),
      })),
    );
  /** @type {(event: string, label: string, wanted: (hook: Hook & { command: string }) => boolean) => string} */
  const find = (event, label, wanted) => {
    for (const hook of commandsOf(event)) {
      if (hook.type === 'command' && typeof hook.command === 'string') {
        if (wanted({ ...hook, command: hook.command })) return hook.command;
      }
    }
    throw new Error(`hooks.json runs no ${label} command at ${event}`);
  };
  return [
    {
      name: THE_NAMES[0],
      command: find(
        'PreToolUse',
        'gate for the host that pushes the rules of a path',
        (hook) =>
          hook.matcher === 'Write|Edit|NotebookEdit' && hook.command.includes('--host qwen'),
      ),
      edit: true,
    },
    {
      name: THE_NAMES[1],
      command: find('SessionStart', 'session-start', (hook) =>
        hook.command.includes('session-start.mjs'),
      ),
    },
    {
      name: THE_NAMES[2],
      command: find('SessionStart', 'session-recall', (hook) =>
        hook.command.includes('session-recall.mjs'),
      ),
    },
  ];
}

/**
 * A directory with a `mnema` that runs the CLI a checkout built, first on the PATH of its commands.
 *
 * @param {string} into
 * @param {string} root
 * @returns {string}
 */
function shimOf(into, root) {
  const cli = join(root, 'packages', 'code', 'dist', 'bundle', 'cli.js');
  if (!existsSync(cli)) throw new Error(`the CLI is not built (${cli}): run pnpm build first`);
  const bin = join(into, 'bin');
  mkdirSync(bin, { recursive: true });
  writeFileSync(join(bin, 'mnema'), `#!/bin/sh\nexec "${process.execPath}" "${cli}" "$@"\n`);
  chmodSync(join(bin, 'mnema'), 0o755);
  return bin;
}

/**
 * Removes the cache the CLI keeps in a tree, so the next read is a clone's first.
 *
 * @param {string} repo
 */
function goCold(repo) {
  const locks = join(repo, '.mnema', 'locks');
  for (const name of readdirSync(locks)) {
    if (/^projection\.db(-wal|-shm|-journal)?$/.test(name)) rmSync(join(locks, name));
  }
}

/**
 * One start of one command, in milliseconds; refuses a start that did not say what that command says.
 *
 * @param {Spec} spec
 * @param {{ repo: string, home: string }} where
 * @param {Build} build
 * @returns {number}
 */
function runOnce(spec, where, build) {
  const env = {
    HOME: where.home,
    PATH: `${build.bin}:${dirname(process.execPath)}:/usr/bin:/bin`,
    GIT_CONFIG_NOSYSTEM: '1',
    CLAUDE_PLUGIN_ROOT: join(build.root, 'plugin'),
    CLAUDE_PROJECT_DIR: where.repo,
    ...(spec.edit ? { QWEN_PROJECT_DIR: where.repo } : {}),
  };
  const input = spec.edit
    ? JSON.stringify({
        session_id: 'the-hot-path-budget',
        tool_name: 'write_file',
        tool_input: { file_path: join(where.repo, THE_FILE_TO_EDIT), content: 'x' },
      })
    : JSON.stringify({ session_id: 'the-hot-path-budget', hook_event_name: 'SessionStart' });
  const started = process.hrtime.bigint();
  const ran = spawnSync('sh', ['-c', spec.command], {
    cwd: where.repo,
    env,
    input,
    encoding: 'utf-8',
    timeout: 120_000,
  });
  const ms = Number(process.hrtime.bigint() - started) / 1e6;
  if (ran.status !== 0)
    throw new Error(`${spec.name}: exit ${ran.status}: ${ran.stderr.slice(0, 300)}`);
  // A command that printed nothing measured the muteness, not the work: the rules are there to be read.
  if (spec.edit && !ran.stdout.includes('additionalContext')) {
    throw new Error(
      `${spec.name}: the gate pushed no rule for ${THE_FILE_TO_EDIT}, so it read nothing worth timing: ${ran.stdout.slice(0, 200)}`,
    );
  }
  if (!spec.edit && ran.stdout.trim() === '' && spec.name.includes('document')) {
    throw new Error(`${spec.name}: the hook handed no document`);
  }
  return ms;
}

/**
 * Refuses a first build that is not the commit the budget names: any other directory, this checkout
 * among them, would be a comparison of the product with something that is not where it began.
 *
 * @param {string} dir
 * @param {string} firstCommit
 */
export function theFirstBuildAt(dir, firstCommit) {
  const asked = spawnSync('git', ['-C', dir, 'rev-parse', 'HEAD'], { encoding: 'utf-8' });
  const head = asked.status === 0 ? asked.stdout.trim() : undefined;
  if (head === firstCommit) return;
  throw new Error(
    `${dir} is ${head === undefined ? 'not a git checkout' : `at ${head}`}, and the first build is ${firstCommit}: check that commit out in a directory of its own, build it, and give that directory to --first`,
  );
}

/**
 * What a reading asks of the machine it runs on: a build of a checkout with its records, and one
 * timed start. The case that holds the pairing and the alternation hands in its own.
 *
 * @typedef {object} Machine
 * @property {(into: string, root: string, sizes: number[]) => Promise<Build & { writes: number }>} build
 * @property {(spec: Spec, where: { repo: string, home: string }, build: Build, cold: boolean) => number} start
 */

/** @type {Machine} */
const THIS_MACHINE = {
  async build(into, root, sizes) {
    const specs = theCommandsOf(
      JSON.parse(readFileSync(join(root, 'plugin', 'hooks', 'hooks.json'), 'utf-8')),
    );
    const bin = shimOf(into, root);
    const written = await generate(sizes, join(into, 'records'), root);
    return { root, specs, bin, sizes: written.sizes, writes: written.writes };
  },
  start(spec, where, build, cold) {
    if (cold) goCold(where.repo);
    return runOnce(spec, where, build);
  },
};

/**
 * The whole reading: every size, command and state, `runs` samples of each build, alternated.
 *
 * @param {{ sizes: number[], runs: number, first: string, firstCommit: string }} what
 * @param {Machine} [machine]
 * @returns {Promise<Reading>}
 */
export async function scan({ sizes, runs, first, firstCommit }, machine = THIS_MACHINE) {
  theFirstBuildAt(first, firstCommit);
  const base = mkdtempSync(join(tmpdir(), 'mnema-hot-path-'));
  const generating = process.hrtime.bigint();
  const then = await machine.build(join(base, 'first'), resolve(first), sizes);
  const now = await machine.build(join(base, 'now'), resolve(ROOT), sizes);
  const generated = Number(process.hrtime.bigint() - generating) / 1e9;
  /** @type {import('./verdict.mjs').Cell[]} */
  const cells = [];
  for (const size of sizes) {
    for (const [index, spec] of now.specs.entries()) {
      const sides = [then, now].map((build) => {
        const where = build.sizes[size];
        const own = build.specs[index];
        if (where === undefined || own === undefined) {
          throw new Error(`${build.root} has no record of ${size} decisions or no ${spec.name}`);
        }
        return { build, where, spec: own };
      });
      /** @type {(cold: boolean) => number[][]} */
      const sample = (cold) => {
        const samples = sides.map(() => /** @type {number[]} */ ([]));
        for (let run = 0; run < runs; run += 1) {
          // The order turns at every run, so neither build is always the one that starts second.
          for (const side of run % 2 === 0 ? [0, 1] : [1, 0]) {
            const { build, where, spec: own } = /** @type {(typeof sides)[number]} */ (sides[side]);
            samples[side]?.push(machine.start(own, where, build, cold));
          }
        }
        return samples;
      };
      // A first start, not counted: it builds the cache and records the service the edit hook records once per session.
      for (const side of sides) machine.start(side.spec, side.where, side.build, false);
      const warm = sample(false);
      const cold = sample(true);
      for (const [state, [before = [], after = []]] of /** @type {const} */ ([
        ['cold', cold],
        ['warm', warm],
      ])) {
        cells.push({
          command: spec.name,
          state,
          size,
          samples: after,
          median: median(after),
          first: { samples: before, median: median(before) },
        });
      }
    }
  }
  rmSync(base, { recursive: true, force: true });
  const writes = now.writes;
  return { firstCommit, runs, sizes, generatedInSeconds: generated, writes, cells };
}

/**
 * The budget as it applies to a reading: its ratio is between the smallest and the largest size that was read.
 *
 * @param {Reading} reading
 * @param {import('./verdict.mjs').Budget} budget
 * @returns {import('./verdict.mjs').Budget}
 */
export function budgetFor(reading, budget) {
  return { ...budget, small: Math.min(...reading.sizes), large: Math.max(...reading.sizes) };
}

/**
 * The markdown table (size, command, cold or warm, median) and the verdict.
 *
 * @param {Reading} reading
 * @param {import('./verdict.mjs').Budget} written
 * @returns {string}
 */
export function tableOf(reading, written) {
  refuseAPartialReading(reading, THE_NAMES);
  const budget = budgetFor(reading, written);
  const verdict = judge(reading.cells, budget);
  /** @type {(samples: readonly number[]) => string} */
  const range = (samples) =>
    `${Math.min(...samples).toFixed(0)} to ${Math.max(...samples).toFixed(0)} ms`;
  const rows = reading.cells
    .map((c) => {
      const then = /** @type {import('./verdict.mjs').Sampled} */ (c.first);
      const history = budget.first[cellKey(c)];
      return `| ${c.size} | ${c.command} | ${c.state} | ${c.median.toFixed(0)} ms | ${range(c.samples)} | ${then.median.toFixed(0)} ms | ${range(then.samples)} | ${(c.median / then.median).toFixed(2)} | ${typeof history === 'number' ? `${history} ms` : 'not written'} |`;
    })
    .join('\n');
  const ratios = verdict.ratios
    .map((r) => `| ${r.command} | ${r.state} | ${r.ratio.toFixed(2)} | ${budget.ratio} |`)
    .join('\n');
  return [
    `Medians of ${reading.runs} runs per cell, this build beside the first one (${reading.firstCommit}), their starts alternated; the records of ${reading.sizes.join(' and ')} decisions, ${reading.writes} writes for each build, were written in ${reading.generatedInSeconds.toFixed(0)} s in all.`,
    '',
    `The first build may be up to ${budget.factor} times faster than this one. The last column is history, the milliseconds of the runner of the first measurement, and judges nothing.`,
    '',
    '| Decisions | Command | Cache | Median | Range | First build | Its range | Times | History |',
    '|---:|---|---|---:|---|---:|---|---:|---:|',
    rows,
    '',
    `| Command | Cache | ${budget.large}/${budget.small} ratio | Allowed |`,
    '|---|---|---:|---:|',
    ratios,
    '',
    verdict.ok
      ? 'Verdict: within the budget.'
      : `Verdict: OVER the budget.\n\n${verdict.failures.map((f) => `- ${f}`).join('\n')}`,
  ].join('\n');
}

/** @returns {import('./verdict.mjs').Budget} */
const readBudget = () => JSON.parse(readFileSync(join(HERE, 'budget.json'), 'utf-8'));

/**
 * Tells somebody when the reading is over the budget: ONE issue under {@link THE_TITLE}, or a
 * comment on the one that is open. Within the budget it does nothing. The issue book is handed in,
 * so the case that holds this can say what was asked of it without a network.
 *
 * @param {Reading} reading
 * @param {import('./verdict.mjs').Budget} budget
 * @param {{ findOpen: (title: string) => string | undefined, comment: (number: string, body: string) => void, open: (title: string, body: string) => void }} book
 * @param {string} run The address of the run, for whoever reads the issue.
 * @returns {'nothing' | 'commented' | 'opened'}
 */
export function tellSomebody(reading, budget, book, run) {
  refuseAPartialReading(reading, THE_NAMES);
  if (judge(reading.cells, budgetFor(reading, budget)).ok) return 'nothing';
  const body = `${tableOf(reading, budget)}\n\nRun: ${run}`;
  const open = book.findOpen(THE_TITLE);
  if (open !== undefined) {
    book.comment(open, body);
    return 'commented';
  }
  book.open(THE_TITLE, body);
  return 'opened';
}

/** The labels of the issue about the hot path. */
const LABELS = ['ci', 'performance'];

/** The issue book of this repository, through the `gh` of the runner. */
function theIssuesOfThisRepository() {
  const repo = process.env.GITHUB_REPOSITORY ?? '';
  /** @type {(...args: string[]) => string} */
  const gh = (...args) => execFileSync('gh', args, { encoding: 'utf-8' }).trim();
  // `performance` may not exist in the repository yet: make it, and let an existing one stand.
  const ensureLabels = () => {
    try {
      gh(
        'label',
        'create',
        'performance',
        '--repo',
        repo,
        '--color',
        'fbca04',
        '--description',
        'The speed or the weight of something',
      );
    } catch {
      // already there
    }
  };
  /** @type {{ findOpen: (title: string) => string | undefined, comment: (number: string, body: string) => void, open: (title: string, body: string) => void }} */
  const book = {
    findOpen: (title) =>
      gh(
        'issue',
        'list',
        '--repo',
        repo,
        '--state',
        'open',
        '--search',
        `in:title "${title}"`,
        '--json',
        'number',
        '--jq',
        '.[0].number // empty',
      ) || undefined,
    comment: (number, body) => {
      ensureLabels();
      gh('issue', 'edit', number, '--repo', repo, ...LABELS.flatMap((one) => ['--add-label', one]));
      gh('issue', 'comment', number, '--repo', repo, '--body', body);
    },
    open: (title, body) => {
      ensureLabels();
      gh(
        'issue',
        'create',
        '--repo',
        repo,
        '--title',
        title,
        '--body',
        body,
        ...LABELS.flatMap((one) => ['--label', one]),
      );
    },
  };
  return book;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [verb, ...rest] = process.argv.slice(2);
  /** @type {(name: string, fallback: string) => string} */
  const option = (name, fallback) =>
    rest.includes(name) ? (rest[rest.indexOf(name) + 1] ?? fallback) : fallback;
  const reading = () => JSON.parse(readFileSync(rest[0] ?? '', 'utf-8'));
  try {
    const budget = readBudget();
    if (verb === 'scan') {
      const sizes = option('--sizes', `${budget.small},${budget.large}`).split(',').map(Number);
      const first = option('--first', '');
      if (first === '')
        throw new Error(
          `--first is needed: a built checkout of ${budget.firstCommit}, the first build`,
        );
      const scanned = await scan({
        sizes,
        runs: Number(option('--runs', String(budget.runs))),
        first,
        firstCommit: budget.firstCommit,
      });
      writeFileSync(option('--out', 'reading.json'), `${JSON.stringify(scanned, null, 2)}\n`);
      console.log(tableOf(scanned, budget));
    } else if (verb === 'table') {
      console.log(tableOf(reading(), budget));
    } else if (verb === 'tell') {
      const run = `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`;
      console.log(tellSomebody(reading(), budget, theIssuesOfThisRepository(), run));
    } else {
      console.error('usage: node measure.mjs scan|table|tell ...');
      process.exit(2);
    }
  } catch (fault) {
    console.error(`could not measure: ${fault instanceof Error ? fault.message : fault}`);
    process.exit(2);
  }
}
