// @reads-the-tree
/**
 * THE PACKAGE SHIPS EVERY FILE THE SOURCE READS FROM IT.
 *
 * `packageFile('…')` names a file of the installed package. In a checkout the build leaves every
 * one of them there, so a path `files` leaves out passes the whole suite and fails only for the
 * person who installed: `mnema site` did, asking for `dist/site-verifier.js` while `files` listed
 * only `dist/bundle/`. So the paths are read out of the source, never typed here, and each is
 * looked for in what `npm pack` says the package carries; then the packed tarball is extracted and
 * its `mnema site` writes a page.
 *
 * WHAT IT DOES NOT SEE. A file of the package read some other way than through `packageFile`.
 */

import { execFileSync } from 'node:child_process';
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const PACKAGE = fileURLToPath(new URL('../', import.meta.url));
const SOURCE = join(PACKAGE, 'src');

/** Paths the source asks for that are there only in a checkout, each with why that is right. */
const ONLY_IN_A_CHECKOUT: Readonly<Record<string, string>> = {};

const SANDBOX = mkdtempSync(join(tmpdir(), 'mnema-ships-'));
afterAll(() => rmSync(SANDBOX, { recursive: true, force: true }));

/** An environment with nothing of the machine's in it but the PATH: no registry, no settings. */
const BARE = {
  PATH: process.env.PATH ?? '',
  HOME: join(SANDBOX, 'home'),
  npm_config_cache: join(SANDBOX, 'npm-cache'),
  npm_config_offline: 'true',
  npm_config_update_notifier: 'false',
};
mkdirSync(BARE.HOME);

/**
 * What one source text asks `packageFile` for. A call whose argument is not a plain string cannot
 * be looked for in a tarball, so it is returned as unreadable rather than passed over.
 */
function askedIn(text: string): { paths: string[]; unreadable: string[] } {
  const paths: string[] = [];
  const unreadable: string[] = [];
  for (const line of text.split('\n')) {
    if (/^\s*(\*|\/\/|\/\*)/.test(line)) continue;
    for (const call of line.matchAll(/(?<!function )\bpackageFile\(/g)) {
      const literal = /^\s*(['"])([^'"]+)\1\s*\)/.exec(line.slice(call.index + call[0].length));
      if (literal?.[2] === undefined) unreadable.push(line.trim());
      else paths.push(literal[2]);
    }
  }
  return { paths, unreadable };
}

/** The asked paths that neither the tarball carries, as a file or a folder, nor a reason excuses. */
function missingFrom(packed: readonly string[], asked: readonly string[]): string[] {
  return asked.filter(
    (path) =>
      !(path in ONLY_IN_A_CHECKOUT) &&
      !packed.some((file) => file === path || file.startsWith(`${path}/`)),
  );
}

const ASKED = readdirSync(SOURCE, { recursive: true, encoding: 'utf-8' })
  .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
  .map((file) => askedIn(readFileSync(join(SOURCE, file), 'utf-8')));
const PATHS = [...new Set(ASKED.flatMap((one) => one.paths))].sort();

const PACKED = (
  JSON.parse(
    execFileSync('npm', ['pack', '--dry-run', '--json'], {
      cwd: PACKAGE,
      env: BARE,
      encoding: 'utf-8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }),
  ) as [{ files: { path: string }[] }]
)[0].files.map((file) => file.path);

describe('the package ships every file the source reads from it', () => {
  it('reads the paths out of the source', () => {
    expect(ASKED.flatMap((one) => one.unreadable)).toEqual([]);
    // Not vacuous: the reader finds the calls the source is known to make.
    expect(PATHS).toEqual(expect.arrayContaining(['dist/site-verifier.js', 'package.json']));
  });

  it('carries every one of them in the tarball', () => {
    expect(missingFrom(PACKED, PATHS)).toEqual([]);
    expect(PACKED).toContain('dist/site-verifier.js');
  });

  it('accuses a path the tarball lacks, and a call it cannot read', () => {
    const without = PACKED.filter((file) => file !== 'dist/site-verifier.js');
    expect(missingFrom(without, PATHS)).toEqual(['dist/site-verifier.js']);
    expect(askedIn('const at = packageFile(name);').unreadable).toEqual([
      'const at = packageFile(name);',
    ]);
  });

  it('excuses no path the source has stopped asking for', () => {
    expect(Object.keys(ONLY_IN_A_CHECKOUT).filter((path) => !PATHS.includes(path))).toEqual([]);
  });

  it('writes the page with the `mnema site` of the extracted tarball', () => {
    // `pnpm pack`, which is what a release publishes with. The folder is outside the checkout, so
    // the package root the binary finds is the extracted one.
    const tarball = (
      JSON.parse(
        execFileSync('pnpm', ['pack', '--json', '--pack-destination', SANDBOX], {
          cwd: PACKAGE,
          encoding: 'utf-8',
          maxBuffer: 64 * 1024 * 1024,
          stdio: ['ignore', 'pipe', 'ignore'],
        }),
      ) as { filename: string }
    ).filename;
    execFileSync('tar', ['-xzf', tarball, '-C', SANDBOX]);
    const installed = join(SANDBOX, 'package');
    // The one dependency an install brings beside it, linked in since nothing may reach a registry.
    mkdirSync(join(installed, 'node_modules'));
    symlinkSync(
      realpathSync(join(PACKAGE, 'node_modules/string-width')),
      join(installed, 'node_modules/string-width'),
    );
    const project = join(SANDBOX, 'project');
    mkdirSync(project);
    execFileSync('git', ['init', '-q'], { cwd: project, env: BARE });

    const mnema = (...args: string[]) =>
      execFileSync(process.execPath, [join(installed, 'dist/bundle/cli.js'), ...args], {
        cwd: project,
        env: BARE,
        encoding: 'utf-8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    mnema('init');
    mnema(
      'decision',
      'record',
      'Keep money as integer cents',
      'Float sums drift; cents are exact.',
    );
    const out = join(SANDBOX, 'page');
    mnema('site', '--out', out);

    const page = readFileSync(join(out, 'index.html'), 'utf-8');
    expect(page).toContain('Keep money as integer cents');
    expect(page).toContain(readFileSync(join(installed, 'dist/site-verifier.js'), 'utf-8'));
  }, 60_000);
});
