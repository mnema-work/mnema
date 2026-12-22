/**
 * A STACK RECEIPT'S LISTS ARE BOUND TO THE RECORDED ADOPTION: held on the built binary.
 *
 * The record keeps the digest of an adopted stack. A receipt keeps the stack's listing and the text
 * of its `stack.json`, so its files and hooks are the ones of that digest or the receipt is refused.
 * A receipt with no listing, as earlier versions wrote it, is read as unbound: no file is deleted
 * on its word, and a hook is offered as the source declares it.
 */

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GIT_WITHOUT_MAINTENANCE } from './support/git-without-maintenance.js';
import { MNEMA_CLI } from './support/the-cli.js';

const CLI = MNEMA_CLI;
const HELLO = fileURLToPath(new URL('../../stacks/fixtures/hello-stack', import.meta.url));
const FORMAT = '#!/bin/sh\necho formatted\n';
const NOTE = '#!/bin/sh\necho noted\n';

let sandbox: string;
let home: string;
let project: string;
let source: string;

const env = () => ({
  PATH: process.env.PATH ?? '',
  HOME: home,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: GIT_WITHOUT_MAINTENANCE,
});

function mnema(...argv: string[]) {
  const ran = spawnSync(process.execPath, [CLI, ...argv], {
    cwd: project,
    encoding: 'utf-8',
    env: env(),
  });
  return { status: ran.status, out: ran.stdout, err: ran.stderr };
}

const quoted = (word: string): string => `'${word.replaceAll("'", "'\\''")}'`;

/** The same, under a pseudo-terminal, typing `typed` when asked. */
function atATerminal(typed: string, ...argv: string[]) {
  const command = [process.execPath, CLI, ...argv].map(quoted).join(' ');
  const ran = spawnSync('script', ['-qec', command, '/dev/null'], {
    cwd: project,
    encoding: 'utf-8',
    env: env(),
    input: typed,
  });
  return { status: ran.status, out: ran.stdout };
}

const enable = (hook: string, name = 'hello-stack') =>
  atATerminal(`${hook}\n`, 'stack', 'enable', name, hook, '--from', source);

