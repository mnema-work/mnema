/**
 * The session journal page says what the digest in `sessions/<project digest>/` is a digest of, and
 * this holds that sentence against the program (`docs/the-session-journal-and-compaction.md`).
 *
 * The folder is computed HERE, with `node:crypto`, from the path the page describes, and never by
 * calling the product's own `projectDigest` (`src/tool-calls.ts`): a test that asked the code what
 * the code does would agree with any rule the code had. The program then writes a journal the way a
 * host does, a `Stop` piped into the built `mnema tally`, and the one folder it made under
 * `sessions/` must be the one the page's rule names. Twice: in a git repository, where the private
 * tree is under the common git directory, and in a folder that is no repository.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { MNEMA_CLI } from './support/the-cli.js';

const PAGE = fileURLToPath(
  new URL('../../../docs/the-session-journal-and-compaction.md', import.meta.url),
);

/** The page's rule: the first 16 hexadecimal characters of the SHA-256 of the private tree's path. */
function thePagesDigest(privateTree: string): string {
  return createHash('sha256').update(privateTree).digest('hex').slice(0, 16);
}

/** The page's paths of the private tree, for a project at the top of a repository and outside git. */
const inAGitRepository = (top: string): string => join(top, '.git', 'mnema', '%2E', 'private');
const outsideGit = (project: string): string => join(project, '.mnema', 'private');

let sandbox: string;
let home: string;

/** The built CLI, in the sandbox's home only, with a made-up identity for git. */
function mnema(cwd: string, args: readonly string[], input?: string) {
  return spawnSync(process.execPath, [MNEMA_CLI, ...args], {
    cwd,
    encoding: 'utf-8',
    ...(input === undefined ? {} : { input }),
    env: {
      HOME: home,
      PATH: `${dirname(process.execPath)}:/usr/bin:/bin`,
      GIT_AUTHOR_NAME: 'example-user-probe',
      GIT_AUTHOR_EMAIL: 'probe@example.invalid',
      GIT_COMMITTER_NAME: 'example-user-probe',
      GIT_COMMITTER_EMAIL: 'probe@example.invalid',
    },
  });
}

/** A `Stop` for one named session, as a host pipes it into `mnema tally`; and the folders it left. */
function stopAndList(project: string, session: string): string[] {
  const transcript = join(sandbox, `${session}.jsonl`);
  writeFileSync(transcript, '{}\n');
  const init = mnema(project, ['init', '--yes', '--hosts', 'none']);
  expect(init.status, init.stderr).toBe(0);
  const stop = mnema(
    project,
    ['tally'],
    JSON.stringify({
      hook_event_name: 'Stop',
      session_id: session,
      cwd: project,
      transcript_path: transcript,
    }),
  );
  expect(stop.status, stop.stderr).toBe(0);
  return readdirSync(join(home, '.mnema', 'sessions'));
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-journal-digest-'));
  home = join(sandbox, 'home');
  mkdirSync(home, { recursive: true });
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

describe('the session journal page', () => {
  it('says the digest is of the private tree, in both places, and that tool-calls/ shares it', () => {
    const page = readFileSync(PAGE, 'utf-8').replace(/\s+/g, ' ');
    expect(page).toContain(
      "first 16 hexadecimal characters of the SHA-256 of the path of the project's private tree",
    );
    expect(page).toContain('`<common git directory>/mnema/');
    expect(page).toContain('`%2E`');
    expect(page).toContain('`<project>/.mnema/private`');
    expect(page).toContain('`tool-calls/<project digest>.jsonl`');
  });

  it('names the folder a journal is written to in a git repository', () => {
    // The path the program resolves is the real one: a tmpdir behind a link (macOS) is followed.
    const top = join(realpathSync(sandbox), 'repo');
    mkdirSync(top);
    expect(spawnSync('git', ['init', '-q', '.'], { cwd: top }).status).toBe(0);
    expect(stopAndList(top, 'a-session-in-git')).toEqual([thePagesDigest(inAGitRepository(top))]);
  });

  it('names the folder a journal is written to in a folder that is no repository', () => {
    const project = join(realpathSync(sandbox), 'plain');
    mkdirSync(project);
    expect(stopAndList(project, 'a-session-outside-git')).toEqual([
      thePagesDigest(outsideGit(project)),
    ]);
  });
});
