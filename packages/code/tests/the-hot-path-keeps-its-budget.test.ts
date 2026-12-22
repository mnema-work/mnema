// @reads-the-tree
/**
 * THE HOT PATH KEEPS ITS BUDGET: the verdict, handed measurements it can be wrong about.
 *
 * What runs weekly on a runner writes whole records and times many process starts; what is held
 * here is the half that is not a measurement: the verdict that reads one, the issue it opens or adds
 * to, the commands it takes from the plugin's hooks file, which build is measured beside which and
 * in what order, and the budget file that has to carry a number for every cell. The fixtures are hand-made medians, so each case can say which
 * sentence of the budget it breaks: the time on the large record against the small one, and the time
 * against the first build, measured in the same run on the same machine. A runner that is slower as
 * a whole moves both builds and breaks neither sentence.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import {
  scan,
  THE_TITLE,
  tableOf,
  tellSomebody,
  theCommandsOf,
  theFirstBuildAt,
} from '../../../.github/the-hot-path-budget/measure.mjs';
import { cellKey, judge, median } from '../../../.github/the-hot-path-budget/verdict.mjs';
import { GIT_WITHOUT_MAINTENANCE } from './support/git-without-maintenance.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const read = (path: string): string => readFileSync(join(ROOT, path), 'utf-8');
const BUDGET = JSON.parse(read('.github/the-hot-path-budget/budget.json')) as {
  ratio: number;
  factor: number;
  small: number;
  large: number;
  runs: number;
  first: Record<string, number>;
  firstCommit: string;
};

const COMMANDS = ['before an edit', 'session start, the document', 'session start, the notes'];

type Sampled = { median: number; samples: number[] };
type Cell = Sampled & {
  command: string;
  state: 'cold' | 'warm';
  size: number;
  first?: Sampled;
};

type Where = Pick<Cell, 'command' | 'state' | 'size'>;

/**
 * Every cell of a reading: the median `at` says for the build under measurement, and the one
 * `firstAt` says for the first build (100 ms when the case does not care). The small record is the
 * base.
 */
function reading(
  at: (cell: Where) => number,
  firstAt: (cell: Where) => number = () => 100,
): Cell[] {
  return COMMANDS.flatMap((command) =>
    (['cold', 'warm'] as const).flatMap((state) =>
      [BUDGET.small, BUDGET.large].map((size) => {
        const median = at({ command, state, size });
        const first = firstAt({ command, state, size });
        return {
          command,
          state,
          size,
          median,
          samples: [median],
          first: { median: first, samples: [first] },
        };
      }),
    ),
  );
}

/** The milliseconds of the first runner for a cell, stretched by `times`: what a build takes in a case. */
const atHistory =
  (times: number) =>
  (cell: Where): number =>
    (BUDGET.first[cellKey(cell)] ?? Number.NaN) * times;

/** A first build slow enough that no cell can be over it, for the cases about the ratio alone. */
const slowFirst = () => 1000;

