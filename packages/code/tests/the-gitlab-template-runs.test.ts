/**
 * The GitLab template's job runs: its own `script:` lines, over a scratch repository, give the
 * answers a merge request pipeline depends on.
 *
 * `the-gitlab-template-says-what-it-runs.test.ts` holds what the file says. This one runs it: the
 * lines are taken out of the shipped file as text (no YAML parser is a dependency), the line that
 * installs the package is dropped (a test installs nothing), and the rest is run by `sh -e -c`
 * against the built binary behind a `mnema` on the PATH, in a home of its own.
 *
 * NOT HELD: GitLab itself. The variable is set by the case, and no runner reads the file.
 */

import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MNEMA_CLI } from './support/the-cli.js';

const TEMPLATE = fileURLToPath(
  new URL('../../../examples/gitlab/mnema-record.gitlab-ci.yml', import.meta.url),
);
const INSTALLS = 'npm i -g @mnema/code';

/** The items under `script:`, in order, as the file writes them. */
function scriptLines(): string[] {
  const lines = readFileSync(TEMPLATE, 'utf8').split('\n');
  const from = lines.indexOf('  script:');
  expect(from, 'the job has a script').toBeGreaterThan(0);
  const items: string[] = [];
  for (const line of lines.slice(from + 1)) {
    if (!line.startsWith('    - ')) break;
    items.push(line.slice('    - '.length));
  }
  return items;
}

let sandbox: string;
let repo: string;
let env: Record<string, string>;

function run(cwd: string, args: string[], more: Record<string, string> = {}) {
  const ran = spawnSync(args[0] as string, args.slice(1), {
    cwd,
    encoding: 'utf-8',
    env: { ...env, ...more },
  });
  return { status: ran.status, out: ran.stdout, err: ran.stderr };
}

/** Runs a step the case is built from: it has to work, and its output is what it printed. */
function step(...args: string[]): string {
  const ran = run(repo, args);
  expect(ran.status, `${args.join(' ')}: ${ran.out}${ran.err}`).toBe(0);
  return ran.out.trim();
}

function commit(message: string): string {
  step('git', 'add', '.');
  step('git', 'commit', '-q', '-m', message);
  return step('git', 'rev-parse', 'HEAD');
}

/** The job, as a runner would run it: every line but the one that installs, stopping at a failure. */
function theJob(base: string, cwd = repo) {
  const lines = scriptLines();
  expect(lines[0], 'the first line installs, and is the only one left out').toBe(INSTALLS);
  return run(cwd, ['sh', '-e', '-c', lines.slice(1).join('\n')], {
    CI_MERGE_REQUEST_DIFF_BASE_SHA: base,
  });
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-gitlab-template-'));
  repo = join(sandbox, 'repo');
  const bin = join(sandbox, 'bin');
  for (const dir of [repo, bin, join(sandbox, 'home')]) mkdirSync(dir);
  const shim = join(bin, 'mnema');
  writeFileSync(shim, `#!/bin/sh\nexec "${process.execPath}" "${MNEMA_CLI}" "$@"\n`);
  chmodSync(shim, 0o755);
  env = {
    PATH: `${bin}:${process.env.PATH ?? ''}`,
    HOME: join(sandbox, 'home'),
    GIT_AUTHOR_NAME: 'case',
    GIT_AUTHOR_EMAIL: 'case@example.invalid',
    GIT_COMMITTER_NAME: 'case',
    GIT_COMMITTER_EMAIL: 'case@example.invalid',
  };
  step('git', 'init', '-q', '-b', 'main');
  step('mnema', 'init');
  step('mnema', 'decision', 'record', 'Keep money as integer cents', 'Floats drift.');
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

describe('the job of the GitLab template, run', () => {
  it('passes a record that only grew since the base', () => {
    const base = commit('base');
    step('mnema', 'decision', 'record', 'Round half to even', 'Banker rounding.');
    commit('head');

    const job = theJob(base);
    expect(job.status, `${job.out}${job.err}`).toBe(0);
    // Its own ceiling: it starts the built binary and git several times.
  }, 20_000);

  it('fails a record cut back to an earlier state, which alone verifies as signed', () => {
    const earlier = commit('earlier');
    step('mnema', 'decision', 'record', 'Round half to even', 'Banker rounding.');
    const base = commit('base');
    step('git', 'rm', '-q', '-r', '.mnema');
    step('git', 'checkout', '-q', earlier, '--', '.mnema');
    commit('head');
    // The control: read alone, the cut record is signed and whole. Only the base remembers more.
    step('mnema', 'verify', '--require=signed');

    expect(theJob(base).status).toBe(1);
    // Its own ceiling: it starts the built binary and git several times.
  }, 20_000);

  it('fetches a base the clone lacks, and then judges against it', () => {
    const base = commit('base');
    step('mnema', 'decision', 'record', 'Round half to even', 'Banker rounding.');
    commit('head');
    step('git', 'clone', '-q', '--depth', '1', `file://${repo}`, join(sandbox, 'shallow'));
    const shallow = join(sandbox, 'shallow');
    expect(run(shallow, ['git', 'cat-file', '-e', base]).status, 'the clone has it').not.toBe(0);

    const job = theJob(base, shallow);
    expect(job.out).toContain(`CI_MERGE_REQUEST_DIFF_BASE_SHA (${base}) is not in the clone`);
    expect(job.status, `${job.out}${job.err}`).toBe(0);
    // Its own ceiling: it starts the built binary and git several times.
  }, 20_000);

  it('fails and names the commit when the base is nowhere to be had', () => {
    commit('head');
    // A remote that answers and does not have the commit, which is what a runner would meet.
    step('git', 'clone', '-q', '--bare', repo, join(sandbox, 'origin.git'));
    step('git', 'remote', 'add', 'origin', `file://${join(sandbox, 'origin.git')}`);
    const nowhere = '0'.repeat(40);

    const job = theJob(nowhere);
    expect(job.status).not.toBe(0);
    expect(job.out).toContain(`CI_MERGE_REQUEST_DIFF_BASE_SHA (${nowhere}) is not in the clone`);
    // It stopped at the fetch: the verdict of a record is not what failed.
    expect(job.err).not.toContain('not compared');
    // Its own ceiling: it starts the built binary and git several times.
  }, 20_000);
});
