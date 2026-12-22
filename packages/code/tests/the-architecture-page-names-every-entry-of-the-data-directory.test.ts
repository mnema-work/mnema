/**
 * The section "What is on disk" of `docs/architecture.md` names every entry the code puts in the
 * machine's data directory (`~/.mnema`, or the directory `$MNEMA_HOME` names), so that the page that
 * says what each place holds says it of every place, and whether the record depends on it.
 *
 * The names are literals here, each beside the line of the source that writes it, on purpose: a name
 * read from the code would agree with the page whatever the page forgot. The list is the same as the
 * command reference's (`the-layout-block-names-every-entry-of-the-data-directory.test.ts`); each
 * page keeps its own test, so that one page's change cannot pass the other's.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const PAGE = fileURLToPath(new URL('../../../docs/architecture.md', import.meta.url));

/** Every name the code writes under the data directory. */
const ENTRIES = [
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

/** A section of a page: from its `## ` heading to the next `## `, or undefined when there is none. */
function sectionOf(page: string, heading: string): string | undefined {
  const lines = page.split('\n');
  const at = lines.indexOf(`## ${heading}`);
  if (at === -1) return undefined;
  const next = lines.findIndex((line, index) => index > at && line.startsWith('## '));
  return lines.slice(at + 1, next === -1 ? undefined : next).join('\n');
}

/** The names of `entries` the section does not write in code font, as the start of a path. */
function missingFrom(section: string, entries: readonly string[]): string[] {
  return entries.filter((name) => !section.includes(`\`${name}`));
}

describe('the architecture page', () => {
  it('names every entry of the data directory in "What is on disk"', () => {
    const section = sectionOf(readFileSync(PAGE, 'utf-8'), 'What is on disk');
    expect(section).toBeDefined();
    expect(missingFrom(section as string, ENTRIES)).toEqual([]);
  });

  it('reads that section and no other, and names what is missing', () => {
    const page = [
      '## What is on disk',
      '',
      '- `global/` is the tree.',
      '',
      '## The main flows',
      '',
      '- `cache/` is not in the section.',
    ].join('\n');
    const section = sectionOf(page, 'What is on disk') as string;
    expect(missingFrom(section, ['global/', 'cache/'])).toEqual(['cache/']);
    expect(sectionOf(page, 'Nowhere')).toBeUndefined();
  });
});