describe('the verdict on a measurement', () => {
  it('is within the budget when the large record costs what the small one does and nothing moved', () => {
    const verdict = judge(
      reading(() => 100),
      BUDGET,
    );
    expect(verdict.failures).toEqual([]);
    expect(verdict.ok).toBe(true);
    expect(verdict.ratios.every((r) => r.ratio === 1)).toBe(true);
  });

  it('allows the growth of the record itself, and not a hair more', () => {
    // 3,000 decisions against 1,000 is three times the records: linear growth is the most allowed.
    const at = (ratio: number) =>
      judge(
        reading((c) => (c.size === BUDGET.large ? 100 * ratio : 100), slowFirst),
        BUDGET,
      );
    expect(at(3).ok).toBe(true);
    const over = at(3.2);
    expect(over.ok).toBe(false);
    expect(over.failures).toHaveLength(6);
    expect(over.failures[0]).toContain('3.20 times');
  });

  it('names the command and the cache of a ratio that is over, and only that one', () => {
    const verdict = judge(
      reading(
        (c) =>
          c.command === 'session start, the document' &&
          c.state === 'cold' &&
          c.size === BUDGET.large
            ? 100 * 3.5
            : 100,
        slowFirst,
      ),
      BUDGET,
    );
    expect(verdict.failures).toHaveLength(1);
    expect(verdict.failures[0]).toContain('session start, the document (cold)');
  });

  it('holds every cell to one and a half times the first build of the same run', () => {
    const at = (ms: number) =>
      judge(
        reading((c) => (c.size === BUDGET.small && c.command === 'before an edit' ? ms : 100)),
        BUDGET,
      );
    expect(at(150).ok).toBe(true);
    const slow = at(151);
    expect(slow.ok).toBe(false);
    expect(slow.failures.some((f) => f.includes('before an edit | cold | 1000'))).toBe(true);
    expect(slow.failures.join('\n')).toContain('151 ms is over 150 ms');
  });

  it('is within when the runner is slow, which both builds show', () => {
    const verdict = judge(reading(atHistory(1.6), atHistory(1.6)), BUDGET);
    expect(verdict.failures).toEqual([]);
  });

  it('is over when the product is slow, which only the build under measurement shows', () => {
    const verdict = judge(reading(atHistory(1.6), atHistory(1)), BUDGET);
    expect(verdict.ok).toBe(false);
    expect(verdict.failures.filter((f) => f.includes('the first build took'))).toHaveLength(12);
  });

  it('fails a cell the first build was not measured at, rather than passing it', () => {
    const cells = reading(() => 100).map((cell) => {
      if (cellKey(cell) !== `before an edit | warm | ${BUDGET.large}`) return cell;
      const { first: _, ...alone } = cell;
      return alone;
    });
    const verdict = judge(cells, BUDGET);
    expect(verdict.ok).toBe(false);
    expect(verdict.failures).toEqual([
      'before an edit | warm | 3000: the first build was not measured for this cell',
    ]);
  });

  it('fails a reading that lacks one of the two sizes', () => {
    const verdict = judge(
      reading(() => 100).filter((c) => c.size === BUDGET.small),
      BUDGET,
    );
    expect(verdict.ok).toBe(false);
    expect(verdict.failures.filter((f) => f.includes('not measured at both'))).toHaveLength(6);
  });

  it('takes the median, the middle sample and the mean of the two middle ones', () => {
    expect(median([9, 1, 5])).toBe(5);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(() => median([])).toThrow();
  });
});

describe('the issue the verdict opens', () => {
  const book = (open?: string) => {
    const done: string[] = [];
    return {
      done,
      findOpen: () => open,
      comment: (number: string) => done.push(`comment on ${number}`),
      open: (title: string) => done.push(`open ${title}`),
    };
  };
  const readingOf = (cells: Cell[]) => ({
    firstCommit: BUDGET.firstCommit,
    runs: 5,
    sizes: [BUDGET.small, BUDGET.large],
    generatedInSeconds: 1,
    writes: 1,
    cells,
  });
  const fine = readingOf(reading(() => 100));
  const over = readingOf(reading((c) => (c.size === BUDGET.large ? 1000 : 100)));

  it('says nothing when the reading is within the budget', () => {
    const issues = book();
    expect(tellSomebody(fine, BUDGET, issues, 'a run')).toBe('nothing');
    expect(issues.done).toEqual([]);
  });

  it('opens one issue under a title that never changes when the reading is over', () => {
    const issues = book();
    expect(tellSomebody(over, BUDGET, issues, 'a run')).toBe('opened');
    expect(issues.done).toEqual([`open ${THE_TITLE}`]);
  });

  it('comments on the issue that is already open, and opens no second', () => {
    const issues = book('41');
    expect(tellSomebody(over, BUDGET, issues, 'a run')).toBe('commented');
    expect(issues.done).toEqual(['comment on 41']);
  });

  it('prints the table the pull request and the summary carry: size, command, cache and median', () => {
    const table = tableOf(over, BUDGET);
    const then = BUDGET.first['before an edit | cold | 3000'];
    expect(table).toContain(
      `| 3000 | before an edit | cold | 1000 ms | 1000 to 1000 ms | 100 ms | 100 to 100 ms | 10.00 | ${then} ms |`,
    );
    expect(table).toContain('| 1000 | session start, the notes | warm | 100 ms |');
    expect(table).toContain(BUDGET.firstCommit);
    expect(table).toContain('Verdict: OVER the budget.');
    expect(tableOf(fine, BUDGET)).toContain('Verdict: within the budget.');
  });
});

