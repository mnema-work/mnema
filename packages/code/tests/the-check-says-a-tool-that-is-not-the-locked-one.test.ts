/**
 * THE CHECK BEFORE A PULL REQUEST SAYS A TOOL THAT IS NOT THE LOCKED ONE. `pnpm check:contribution`
 * compares the Biome installed in `node_modules` with the one `pnpm-lock.yaml` pins, and prints one
 * line on stderr with both versions and the install command when they differ or Biome is missing.
 *
 * `.github/check-contribution/the-tools-match-the-lock.mjs` is pure over the versions it reads, so
 * these cases hand it versions in each direction, a missing tool and equal ones, a lockfile text
 * to find the locked version in, and a clone the case makes in a temporary directory. That the
 * warning never fails the run and never changes `--plan` is held by
 * `the-contribution-check-is-the-light-one.test.ts`, which runs the script.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  INSTALL,
  lockedVersion,
  TOOLS,
  toolsThatDiffer,
  whatDiffers,
} from '../../../.github/check-contribution/the-tools-match-the-lock.mjs';

const BIOME = '@biomejs/biome';
const row = (installed: string | undefined, locked: string | undefined) => ({
  name: BIOME,
  why: 'the lint step',
  installed,
  locked,
});

const LOCK = [
  "lockfileVersion: '9.0'",
  '',
  'importers:',
  '',
  '  .:',
  '    devDependencies:',
  "      '@biomejs/biome':",
  '        specifier: 2.6.11',
  '        version: 2.6.11',
  "      '@types/node':",
  '        specifier: ^26.6.12',
  '        version: 26.6.12',
  '',
  '  packages/code:',
  '    devDependencies:',
  "      '@biomejs/biome':",
  '        specifier: 2.0.0',
  '        version: 2.0.0',
  '',
  'packages:',
  '',
  "  '@biomejs/biome@2.6.11':",
  '    resolution: {integrity: sha512-x}',
].join('\n');

describe('the check says a tool that is not the locked one', () => {
  it('compares Biome, and another tool would be one more row', () => {
    expect(TOOLS.map((t) => t.name)).toEqual([BIOME]);
  });

  it('says an older Biome installed than the locked one, with both versions and the install', () => {
    const [line, ...rest] = whatDiffers([row('2.6.6', '2.6.11')]);
    expect(rest).toEqual([]);
    expect(line).toContain('2.6.6 is installed');
    expect(line).toContain('the lockfile pins 2.6.11');
    expect(line).toContain(INSTALL);
    expect(INSTALL).toBe('pnpm install --frozen-lockfile');
  });

  it('says a newer Biome installed than the locked one', () => {
    const [line] = whatDiffers([row('2.7.0', '2.6.11')]);
    expect(line).toContain('2.7.0 is installed');
    expect(line).toContain('the lockfile pins 2.6.11');
  });

  it('says a Biome that is not installed at all', () => {
    const [line] = whatDiffers([row(undefined, '2.6.11')]);
    expect(line).toContain(`${BIOME} is not installed`);
    expect(line).toContain('2.6.11');
    expect(line).toContain(INSTALL);
  });

  it('says nothing when the two are equal, or the lockfile does not list the tool', () => {
    expect(whatDiffers([row('2.6.11', '2.6.11')])).toEqual([]);
    expect(whatDiffers([row('2.6.11', undefined)])).toEqual([]);
  });

  it("reads the root's devDependency from the lockfile, not another importer's nor the packages", () => {
    expect(lockedVersion(LOCK, BIOME)).toBe('2.6.11');
    expect(lockedVersion(LOCK, '@types/node')).toBe('26.6.12');
    expect(lockedVersion(LOCK, 'vitest')).toBeUndefined();
    expect(
      lockedVersion(LOCK.replace('version: 2.6.11', 'version: 2.6.11(typescript@6.0.3)'), BIOME),
    ).toBe('2.6.11');
  });

  describe('on a clone the case makes', () => {
    const made: string[] = [];
    afterEach(() => {
      for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
    });
    const clone = (installed: string | undefined): string => {
      const root = mkdtempSync(join(tmpdir(), 'tools-match-the-lock-'));
      made.push(root);
      writeFileSync(join(root, 'pnpm-lock.yaml'), LOCK);
      if (installed !== undefined) {
        const dir = join(root, 'node_modules', '@biomejs', 'biome');
        mkdirSync(dir, { recursive: true });
        writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: installed }));
      }
      return root;
    };

    it('reads both versions and says one line when they differ, none when they agree', () => {
      expect(toolsThatDiffer(clone('2.6.6'))).toHaveLength(1);
      expect(toolsThatDiffer(clone(undefined))).toHaveLength(1);
      expect(toolsThatDiffer(clone('2.6.11'))).toEqual([]);
    });
  });
});
