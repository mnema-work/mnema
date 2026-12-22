// @reads-the-tree
/**
 * THE GITLAB TEMPLATE RUNS WHAT ITS HEADER SAYS, ON THE BASE IT NAMES.
 *
 * `examples/gitlab/mnema-record.gitlab-ci.yml` is the file a team on GitLab starts from to hold a
 * merge request to the record of its base. GitLab runs it, in a project this repository never sees;
 * `the-gitlab-template-runs.test.ts` runs its script lines in a scratch repository. What is held
 * here is what the file says, read as text the way the cases over `.github/workflows/` read theirs,
 * because no YAML parser is a dependency.
 *
 * What it holds: the whole history (`GIT_DEPTH: "0"`), a rule for merge request pipelines, and three
 * script steps in order: the install line of `docs/install.md` (read from that page, so the two
 * cannot drift), a check that the base commit is in the clone that fetches it and names the
 * variable when it is not, and the verify line on `CI_MERGE_REQUEST_DIFF_BASE_SHA`. And what it
 * must not hold: the target branch's SHA (empty outside merged results pipelines), a job token or
 * a secret, since the job is meant to run for a merge request from a fork.
 *
 * What it does not cover: whether GitLab accepts the file and runs it on a real merge request.
 * That needs a GitLab project, and stays with the maintainers (#1264).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(import.meta.dirname, '..', '..', '..');
const TEMPLATE = 'examples/gitlab/mnema-record.gitlab-ci.yml';
const BASE = 'CI_MERGE_REQUEST_DIFF_BASE_SHA';
const VERIFY = `mnema verify --require=signed --since "$${BASE}"`;

const lines = (): string[] => readFileSync(join(ROOT, TEMPLATE), 'utf-8').split('\n');

/** The first line of a `sh` block of `docs/install.md` that installs the package. */
const theInstallLine = (): string => {
  const page = readFileSync(join(ROOT, 'docs/install.md'), 'utf-8').split('\n');
  let inside = false;
  for (const line of page) {
    if (line.startsWith('```')) {
      inside = !inside && line === '```sh';
      continue;
    }
    if (inside && line.startsWith('npm i -g ')) return line;
  }
  throw new Error('docs/install.md has no `npm i -g` line in a sh block');
};

/** The items of the `script:` list, in order, each without its `- `. */
const theScript = (): string[] => {
  const all = lines();
  const at = all.findIndex((line) => /^\s+script:\s*$/.test(line));
  if (at === -1) return [];
  const indent = (all[at] as string).search(/\S/);
  const steps: string[] = [];
  for (const line of all.slice(at + 1)) {
    if (line.trim() === '') continue;
    if (line.search(/\S/) <= indent) break;
    const item = /^\s+- (.*)$/.exec(line);
    if (item !== null) steps.push(item[1] as string);
  }
  return steps;
};

describe('the GitLab template says what it runs', () => {
  it('opens on a header of comment lines that says what it proves and what it does not', () => {
    const all = lines();
    const header = all.slice(
      0,
      all.findIndex((line) => !line.startsWith('#')),
    );
    expect(header.length).toBeGreaterThan(0);
    const said = header.join('\n');
    for (const words of ['merge_request_event', 'proves', 'does not']) {
      expect(said).toContain(words);
    }
  });

  it('asks for the whole history, because `--since` needs the base in the clone', () => {
    expect(lines().some((line) => /^\s+GIT_DEPTH: "0"\s*$/.test(line))).toBe(true);
  });

  it('runs in merge request pipelines', () => {
    expect(
      lines().some((line) =>
        /^\s+- if: .*\$CI_PIPELINE_SOURCE == "merge_request_event"/.test(line),
      ),
    ).toBe(true);
  });

  it('installs as the install page says, makes sure of the base, then verifies since it', () => {
    const [install, base, verify, ...more] = theScript();
    expect(install).toBe(theInstallLine());
    // The base check: present, or fetched after a line that names the variable that named it.
    expect(base?.startsWith(`git cat-file -e "$${BASE}^{commit}" || `)).toBe(true);
    expect(base).toContain('git fetch');
    expect(base).toMatch(new RegExp(`echo "[^"]*${BASE}`));
    expect(verify).toBe(VERIFY);
    expect(more).toEqual([]);
  });

  it('holds no target branch SHA, no job token and no secret', () => {
    const text = lines().join('\n');
    for (const absent of ['CI_MERGE_REQUEST_TARGET_BRANCH_SHA', 'CI_JOB_TOKEN', 'secrets:']) {
      expect(text).not.toContain(absent);
    }
  });
});