describe('a reading with pieces missing', () => {
  const whole = () => reading(() => 100);
  const partial: [string, Cell[], RegExp][] = [
    ['no cells', [], /no cell before an edit \| cold \| 1000/],
    [
      'a command short',
      whole().filter((c) => c.command !== 'session start, the notes'),
      /no cell session start, the notes/,
    ],
    ['a size short', whole().filter((c) => c.size === BUDGET.small), /no cell .* 3000/],
    [
      'no sample of this build',
      whole().map((c) => ({ ...c, samples: [] })),
      /no samples of this build/,
    ],
    [
      'no sample of the first build',
      whole().map((c) => ({ ...c, first: { median: 100, samples: [] } })),
      /no samples of the first build/,
    ],
  ];
  const book = { findOpen: () => undefined, comment: () => {}, open: () => {} };
  const readingOf = (cells: Cell[], sizes = [BUDGET.small, BUDGET.large]) => ({
    firstCommit: BUDGET.firstCommit,
    runs: 5,
    sizes,
    generatedInSeconds: 1,
    writes: 1,
    cells,
  });

  it.each(partial)('is refused, never read as within: %s', (_, cells, message) => {
    expect(() => tableOf(readingOf(cells), BUDGET)).toThrow(message);
    expect(() => tellSomebody(readingOf(cells), BUDGET, book, 'a run')).toThrow(message);
  });

  it('is refused when it was taken at one size, whose ratio with itself is always one', () => {
    const one = readingOf(
      whole().filter((c) => c.size === BUDGET.small),
      [BUDGET.small],
    );
    expect(() => tableOf(one, BUDGET)).toThrow(/two sizes/);
    expect(() => tellSomebody(one, BUDGET, book, 'a run')).toThrow(/two sizes/);
  });
});

describe('the two builds of a run', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'mnema-hot-path-test-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const git = (...args: string[]): string =>
    execFileSync('git', ['-C', scratch, '-c', 'user.name=a', '-c', 'user.email=a@b', ...args], {
      encoding: 'utf-8',
      env: { PATH: process.env.PATH, HOME: scratch, GIT_CONFIG_GLOBAL: GIT_WITHOUT_MAINTENANCE },
    }).trim();
  git('init', '--quiet');
  git('commit', '--quiet', '--allow-empty', '--no-gpg-sign', '-m', 'the first build');
  const head = git('rev-parse', 'HEAD');

  it('takes as the first build only a checkout of the commit it is told', () => {
    expect(() => theFirstBuildAt(scratch, head)).not.toThrow();
    expect(() => theFirstBuildAt(scratch, BUDGET.firstCommit)).toThrow(`at ${head}`);
    expect(() => theFirstBuildAt(join(scratch, 'nowhere'), head)).toThrow('not a git checkout');
  });

  it('refuses from the command line, with exit 2, the checkout measured against itself', () => {
    const measure = join(ROOT, '.github/the-hot-path-budget/measure.mjs');
    // The smallest records and one run: were the refusal gone, the case would fail in seconds.
    const small = ['--sizes', '1,2', '--runs', '1'];
    const out = join(scratch, 'reading.json');
    const ran = spawnSync(
      process.execPath,
      [measure, 'scan', '--first', ROOT, ...small, '--out', out],
      { encoding: 'utf-8', timeout: 60_000 },
    );
    expect(ran.status).toBe(2);
    expect(ran.stderr).toContain(`the first build is ${BUDGET.firstCommit}`);
    expect(ran.stderr).toContain('give that directory to --first');
  });

  it('refuses from the command line, with exit 2, a table of a reading with no cells', () => {
    const file = join(scratch, 'empty.json');
    writeFileSync(file, JSON.stringify({ sizes: [BUDGET.small, BUDGET.large], cells: [] }));
    const ran = spawnSync(
      process.execPath,
      [join(ROOT, '.github/the-hot-path-budget/measure.mjs'), 'table', file],
      { encoding: 'utf-8' },
    );
    expect(ran.status).toBe(2);
    expect(ran.stdout).not.toContain('Verdict');
    expect(ran.stderr).toContain('the reading is not whole');
  });

  it('measures each beside the other, and turns which one starts at every run', async () => {
    const hooks = JSON.parse(read('plugin/hooks/hooks.json'));
    const specs = theCommandsOf(hooks);
    type Start = { build: string; size: string; command: string; cold: boolean; ms: number };
    const starts: Start[] = [];
    // Each build answers in a time of its own, so a sample says which one it came from.
    const took = (root: string) => (root === scratch ? 100 : root === resolve(ROOT) ? 200 : 999);
    const scanned = await scan(
      { sizes: [1, 2], runs: 4, first: scratch, firstCommit: head },
      {
        build: async (_into: string, root: string, sizes: number[]) => ({
          root,
          specs,
          bin: root,
          writes: 1,
          sizes: Object.fromEntries(
            sizes.map((size) => [size, { repo: `${size}`, home: `${size}` }]),
          ),
        }),
        start: (
          spec: { name: string },
          where: { repo: string },
          build: { root: string },
          cold: boolean,
        ) => {
          const ms = took(build.root);
          starts.push({ build: build.root, size: where.repo, command: spec.name, cold, ms });
          return ms;
        },
      },
    );

    expect(scanned.cells).toHaveLength(12);
    for (const cell of scanned.cells) {
      expect(cell.first?.samples).toEqual([100, 100, 100, 100]);
      expect(cell.samples).toEqual([200, 200, 200, 200]);
    }
    for (const size of ['1', '2']) {
      for (const command of COMMANDS) {
        const mine = starts.filter((s) => s.size === size && s.command === command);
        // The first two starts warm the cache and are not counted.
        const counted = mine.slice(2);
        const turns = ['first', 'now', 'now', 'first', 'first', 'now', 'now', 'first'];
        expect(counted.map((s) => (s.ms === 100 ? 'first' : 'now'))).toEqual([...turns, ...turns]);
        expect(counted.map((s) => s.cold)).toEqual([
          ...Array(8).fill(false),
          ...Array(8).fill(true),
        ]);
      }
    }
  });
});

