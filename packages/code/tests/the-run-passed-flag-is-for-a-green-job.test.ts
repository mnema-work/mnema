// @reads-the-tree
/**
 * THE `--run-passed` FLAG IS PASSED ONLY BY A GREEN JOB.
 *
 * The "Why it went red" step of CI runs on a green run and on a red one. On a green run it is
 * handed `--run-passed`, which titles the page for what it is and makes the step exit 0, so a
 * failure annotation never sits on a job that passed. On a red run the same flag would do the
 * opposite of its purpose: the step would exit 0 and its failure annotation would be gone. What
 * keeps the two apart is one expression in the workflow,
 * `${{ job.status == 'success' && '--run-passed' || '' }}`, and this file is what checks it.
 *
 * It reads every workflow git carries, not `ci.yml` by its path, and drops the comment lines
 * first: the comment above the step names the flag, and a sentence about the flag is not the
 * flag. Each `--run-passed` that is left must sit inside a `${{ … }}` expression that starts
 * with `job.status == 'success' &&` and hands the flag on that side. It does not change, or read,
 * `.github/why-it-went-red/verdict.mjs`: that script reads the flag, it is not what is guarded.
 *
 * WHAT IT DOES NOT SAY. It reads the text of a workflow line by line; a flag assembled across
 * lines of a shell script, or read from an environment variable, is not seen.
 *
 * A guard that finds nothing is worth something only if it can find: the last cases hand the
 * reader a bare flag, a comment that names the flag and the guarded expression, and assert the
 * workflows really do carry at least one flag.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));

const WORKFLOWS: readonly string[] = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '.github/workflows'],
  { cwd: ROOT, encoding: 'utf-8', maxBuffer: 32 * 1024 * 1024 },
)
  .split('\n')
  .filter((where) => /\.ya?ml$/.test(where));

const FLAG = '--run-passed';
const COMMENT = /^\s*#/;
/** A `${{ … }}` expression that hands the flag only when the job succeeded. */
const GUARDED = /\$\{\{\s*job\.status\s*==\s*'success'\s*&&\s*'--run-passed'\s*\|\|\s*''\s*\}\}/g;

/** Every flag in the text outside a comment line, and those of them not inside the guard. */
function readFlags(text: string, file: string): { found: number; bare: string[] } {
  let found = 0;
  const bare: string[] = [];
  text.split('\n').forEach((raw, index) => {
    if (COMMENT.test(raw)) return;
    found += raw.split(FLAG).length - 1;
    const left = raw.replace(GUARDED, '');
    if (left.includes(FLAG)) bare.push(`${file}:${index + 1} ${raw.trim()}`);
  });
  return { found, bare };
}

/**
 * A workflow expression with this body. Built from parts because a `${{` written inside a plain
 * string is the shape of a template that lost its backtick, which the linter rightly refuses.
 */
const OPEN = '$' + '{{';
const expression = (body: string): string => `${OPEN} ${body} }}`;
const THE_GUARD = expression("job.status == 'success' && '--run-passed' || ''");

const READ = WORKFLOWS.map((where) => readFlags(readFileSync(join(ROOT, where), 'utf-8'), where));

describe('the --run-passed flag is passed only by a green job', () => {
  it('has no `--run-passed` in any workflow outside a `job.status == success` expression', () => {
    expect(
      READ.flatMap((r) => r.bare),
      `a \`--run-passed\` not inside \`${THE_GUARD}\``,
    ).toEqual([]);
  });

  it('reads workflows that really carry the flag, so the scan has something to refuse', () => {
    expect(WORKFLOWS).toContain('.github/workflows/ci.yml');
    expect(READ.reduce((sum, r) => sum + r.found, 0)).toBeGreaterThan(0);
  });

  it('can see the defect: a bare flag is reported', () => {
    const text = [
      '      - name: Why it went red',
      '        run: pnpm why-it-went-red --run-passed --summary "$GITHUB_STEP_SUMMARY"',
    ].join('\n');
    expect(readFlags(text, 'x.yml')).toEqual({
      found: 1,
      bare: ['x.yml:2 run: pnpm why-it-went-red --run-passed --summary "$GITHUB_STEP_SUMMARY"'],
    });
  });

  it('can see the defect: a flag on the wrong side, or under another status, is reported', () => {
    const text = [
      `        run: x ${expression("job.status == 'success' && '' || '--run-passed'")}`,
      `        run: x ${expression("job.status == 'failure' && '--run-passed' || ''")}`,
      `        run: x ${THE_GUARD} --run-passed`,
    ].join('\n');
    expect(readFlags(text, 'x.yml').bare.map((s) => s.split(' ')[0])).toEqual([
      'x.yml:1',
      'x.yml:2',
      'x.yml:3',
    ]);
  });

  it('does not accuse a comment that names the flag, nor the guarded expression', () => {
    const text = [
      '      # On a green run the step exits 0 (`--run-passed`).',
      `        run: pnpm why-it-went-red ${THE_GUARD} --json v.json`,
    ].join('\n');
    expect(readFlags(text, 'x.yml')).toEqual({ found: 1, bare: [] });
  });
});
