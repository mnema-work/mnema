import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  type LeftBehind,
  movePrivateTree,
  privateTreesLeftBehind,
  recordLeftBehind,
} from './private-tree-move.js';

let sandbox: string;

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-private-move-'));
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

function put(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

/** A repository with a linked worktree, as git lays them out, and a project at the top of each. */
function aRepositoryWithAWorktree(): { repo: string; wt: string; common: string; own: string } {
  const repo = join(sandbox, 'repo');
  const wt = join(sandbox, 'wt');
  const common = join(repo, '.git');
  const own = join(common, 'worktrees', 'wt');
  put(join(common, 'HEAD'), 'ref: refs/heads/main\n');
  put(join(own, 'HEAD'), 'ref: refs/heads/wt\n');
  put(join(own, 'commondir'), '../..\n');
  put(join(own, 'gitdir'), `${join(wt, '.git')}\n`);
  put(join(wt, '.git'), `gitdir: ${own}\n`);
  mkdirSync(join(repo, '.mnema'));
  mkdirSync(join(wt, '.mnema'));
  return { repo, wt, common, own };
}

describe('privateTreesLeftBehind', () => {
  it('finds the old tree of every worktree, from either of them', () => {
    const { repo, wt, common, own } = aRepositoryWithAWorktree();
    put(join(repo, '.mnema', 'private', 'tails', 'fp-a', 'x'), 'a');
    put(join(wt, '.mnema', 'private', 'tails', 'fp-b', 'x'), 'b');
    for (const from of [repo, wt]) {
      const found = privateTreesLeftBehind(from);
      expect(found?.to).toBe(join(common, 'mnema', '%2E', 'private'));
      expect([...(found?.left ?? [])].sort((x, y) => x.worktree.localeCompare(y.worktree))).toEqual(
        [
          {
            worktree: repo,
            tree: join(repo, '.mnema', 'private'),
            tails: 1,
            installation: join(common, 'mnema', '%2E', 'private'),
          },
          {
            worktree: wt,
            tree: join(wt, '.mnema', 'private'),
            tails: 1,
            installation: join(own, 'mnema', '%2E', 'private'),
          },
        ],
      );
    }
  });

  it('answers nothing outside a repository, where the tree has not moved', () => {
    mkdirSync(join(sandbox, '.mnema', 'private'), { recursive: true });
    expect(privateTreesLeftBehind(sandbox)).toBeUndefined();
  });
});

describe('movePrivateTree', () => {
  function left(tree: string, installation: string): LeftBehind {
    return { worktree: dirname(dirname(tree)), tree, tails: 0, installation };
  }

  it('moves tails and key files, carries the installation id, and discards locks', () => {
    const from = join(sandbox, 'old');
    const to = join(sandbox, 'shared');
    const own = join(sandbox, 'own');
    put(join(from, 'tails', 'fp-1', 'seg'), 'events');
    put(join(from, 'keys', 'fp.pub'), 'pub');
    put(join(from, 'keys', 'fp.anchor'), 'anchor');
    put(join(from, 'keys', 'fp.inst'), '1\n');
    put(join(from, 'locks', 'projection.db'), 'cache');
    // Already in the shared tree, from another worktree of the same machine: the same bytes.
    put(join(to, 'keys', 'fp.anchor'), 'anchor');

    const moved = movePrivateTree(left(from, own), to);
    expect(moved).toEqual({ tails: ['fp-1'], closed: [], kept: [], emptied: true });
    expect(readFileSync(join(to, 'tails', 'fp-1', 'seg'), 'utf-8')).toBe('events');
    expect(readFileSync(join(to, 'keys', 'fp.pub'), 'utf-8')).toBe('pub');
    expect(readFileSync(join(own, 'keys', 'fp.inst'), 'utf-8')).toBe('1\n');
    expect(existsSync(join(to, 'locks'))).toBe(false);
    expect(existsSync(from)).toBe(false);
  });

  it('closes the old tail where the worktree already has an installation id, and writes over nothing', () => {
    const from = join(sandbox, 'old');
    const to = join(sandbox, 'shared');
    const own = join(sandbox, 'own');
    put(join(from, 'tails', 'fp-1', 'seg'), 'events');
    put(join(from, 'keys', 'fp.inst'), '1\n');
    put(join(own, 'keys', 'fp.inst'), '2\n');
    put(join(from, 'keys', 'fp.anchor'), 'one anchor');
    put(join(to, 'keys', 'fp.anchor'), 'another anchor');

    const moved = movePrivateTree(left(from, own), to);
    expect(moved).toEqual({
      tails: ['fp-1'],
      closed: ['fp-1'],
      kept: [join(from, 'keys', 'fp.anchor')],
      emptied: false,
    });
    expect(readFileSync(join(own, 'keys', 'fp.inst'), 'utf-8')).toBe('2\n');
    expect(readFileSync(join(to, 'keys', 'fp.anchor'), 'utf-8')).toBe('another anchor');
    expect(readFileSync(join(from, 'keys', 'fp.anchor'), 'utf-8')).toBe('one anchor');
  });
});

/**
 * `.mnema/private/` IS STILL THE OLD PRIVATE TREE, and a folder a person leaves beside it is not: the
 * doctor looks at that one name, so such a folder, a `tails/` among them, is never counted as
 * private notes left behind, and a move takes the old tree and leaves the folder as it was
 * (FORMAT.md section 4).
 */
describe('a folder a person leaves beside the old private tree', () => {
  function aFolderIn(project: string): void {
    put(join(project, '.mnema', 'notes', 'a.md'), 'notes');
    put(join(project, '.mnema', 'notes', 'tails', 'fp-z', 'x'), 'not a tail');
  }

  it('finds no tree left behind in a project whose .mnema/ holds only the record and the folder', () => {
    const { repo } = aRepositoryWithAWorktree();
    aFolderIn(repo);
    expect(privateTreesLeftBehind(repo)?.left).toEqual([]);
  });

  it('finds the old tree alone beside the folder, and moving it leaves the folder as it was', () => {
    const { repo } = aRepositoryWithAWorktree();
    put(join(repo, '.mnema', 'private', 'tails', 'fp-a', 'x'), 'a');
    aFolderIn(repo);
    const found = privateTreesLeftBehind(repo);
    expect(found?.left.map((one) => one.tree)).toEqual([join(repo, '.mnema', 'private')]);
    const moved = movePrivateTree(found?.left[0] as LeftBehind, found?.to as string);
    expect(moved.tails).toEqual(['fp-a']);
    const folder = join(repo, '.mnema', 'notes');
    expect(readFileSync(join(folder, 'a.md'), 'utf-8')).toBe('notes');
    expect(readFileSync(join(folder, 'tails', 'fp-z', 'x'), 'utf-8')).toBe('not a tail');
    expect(existsSync(join(found?.to as string, 'tails', 'fp-z'))).toBe(false);
  });
});

/** A tree with a symbolic link on the way to it, or in it, is not one to move. */
describe('a private tree with a symbolic link', () => {
  /** Moves `path` out of the repository and leaves a symbolic link to it where it was. */
  function linkedElsewhere(path: string): void {
    const away = join(sandbox, 'away');
    renameSync(path, away);
    symlinkSync(away, path);
  }

  it.each([
    '.mnema',
    '.mnema/private',
    '.mnema/private/tails',
    '.mnema/private/keys',
    '.mnema/private/identity',
    '.mnema/private/locks',
    '.mnema/private/tails/fp-a/x',
  ])('is told apart from the ones to move where %s is the link', (at) => {
    const { repo } = aRepositoryWithAWorktree();
    const tree = join(repo, '.mnema', 'private');
    for (const file of ['tails/fp-a/x', 'keys/k.pub', 'identity/i', 'locks/l']) {
      put(join(tree, file), file);
    }
    linkedElsewhere(join(repo, at));
    const found = privateTreesLeftBehind(repo);
    expect(found?.left).toEqual([]);
    expect(found?.linked).toEqual([{ tree, link: join(repo, at) }]);
  });

  it.skipIf(process.platform === 'win32' || process.getuid?.() === 0).each([
    ['the tree', '', 0o000],
    ['its tails', 'tails', 0o000],
    ['its keys', 'keys', 0o000],
    ['a folder that lists and cannot be entered', 'odd', 0o444],
    ['a folder that cannot be listed', 'odd', 0o311],
    ['a file', 'odd/f', 0o000],
  ])('is left alone where %s cannot be read, and no name is taken from it', (_, at, mode) => {
    const { repo } = aRepositoryWithAWorktree();
    const tree = join(repo, '.mnema', 'private');
    for (const file of ['tails/fp-a/x', 'keys/k.pub', 'odd/f']) put(join(tree, file), file);
    const closed = join(tree, at);
    const before = privateTreesLeftBehind(repo);
    chmodSync(closed, mode);
    try {
      const link = { link: closed, unread: true };
      expect(privateTreesLeftBehind(repo)).toMatchObject({ left: [], linked: [{ tree, ...link }] });
      expect(recordLeftBehind(repo)).toBeUndefined();
      const moved = movePrivateTree(before?.left[0] as LeftBehind, before?.to as string);
      expect(moved).toMatchObject({ tails: [], emptied: false, ...link });
      expect(existsSync(before?.to as string)).toBe(false);
    } finally {
      chmodSync(closed, 0o755);
    }
    expect(readFileSync(join(tree, 'tails', 'fp-a', 'x'), 'utf-8')).toBe('tails/fp-a/x');
  });

  it('is left whole where the link appears after the tree was found', () => {
    const { repo } = aRepositoryWithAWorktree();
    const tree = join(repo, '.mnema', 'private');
    put(join(tree, 'tails', 'fp-a', 'x'), 'a');
    put(join(tree, 'keys', 'k.pub'), 'pub');
    const found = privateTreesLeftBehind(repo);
    linkedElsewhere(join(tree, 'keys'));

    const moved = movePrivateTree(found?.left[0] as LeftBehind, found?.to as string);
    expect(moved).toEqual({
      tails: [],
      closed: [],
      kept: [],
      emptied: false,
      link: join(tree, 'keys'),
    });
    expect(readdirSync(join(tree, 'tails'))).toEqual(['fp-a']);
    expect(readdirSync(join(sandbox, 'away'))).toEqual(['k.pub']);
    expect(existsSync(found?.to as string)).toBe(false);
  });
});
