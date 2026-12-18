// THE TOOLS MATCH THE LOCK: before `pnpm check:contribution` runs its first step, it compares the
// version of each tool it leans on that is installed in `node_modules` with the version the lockfile
// gives it, and says so on stderr when they differ. A clone whose `node_modules` came from another
// lockfile (after a pull that moved it, before `pnpm install`) runs another Biome, and Biome's rules
// change between versions, so `pnpm lint` can report what CI will not, or pass what CI refuses.
//
// It only warns. It never fails the run and never runs the install itself. `TOOLS` is the list of
// what is compared: another tool is one more row. `whatDiffers` is pure, over the versions read, so
// a test hands it versions; `toolsThatDiffer` reads them from a clone.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The command that puts the lockfile's versions in `node_modules` (CONTRIBUTING.md, "The gates"). */
export const INSTALL = 'pnpm install --frozen-lockfile';

/**
 * The tools compared, each a devDependency of the workspace root.
 * @type {readonly { name: string, why: string }[]}
 */
export const TOOLS = [{ name: '@biomejs/biome', why: 'the lint step' }];

/**
 * The version the lockfile gives `name` under `importers`, `.`, `devDependencies`, without the
 * peer suffix pnpm writes in brackets; `undefined` when the lockfile does not list it there.
 *
 * @param {string} lock the text of pnpm-lock.yaml
 * @param {string} name
 * @returns {string | undefined}
 */
export function lockedVersion(lock, name) {
  const lines = lock.split('\n');
  let place = 'outside';
  for (let i = 0; i < lines.length; i += 1) {
    const line = /** @type {string} */ (lines[i]);
    if (/^\S/.test(line)) place = line === 'importers:' ? 'importers' : 'outside';
    else if (place === 'importers' && /^ {2}\S/.test(line))
      place = line === '  .:' ? 'root' : 'importers';
    else if (place === 'root' && /^ {4}\S/.test(line))
      place = line === '    devDependencies:' ? 'dev' : 'root';
    else if (place === 'dev' && /^ {6}\S/.test(line)) {
      const key = line
        .trim()
        .replace(/:$/, '')
        .replace(/^'(.*)'$/, '$1');
      if (key !== name) continue;
      for (
        let j = i + 1;
        j < lines.length && /^ {8}\S/.test(/** @type {string} */ (lines[j]));
        j += 1
      ) {
        const version = /^ {8}version: '?([^'(\s]+)/.exec(/** @type {string} */ (lines[j]))?.[1];
        if (version !== undefined) return version;
      }
      return undefined;
    }
  }
  return undefined;
}

/**
 * One line for each tool whose installed version is not the locked one, or that is not installed.
 * A tool the lockfile does not list is not compared: there is nothing to say it should be.
 *
 * @param {readonly { name: string, why: string, installed: string | undefined, locked: string | undefined }[]} read
 * @returns {string[]}
 */
export function whatDiffers(read) {
  return read
    .filter(({ installed, locked }) => locked !== undefined && installed !== locked)
    .map(
      ({ name, why, installed, locked }) =>
        `${name} ${installed === undefined ? 'is not installed' : `${installed} is installed`}, and the lockfile pins ${locked}, which CI runs: ${why} may say what CI does not. Run: ${INSTALL}`,
    );
}

/**
 * The lines for the clone at `root`: each tool of `TOOLS` read from `node_modules` and from the lockfile.
 *
 * @param {string} root
 * @returns {string[]}
 */
export function toolsThatDiffer(root) {
  let lock = '';
  try {
    lock = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf-8');
  } catch {
    return [];
  }
  return whatDiffers(
    TOOLS.map(({ name, why }) => {
      /** @type {string | undefined} */
      let installed;
      try {
        installed = JSON.parse(
          readFileSync(join(root, 'node_modules', ...name.split('/'), 'package.json'), 'utf-8'),
        ).version;
      } catch {}
      return { name, why, installed, locked: lockedVersion(lock, name) };
    }),
  );
}