const sha = (bytes: string | Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex');

const receiptPath = (name = 'hello-stack') => join(project, '.mnema', 'stacks', `${name}.json`);
const readReceipt = (name?: string) => JSON.parse(readFileSync(receiptPath(name), 'utf8'));
const writeReceipt = (receipt: unknown) => writeFileSync(receiptPath(), JSON.stringify(receipt));

/** Every file under `dir` with its bytes, the record's own caches left out. */
function snapshot(dir: string): Record<string, string> {
  const found: Record<string, string> = {};
  const walk = (at: string): void => {
    for (const entry of readdirSync(at, { withFileTypes: true })) {
      const path = join(at, entry.name);
      const rel = path.slice(dir.length + 1);
      if (entry.isDirectory()) walk(path);
      else if (
        !rel.endsWith('projection.db') &&
        (!rel.startsWith('.mnema/private/') || rel.includes('/stack-hooks/'))
      ) {
        found[rel] = sha(readFileSync(path));
      }
    }
  };
  walk(dir);
  return found;
}

function install(...extra: string[]): void {
  const plan = mnema('stack', 'add', source, ...extra, '--dry-run').out;
  const digest = /digest {3}([0-9a-f]{64})/.exec(plan)?.[1] ?? '';
  expect(mnema('stack', 'add', source, ...extra, '--expect', digest).status).toBe(0);
}

beforeEach(() => {
  sandbox = mkdtempSync(join(tmpdir(), 'mnema-stack-bound-'));
  home = join(sandbox, 'home');
  project = join(sandbox, 'project');
  source = join(sandbox, 'source');
  mkdirSync(home);
  mkdirSync(project);
  cpSync(HELLO, source, { recursive: true });
  mkdirSync(join(source, 'hooks'));
  writeFileSync(join(source, 'hooks/format.sh'), FORMAT);
  writeFileSync(join(source, 'hooks/note.sh'), NOTE);
  const manifest = JSON.parse(readFileSync(join(source, 'stack.json'), 'utf8'));
  manifest.hooks = [
    { name: 'format', event: 'after-edit', file: 'hooks/format.sh', description: 'Formats.' },
    { name: 'note', event: 'after-edit', file: 'hooks/note.sh', description: 'Notes.' },
  ];
  manifest.brings.hooks = ['format', 'note'];
  writeFileSync(join(source, 'stack.json'), JSON.stringify(manifest, null, 2));
  expect(mnema('init').status).toBe(0);
});

afterEach(() => {
  rmSync(sandbox, { recursive: true, force: true });
});

const OTHER = '.claude/skills/other/SKILL.md';
const OTHER_TEXT = 'other text\n';

type AnyReceipt = ReturnType<typeof JSON.parse>;

/** Each edit of a receipt that leaves it saying something its listing does not. */
const EDITS: Record<string, (r: AnyReceipt) => void> = {
  "a file entry pointing at another file, with that file's hash": (r) => {
    r.files[0] = { path: OTHER, sha256: sha(OTHER_TEXT) };
  },
  'an added file entry': (r) => {
    r.files.push({ path: OTHER, sha256: sha(OTHER_TEXT) });
  },
  'a file entry twice': (r) => {
    r.files.push(r.files[0]);
  },
  'a hook pointing at another script': (r) => {
    r.hooks[0] = { ...r.hooks[0], file: 'hooks/note.sh', sha256: sha(NOTE) };
  },
  "a hook's event changed": (r) => {
    r.hooks[0].event = 'on-stop';
  },
  'a hook taken out': (r) => {
    r.hooks.pop();
  },
  'the listing edited': (r) => {
    r.listing[0].sha256 = sha('other bytes');
  },
  'two entries of the listing written as one': (r) => {
    const [first, second, ...rest] = r.listing;
    r.listing = [
      { path: `${first.path}\u0000${first.sha256}\n${second.path}`, sha256: second.sha256 },
      ...rest,
    ];
    // The file of the line that went into the other is left out too, so only its path tells.
    r.files = r.files.filter((f: { path: string }) => !f.path.endsWith(second.path));
  },
  'the manifest text edited': (r) => {
    r.manifest = r.manifest.replace('after-edit', 'on-stop');
    r.hooks[0].event = 'on-stop';
  },
  'the listing edited together with the files': (r) => {
    const entry = r.listing.find((e: { path: string }) => e.path.startsWith('skills/'));
    entry.sha256 = sha(OTHER_TEXT);
    for (const file of r.files.filter((f: { path: string }) => f.path.endsWith(entry.path))) {
      file.sha256 = sha(OTHER_TEXT);
    }
  },
  'another version than the manifest says': (r) => {
    r.version = '9.0.0';
  },
  'another name than the manifest says': (r) => {
    r.name = 'another-stack';
  },
};

describe('a new receipt, untouched', () => {
  it('keeps the listing and the manifest, and every verb works', () => {
    install();
    const receipt = readReceipt();
    expect(receipt.manifest).toBe(readFileSync(join(source, 'stack.json'), 'utf8'));
    expect(receipt.listing.map((e: { path: string }) => e.path)).toContain('hooks/note.sh');
    expect(mnema('stack', 'check').status).toBe(0);
    expect(mnema('stack', 'diff', 'hello-stack').status).toBe(0);
    for (const argv of [['list'], ['show', 'hello-stack'], ['diff', 'hello-stack'], ['check']]) {
      expect(mnema('stack', ...argv).out).not.toContain('does not carry');
    }
    expect(enable('format').status).toBe(0);
    expect(mnema('stack', 'show', 'hello-stack').out).toContain('format  on after-edit  on');
    expect(mnema('stack', 'disable', 'hello-stack', 'format').status).toBe(0);
    expect(mnema('stack', 'export', 'hello-stack', join(sandbox, 'out')).status).toBe(0);
    const removed = mnema('stack', 'remove', 'hello-stack');
    expect(removed.out).toContain('Removed hello-stack 1.0.0: 5 files.');
    expect(existsSync(receiptPath())).toBe(false);
  }, 60_000);

  it('works the same under a name given with --as', () => {
    install('--as', 'mine');
    expect(mnema('stack', 'check').status).toBe(0);
    expect(enable('format', 'mine').status).toBe(0);
    expect(mnema('stack', 'remove', 'mine').out).toContain('Removed mine 1.0.0: 5 files.');
  }, 60_000);
});

describe('a receipt that does not bind to its listing', () => {
  it.each(Object.keys(EDITS))(
    'is refused by every verb that reads it: %s',
    (edit) => {
      install();
      mkdirSync(join(project, '.claude/skills/other'), { recursive: true });
      writeFileSync(join(project, OTHER), OTHER_TEXT);
      expect(enable('note').status).toBe(0);
      const receipt = readReceipt();
      EDITS[edit]?.(receipt);
      writeReceipt(receipt);
      const before = snapshot(project);

      for (const argv of [
        ['remove', 'hello-stack', '--dry-run'],
        ['remove', 'hello-stack'],
        ['export', 'hello-stack', join(sandbox, 'out')],
      ]) {
        const ran = mnema('stack', ...argv);
        expect(ran.status).toBe(1);
        expect(ran.err).toContain('STACK_RECEIPT_REFUSED');
      }
      const enabled = enable('format');
      expect(enabled.status).toBe(1);
      expect(enabled.out).toContain('STACK_RECEIPT_REFUSED');
      expect(mnema('stack', 'check').status).toBe(1);
      expect(mnema('stack', 'check').out).toContain('receipt refused');
      expect(mnema('stack', 'diff', 'hello-stack').status).toBe(1);
      expect(mnema('stack', 'show', 'hello-stack').out).toContain('The receipt is refused');
      expect(mnema('stack', 'list').out).toContain('receipt refused');
      expect(existsSync(join(sandbox, 'out'))).toBe(false);
      expect(snapshot(project)).toEqual(before);
    },
    60_000,
  );
});

/** The receipt as earlier versions wrote it: the same fields, with no listing and no manifest. */
function asPublishedBefore(): AnyReceipt {
  const { listing: _listing, manifest: _manifest, ...before } = readReceipt();
  writeReceipt(before);
  return before;
}

describe('a receipt with no listing, as earlier versions wrote it', () => {
  it('is said to be compared with the receipt only, and a sound one still passes', () => {
    install();
    asPublishedBefore();
    for (const argv of [['list'], ['show', 'hello-stack'], ['diff', 'hello-stack'], ['check']]) {
      const ran = mnema('stack', ...argv);
      expect(ran.status).toBe(0);
      expect(ran.out).toContain("does not carry the stack's listing");
    }
    expect(mnema('stack', 'list').out).toContain('sound');
    expect(JSON.parse(mnema('stack', 'list', '--json').out).stacks[0].unbound).toBe(true);
  }, 60_000);

  it('is removed without deleting a file, each one named, and the removal recorded', () => {
    install();
    const receipt = asPublishedBefore();
    const paths: string[] = receipt.files.map((f: { path: string }) => f.path);
    const before = snapshot(project);

    const dry = mnema('stack', 'remove', 'hello-stack', '--dry-run');
    expect(dry.status).toBe(0);
    expect(dry.out).toContain('Would remove hello-stack 1.0.0: 0 files.');
    for (const path of paths) expect(dry.out).toContain(`left in place: ${path}`);
    expect(snapshot(project)).toEqual(before);

    const removed = mnema('stack', 'remove', 'hello-stack');
    expect(removed.status).toBe(0);
    expect(removed.out).toContain('Removed hello-stack 1.0.0: 0 files.');
    expect(removed.out).toContain('delete by hand');
    expect(removed.out).toContain('The removal is recorded.');
    for (const path of paths) {
      expect(removed.out).toContain(`left in place: ${path}`);
      expect(existsSync(join(project, path))).toBe(true);
    }
    expect(existsSync(receiptPath())).toBe(false);
    expect(mnema('stack', 'check').status).toBe(0);
    expect(mnema('stack', 'list').out).toContain('No stack is installed.');
  }, 60_000);

  it('is not exported, and the way it gives to export it works', () => {
    install();
    const receipt = asPublishedBefore();
    const out = join(sandbox, 'out');
    const ran = mnema('stack', 'export', 'hello-stack', out);
    expect(ran.status).toBe(1);
    expect(ran.err).toContain('STACK_RECEIPT_REFUSED');
    expect(ran.err).toContain('remove it, delete the files the removal names, and add it again');
    expect(existsSync(out)).toBe(false);

    const removed = mnema('stack', 'remove', 'hello-stack');
    for (const { path } of receipt.files) {
      expect(removed.out).toContain(`left in place: ${path}`);
      rmSync(join(project, path));
    }
    install();
    expect(mnema('stack', 'export', 'hello-stack', out).status).toBe(0);
    expect(existsSync(join(out, 'agents/greeter.md'))).toBe(true);
  }, 60_000);

  it('deletes no file in a folder written with --to either', () => {
    const into = join(sandbox, 'into');
    install('--to', into);
    const at = join(into, '.mnema-stacks', 'hello-stack.json');
    const { listing: _l, manifest: _m, ...old } = JSON.parse(readFileSync(at, 'utf8'));
    writeFileSync(at, JSON.stringify(old));
    const removed = mnema('stack', 'remove', 'hello-stack', '--to', into);
    expect(removed.status).toBe(0);
    for (const file of old.files) expect(existsSync(join(into, file.path))).toBe(true);
    expect(existsSync(at)).toBe(false);
  }, 60_000);

  it.each([
    ['the script', { file: 'hooks/note.sh', sha256: sha(NOTE) }],
    ['the event', { event: 'on-stop' }],
  ])(
    'offers no hook where the receipt and the source differ on %s',
    (_what, edit) => {
      install();
      const receipt = asPublishedBefore();
      receipt.hooks[0] = { ...receipt.hooks[0], ...edit };
      writeReceipt(receipt);
      const before = snapshot(project);
      const ran = enable('format');
      expect(ran.status).toBe(1);
      expect(ran.out).toContain('STACK_RECEIPT_REFUSED');
      expect(snapshot(project)).toEqual(before);
    },
    60_000,
  );

  it('offers a hook as the source declares it when the receipt agrees', () => {
    install();
    asPublishedBefore();
    const on = enable('format');
    expect(on.status).toBe(0);
    expect(on.out).toContain('on after-edit: Formats.');
    expect(on.out).toContain('echo formatted');
  }, 60_000);
});

const stored = (file: string) =>
  join(project, '.mnema/private/stack-hooks/hello-stack', file.slice('hooks/'.length));
const approvalsPath = () => join(project, '.mnema/private/stack-hooks/hello-stack.json');

describe('turning a hook off', () => {
  beforeEach(() => {
    install();
    expect(enable('format').status).toBe(0);
    expect(enable('note').status).toBe(0);
  }, 60_000);

  it.each([
    ['gone', () => rmSync(receiptPath())],
    ['refused', () => writeFileSync(receiptPath(), '{ not json')],
    [
      'naming another script',
      () => {
        const receipt = asPublishedBefore();
        receipt.hooks[0] = { ...receipt.hooks[0], file: 'hooks/note.sh', sha256: sha(NOTE) };
        writeReceipt(receipt);
      },
    ],
  ])(
    'takes back what was approved when the receipt is %s',
    (_what, change) => {
      change();
      const off = mnema('stack', 'disable', 'hello-stack', 'format');
      expect(off.status).toBe(0);
      expect(off.out).toContain('Took back the approval');
      expect(existsSync(stored('hooks/format.sh'))).toBe(false);
      expect(existsSync(stored('hooks/note.sh'))).toBe(true);
      expect(Object.keys(JSON.parse(readFileSync(approvalsPath(), 'utf8')).hooks)).toEqual([
        'note',
      ]);
    },
    60_000,
  );

  it('says that every approval was taken back when the approvals cannot be read', () => {
    writeFileSync(approvalsPath(), '{ not json');
    const off = mnema('stack', 'disable', 'hello-stack', 'format');
    expect(off.status).toBe(0);
    expect(off.out).toContain('could not be read, so every one of them was taken back');
    expect(off.out).not.toContain('Nothing changed');
    expect(existsSync(approvalsPath())).toBe(false);
    expect(existsSync(stored('hooks/note.sh'))).toBe(false);
  }, 60_000);

  it('reads an approval of another file than the hook names as stale', () => {
    const approvals = JSON.parse(readFileSync(approvalsPath(), 'utf8'));
    approvals.hooks.format.file = 'hooks/note.sh';
    writeFileSync(approvalsPath(), JSON.stringify(approvals));
    expect(mnema('stack', 'show', 'hello-stack').out).toContain('format  on after-edit  stale');
    expect(mnema('stack', 'check').status).toBe(1);
  }, 60_000);

  it('opens no path an approval names outside the hooks folder', () => {
    const outside = join(project, '.mnema/private/outside.sh');
    writeFileSync(outside, OTHER_TEXT);
    const approvals = JSON.parse(readFileSync(approvalsPath(), 'utf8'));
    approvals.hooks.format.file = 'hooks/../../../outside.sh';
    writeFileSync(approvalsPath(), JSON.stringify(approvals));
    expect(mnema('stack', 'show', 'hello-stack').out).toContain('format  on after-edit  altered');
    expect(mnema('stack', 'disable', 'hello-stack', 'format').status).toBe(0);
    expect(readFileSync(outside, 'utf8')).toBe(OTHER_TEXT);
    expect(existsSync(approvalsPath())).toBe(false);
  }, 60_000);
});

/**
 * A receipt the program itself wrote, whole and consistent, of the same stack with other bytes: it
 * binds to its own listing, and its digest is not the one the project adopted.
 */
function ofOtherBytes(): void {
  writeFileSync(join(source, 'hooks/format.sh'), '#!/bin/sh\necho other\n');
  const into = join(sandbox, 'other-bytes');
  install('--to', into);
  writeFileSync(receiptPath(), readFileSync(join(into, '.mnema-stacks', 'hello-stack.json')));
}

describe('a receipt that binds to its listing and not to the adoption', () => {
  it.each([
    ['names another digest than the adopted one', ofOtherBytes, 'tree adopted'],
    [
      'has no adoption standing',
      () => {
        const kept = readFileSync(receiptPath());
        expect(mnema('stack', 'remove', 'hello-stack').status).toBe(0);
        writeFileSync(receiptPath(), kept);
      },
      'no adoption of hello-stack stands',
    ],
  ])(
    'turns no hook on and exports nothing when it %s',
    (_what, change, said) => {
      install();
      expect(enable('note').status).toBe(0);
      change();
      const before = snapshot(project);
      const out = join(sandbox, 'out');
      for (const argv of [
        ['export', 'hello-stack', out],
        ['remove', 'hello-stack', '--dry-run'],
        ['remove', 'hello-stack'],
      ]) {
        const ran = mnema('stack', ...argv);
        expect(ran.status).toBe(1);
        expect(ran.err).toContain('STACK_RECEIPT_REFUSED');
        expect(ran.err).toContain(said);
      }
      const on = enable('format');
      expect(on.status).toBe(1);
      expect(on.out).toContain('STACK_RECEIPT_REFUSED');
      expect(on.out).toContain(said);
      expect(existsSync(out)).toBe(false);
      expect(snapshot(project)).toEqual(before);
      expect(mnema('stack', 'disable', 'hello-stack', 'note').status).toBe(0);
    },
    60_000,
  );

  it.each([
    ['under a name given with --as', ['--as', 'mine'], 'mine'],
    ['in the global scope', ['--scope', 'global'], 'hello-stack'],
  ])(
    'leaves enable and export as they were %s',
    (_what, extra, name) => {
      install(...extra);
      expect(enable('format', name).status).toBe(0);
      const out = join(sandbox, 'out');
      expect(mnema('stack', 'export', name, out).status).toBe(0);
      expect(existsSync(join(out, 'agents/greeter.md'))).toBe(true);
    },
    60_000,
  );

  it('asks no record about a folder written with --to', () => {
    const into = join(sandbox, 'into');
    install('--to', into);
    const out = join(sandbox, 'out');
    expect(mnema('stack', 'export', 'hello-stack', out, '--to', into).status).toBe(0);
  }, 60_000);
});

describe('a stack.json the receipt cannot keep as it is', () => {
  it('is refused at installation when it is not UTF-8', () => {
    const manifest = readFileSync(join(source, 'stack.json'), 'utf8');
    writeFileSync(
      join(source, 'stack.json'),
      Buffer.from(manifest.replace('Formats.', 'Formats \xff.'), 'latin1'),
    );
    const ran = mnema('stack', 'add', source, '--dry-run');
    expect(ran.status).toBe(1);
    expect(ran.err).toContain('not UTF-8');
  });
});