describe('what is measured is what the plugin runs', () => {
  const hooks = JSON.parse(read('plugin/hooks/hooks.json'));

  it('takes the edit gate and the two commands of the opening from the hooks file', () => {
    const specs = theCommandsOf(hooks);
    expect(specs.map((spec: { name: string }) => spec.name)).toEqual(COMMANDS);
    expect(specs[0]?.command).toContain('edit-refuses-a-write.mjs');
    expect(specs[0]?.command).toContain('--host qwen');
    expect(specs[1]?.command).toContain('session-start.mjs');
    expect(specs[2]?.command).toContain('session-recall.mjs');
  });

  it('refuses a hooks file that has lost one of them, because a ruler that measures nothing reads as a pass', () => {
    const without = (event: string, file: string) => ({
      hooks: {
        ...hooks.hooks,
        [event]: hooks.hooks[event].map((group: { hooks: { command?: string }[] }) => ({
          ...group,
          hooks: group.hooks.filter((hook) => !hook.command?.includes(file)),
        })),
      },
    });
    expect(() => theCommandsOf(without('SessionStart', 'session-start.mjs'))).toThrow(
      /session-start/,
    );
    expect(() => theCommandsOf(without('SessionStart', 'session-recall.mjs'))).toThrow(
      /session-recall/,
    );
    expect(() => theCommandsOf(without('PreToolUse', '--host qwen'))).toThrow(/gate/);
  });
});

describe('the budget file', () => {
  it('writes the two numbers of the decision and the sizes it is read at', () => {
    expect(BUDGET).toMatchObject({ ratio: 3, factor: 1.5, small: 1000, large: 3000, runs: 5 });
  });

  it('names the commit of the first build in full', () => {
    expect(BUDGET.firstCommit).toMatch(/^[0-9a-f]{40}$/);
  });

  it('keeps the milliseconds of the first runner for every cell, and for no other', () => {
    const cells = reading(() => 0)
      .map(cellKey)
      .sort();
    expect(Object.keys(BUDGET.first).sort()).toEqual(cells);
    for (const [cell, ms] of Object.entries(BUDGET.first)) {
      expect(ms, cell).toBeGreaterThan(0);
    }
  });
});

describe('the weekly run', () => {
  const workflow = read('.github/workflows/hot-path-budget.yml');

  it('runs weekly and by hand, and a change to the instrument runs it once', () => {
    expect(workflow).toMatch(/schedule:\s*\n\s*#[^\n]*\n\s*#[^\n]*\n\s*- cron: '0 5 \* \* 1'/);
    expect(workflow).toContain('workflow_dispatch:');
    expect(workflow).toContain("- '.github/the-hot-path-budget/**'");
  });

  it('lets a job write an issue only off a pull request, and no job write anything else', () => {
    const writing = workflow.match(/issues: write/g) ?? [];
    expect(writing).toHaveLength(1);
    expect(workflow).toMatch(
      /if: \$\{\{ needs\.measure\.outputs\.over == 'true' && github\.event_name != 'pull_request' \}\}/,
    );
    expect(workflow).not.toMatch(/contents: write|pull-requests: write/);
  });

  it('builds the commit the budget names and measures it beside the one checked out', () => {
    expect(workflow).toContain(`ref: ${BUDGET.firstCommit}`);
    expect(workflow).toContain('path: the-first-build');
    expect(workflow).toContain('pnpm --dir the-first-build install --frozen-lockfile');
    expect(workflow).toContain('pnpm --dir the-first-build build');
    expect(workflow).toContain('--first the-first-build');
  });

  it('runs the generator and the commands in a home of its own, with nothing else from the runner', () => {
    expect(workflow).toContain('-i HOME="$sandbox"');
    expect(workflow).toContain('measure.mjs scan');
  });
});
