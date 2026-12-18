/**
 * THE BUNDLE SAYS IT REMOVES THE STACK INDEX when it empties a folder that holds one.
 *
 * `build/the-cli-bundle.mjs` empties its folder before it writes, and `build/the-stack-index.mjs`
 * puts the built-in index inside that folder after it (#1256). Run alone after a build, the
 * bundle step used to take the index with it without a word; it now prints one line on stderr
 * naming the step that puts it back. A folder with no index (a fresh build, a test's own folder)
 * prints nothing. Put the check back out and the first case fails.
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';

const PACKAGE = fileURLToPath(new URL('../', import.meta.url));
const SANDBOX = mkdtempSync(join(tmpdir(), 'mnema-bundle-index-'));
afterAll(() => rmSync(SANDBOX, { recursive: true, force: true }));
afterEach(() => vi.restoreAllMocks());

const { bundleTheCli } = (await import(
  pathToFileURL(join(PACKAGE, 'build', 'the-cli-bundle.mjs')).href
)) as { bundleTheCli: (outdir: string) => Promise<unknown> };

/** What `bundleTheCli` wrote on stderr while it bundled into `outdir`. */
async function stderrOf(outdir: string): Promise<string> {
  const written: string[] = [];
  vi.spyOn(process.stderr, 'write').mockImplementation((chunk: string | Uint8Array) => {
    written.push(String(chunk));
    return true;
  });
  await bundleTheCli(outdir);
  return written.join('');
}

describe('the bundle step over its own folder', () => {
  it('names the step that puts the stack index back when the folder held one', async () => {
    const outdir = join(SANDBOX, 'with-index');
    mkdirSync(join(outdir, 'stack-index'), { recursive: true });
    writeFileSync(join(outdir, 'stack-index', 'index.json'), '{"stacks":[]}\n');
    const said = await stderrOf(outdir);
    expect(said).toContain('removes the built-in stack index');
    expect(said).toContain('node packages/code/build/the-stack-index.mjs');
  });

  it('prints nothing over a folder with no stack index', async () => {
    // Not `toBe('')`: Node writes its own one-time warnings on stderr (on Node 22, the
    // ExperimentalWarning for SQLite), and this case alone would catch them.
    const said = await stderrOf(join(SANDBOX, 'empty'));
    expect(said).not.toContain('the-cli-bundle.mjs');
    expect(said).not.toContain('stack index');
  });
});
