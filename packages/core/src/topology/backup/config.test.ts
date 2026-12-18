import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { withTailLock } from '@mnema/chain';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ResolvedTrees } from '../resolve.js';
import {
  assignDestination,
  assignGlobalDestination,
  BackupConfigError,
  backupConfigPath,
  destinationOf,
  globalDestinationOf,
  readBackupConfig,
  whyNotADestination,
} from './config.js';

const NOW = new Date('2026-11-17T10:00:00.000Z');
let base: string;
let path: string;

beforeEach(() => {
  base = mkdtempSync(join(tmpdir(), 'mnema-backup-config-'));
  path = join(base, 'data', 'backup.json');
});

afterEach(() => {
  rmSync(base, { recursive: true, force: true });
});

describe('which folder keeps which project', () => {
  it('lives in the data directory the key root is in', () => {
    expect(backupConfigPath({ keyRoot: join(base, 'data', 'identity') })).toBe(path);
  });

  it('gives a project the folder it was assigned, and a project never set up none', () => {
    assignDestination(path, 'record-a', '/one', NOW);
    assignDestination(path, 'record-b', '/two', NOW);
    const held = readBackupConfig(path);
    expect(destinationOf(held, 'record-a')).toBe('/one');
    expect(destinationOf(held, 'record-b')).toBe('/two');
    expect(destinationOf(held, 'record-c')).toBeUndefined();
  });

  it('says what an assignment replaced, and keeps the others', () => {
    assignDestination(path, 'record-a', '/one', NOW);
    assignDestination(path, 'record-b', '/two', NOW);
    expect(assignDestination(path, 'record-a', '/three', NOW).replaced).toBe('/one');
    expect(destinationOf(readBackupConfig(path), 'record-b')).toBe('/two');
  });

  it("keeps the global tree's folder apart from every project's, whichever is assigned last", () => {
    expect(globalDestinationOf(path)).toBeUndefined();
    assignDestination(path, 'record-a', '/one', NOW);
    expect(globalDestinationOf(path)).toBeUndefined();
    expect(assignGlobalDestination(path, '/global', NOW).replaced).toBeUndefined();
    assignDestination(path, 'record-b', '/two', NOW);
    expect(assignGlobalDestination(path, '/other', NOW).replaced).toBe('/global');
    const held = readBackupConfig(path);
    expect(globalDestinationOf(path)).toBe('/other');
    expect([...held.keys()]).toEqual(['record-a', 'record-b']);
    expect(destinationOf(held, 'record-a')).toBe('/one');
  });

  it('keeps both assignments when a project and the global tree are set up at the same time', async () => {
    const worker = `
      const { assignDestination, assignGlobalDestination } = await import(${JSON.stringify(new URL('../../../dist/topology/backup/config.js', import.meta.url).href)});
      const [, path, kind, name] = process.argv;
      const at = new Date('2026-11-17T10:00:00.000Z');
      for (let i = 0; i < 25; i += 1) {
        if (kind === 'global') assignGlobalDestination(path, '/g' + i, at);
        else assignDestination(path, name, '/p' + i, at);
      }
    `;
    const run = (kind: string, name: string) =>
      new Promise<number | null>((done) => {
        spawn(process.execPath, ['--input-type=module', '-e', worker, path, kind, name], {
          stdio: 'ignore',
        }).on('exit', done);
      });
    const codes = await Promise.all([
      run('global', ''),
      run('project', 'record-a'),
      run('project', 'record-b'),
    ]);
    expect(codes).toEqual([0, 0, 0]);
    expect(globalDestinationOf(path)).toBe('/g24');
    const held = readBackupConfig(path);
    expect(destinationOf(held, 'record-a')).toBe('/p24');
    expect(destinationOf(held, 'record-b')).toBe('/p24');
  });

  it('says that backup.json is busy, in its own words, when another setup holds it', () => {
    mkdirSync(join(base, 'data'), { recursive: true });
    for (const assign of [
      () => assignDestination(path, 'record-a', '/one', NOW),
      () => assignGlobalDestination(path, '/global', NOW),
    ]) {
      let refused: unknown;
      withTailLock(`${path}.lock`, () => {
        try {
          assign();
        } catch (error) {
          refused = error;
        }
      });
      expect(refused).toBeInstanceOf(BackupConfigError);
      const said = (refused as Error).message;
      expect(said).toContain('backup.json');
      expect(said).toContain(`process ${process.pid}`);
      expect(said).toContain(`delete ${path}.lock`);
      expect(said).toMatch(/Nothing was changed\.$/);
      // The record's lock lends its file and not its sentence: no tail, no session, no write.
      const words = said.replaceAll(base, '<base>');
      for (const word of ['tail', 'session', 'appended', 'write'])
        expect(words.toLowerCase(), word).not.toContain(word);
    }
    expect(existsSync(path)).toBe(false);
  }, 20_000);

  it('refuses a global entry it cannot read', () => {
    mkdirSync(join(base, 'data'));
    writeFileSync(path, '{"projects":{},"global":{"destination":3}}');
    expect(() => globalDestinationOf(path)).toThrow(/the global tree/);
  });

  it('refuses a file it cannot read, and does not overwrite it', () => {
    mkdirSync(join(base, 'data'));
    writeFileSync(path, 'not json');
    expect(() => assignDestination(path, 'record-a', '/one', NOW)).toThrow(BackupConfigError);
    expect(readFileSync(path, 'utf-8')).toBe('not json');
  });

  it('refuses a file with no projects object, and an entry it cannot read', () => {
    mkdirSync(join(base, 'data'));
    writeFileSync(path, '{"format":1}');
    expect(() => readBackupConfig(path)).toThrow(/no "projects" object/);
    writeFileSync(path, '{"projects":{"record-a":{"destination":3}}}');
    expect(() => readBackupConfig(path)).toThrow(/entry for record-a/);
  });

  it('does not read a link', () => {
    mkdirSync(join(base, 'data'));
    writeFileSync(join(base, 'real.json'), '{"projects":{}}');
    symlinkSync(join(base, 'real.json'), path);
    expect(() => readBackupConfig(path)).toThrow(/not a plain file/);
  });
});

