/**
 * The "Layout on disk" block of `docs/cli-reference.md` names every entry the code puts in the
 * machine's data directory (`~/.mnema`, or the directory `$MNEMA_HOME` names), so that whoever looks
 * in that folder finds each name on the page, with what it is and whether it may be deleted.
 *
 * The names are literals here, each beside the line of the source that writes it, on purpose: a name
 * read from the code would agree with the page whatever the page forgot. A new entry in the data
 * directory is a new line here and a new line in the block.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const PAGE = fileURLToPath(new URL('../../../docs/cli-reference.md', import.meta.url));

/** Every name the code writes under the data directory. */
export const ENTRIES = [
  // packages/core/src/topology/resolve.ts:66, IDENTITY_DIR; its backup/ is packages/chain/src/chain/layout.ts:254
  'identity/',
  // packages/core/src/topology/resolve.ts:64, GLOBAL_DIR
  'global/',
  // packages/core/src/topology/resolve.ts:68, AGENTS_DIR, joined at :155
  'agents/',
  // packages/code/src/session-journal.ts:61, SESSIONS_DIR; let go at :64 (30 days) and :67 (50)
  'sessions/',
  // packages/code/src/tool-calls.ts:44, TOOL_CALLS_DIR
  'tool-calls/',
  // packages/core/src/projections/tree-index.ts:79, treeIndexFile
  'cache/',
  // packages/core/src/topology/backup/config.ts:22, BACKUP_CONFIG
  'backup.json',
  // packages/core/src/topology/backup/git-destination.ts:92, cacheOf
  'backup-git/',
  // packages/core/src/topology/backup/aside.ts:88, HOME_ASIDE_DIR
  'before-restore/',
  // packages/core/src/topology/backup/aside.ts:92, asidePlaceInHome
  'restoring.lock',
  // packages/code/src/swallowed-ledger.ts:54, SWALLOWED_DIR; plugin/hooks/swallowed.mjs writes it too
  'log/',
  // packages/code/src/inherited-record.ts:164, homeOf
  'inherited/',
] as const;

/** The first fenced block under a heading of a page, or undefined when there is none. */
export function blockUnder(page: string, heading: string): string | undefined {
  const lines = page.split('\n');
  const at = lines.findIndex(
    (line) => /^#{1,6} /.test(line) && line.replace(/^#+ /, '') === heading,
  );
  if (at === -1) return undefined;
  const open = lines.findIndex((line, index) => index > at && line.startsWith('```'));
  if (open === -1 || lines.slice(at + 1, open).some((line) => /^#{1,6} /.test(line)))
    return undefined;
  const close = lines.findIndex((line, index) => index > open && line.startsWith('```'));
  return close === -1 ? undefined : lines.slice(open + 1, close).join('\n');
}

/** The names of `entries` that no line of `block` puts under `~/.mnema/`. */
export function missingFrom(block: string, entries: readonly string[]): string[] {
  return entries.filter((name) => !block.includes(`~/.mnema/${name}`));
}

describe('the layout block of the command reference', () => {
  it('names every entry of the data directory', () => {
    const block = blockUnder(readFileSync(PAGE, 'utf-8'), 'Layout on disk');
    expect(block).toBeDefined();
    expect(missingFrom(block as string, ENTRIES)).toEqual([]);
  });

  it('reads the block under its heading and no other, and names what is missing', () => {
    const page = [
      '## Elsewhere',
      '',
      '```',
      '~/.mnema/cache/  not this one',
      '```',
      '',
      '## Layout on disk',
      '',
      '```',
      '~/.mnema/global/   the record',
      '```',
    ].join('\n');
    const block = blockUnder(page, 'Layout on disk') as string;
    expect(block).toBe('~/.mnema/global/   the record');
    expect(missingFrom(block, ['global/', 'cache/'])).toEqual(['cache/']);
    expect(
      blockUnder('## Layout on disk\n\n## Next\n\n```\nx\n```', 'Layout on disk'),
    ).toBeUndefined();
  });
});