describe('where a backup cannot be kept', () => {
  it('refuses a folder inside the working tree, the record or the private tree, and takes one outside', () => {
    const project = join(base, 'project');
    mkdirSync(join(project, '.mnema'), { recursive: true });
    const trees: ResolvedTrees = {
      projectPublic: join(project, '.mnema'),
      projectPrivate: join(project, '.mnema', 'private'),
      global: join(base, 'data', 'global'),
      keyRoot: join(base, 'data', 'identity'),
    };
    expect(whyNotADestination(join(project, 'backup'), trees)).toMatch(/working tree/);
    expect(whyNotADestination(join(project, '.mnema', 'b'), trees)).toMatch(/working tree/);
    expect(whyNotADestination(join(project, '.git', 'b'), trees)).toMatch(/working tree/);
    expect(whyNotADestination(join(base, 'elsewhere'), trees)).toBeUndefined();
    expect(whyNotADestination(join(base, 'data', 'identity', 'b'), trees)).toMatch(
      /data directory/,
    );
    expect(whyNotADestination(join(base, 'data'), trees)).toMatch(/data directory/);
  });

  it('refuses a folder inside the working tree of ANY repository, wherever the command runs from', () => {
    const other = join(base, 'other');
    mkdirSync(join(other, '.git'), { recursive: true });
    writeFileSync(join(other, '.git', 'HEAD'), 'ref: refs/heads/main\n');
    const outside: ResolvedTrees = {
      global: join(base, 'data', 'global'),
      keyRoot: join(base, 'data', 'identity'),
    };
    expect(whyNotADestination(join(other, 'leak'), outside)).toMatch(/git repository/);
    expect(whyNotADestination(join(other, 'a', 'b', 'leak'), outside)).toMatch(/git repository/);
    expect(whyNotADestination(join(base, 'free'), outside)).toBeUndefined();
    // The same answer from inside a project of another repository.
    const project = join(base, 'project');
    mkdirSync(join(project, '.mnema'), { recursive: true });
    const inside: ResolvedTrees = { ...outside, projectPublic: join(project, '.mnema') };
    expect(whyNotADestination(join(other, 'leak'), inside)).toMatch(/git repository/);
  });

  it('refuses a folder inside the git directory every worktree of the repository shares', () => {
    const main = join(base, 'main');
    const worktree = join(base, 'worktree');
    const shared = join(main, '.git');
    const own = join(shared, 'worktrees', 'worktree');
    mkdirSync(own, { recursive: true });
    mkdirSync(join(worktree, '.mnema'), { recursive: true });
    writeFileSync(join(shared, 'HEAD'), 'ref: refs/heads/main\n');
    writeFileSync(join(own, 'HEAD'), 'ref: refs/heads/other\n');
    writeFileSync(join(own, 'commondir'), '../..\n');
    writeFileSync(join(worktree, '.git'), `gitdir: ${own}\n`);
    const trees: ResolvedTrees = {
      projectPublic: join(worktree, '.mnema'),
      global: join(base, 'data', 'global'),
      keyRoot: join(base, 'data', 'identity'),
    };
    expect(whyNotADestination(join(shared, 'backup'), trees)).toMatch(/git directory/);
    expect(whyNotADestination(join(base, 'elsewhere'), trees)).toBeUndefined();
  });
});
