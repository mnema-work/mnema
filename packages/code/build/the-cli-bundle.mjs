/**
 * Builds the CLI as one bundle: `dist/cli.js`, as the compiler left it, and everything it reaches,
 * folded into `dist/bundle/` by esbuild.
 *
 * WHAT IS INSIDE. The four workspace packages and their third-party dependencies, except two:
 * `string-width`, which `presentation/width.ts` loads with a `require` at run time that a bundler
 * cannot follow, and `react-devtools-core`, which ink imports only in its development mode and
 * which is not installed. Both stay as imports of the installed package.
 *
 * WHY IT IS SPLIT. An ES module is linked before its first line runs, so a single file would link
 * `node:sqlite` before the Node floor check speaks (`src/cli.ts` says why that matters). With
 * splitting on, every `import()` of the source stays a chunk of its own, and the entry `cli.js`
 * links only the floor check and what it needs; `tests/the-bundle-links-nothing-before-the-floor.test.ts`
 * walks the entry's static imports and holds it.
 *
 * WHAT IS FIXED AT BUILD TIME. `productStamp()` of `@mnema/core` hashes the files of its own
 * directory when it runs; in a bundle those files are not there. The build computes the stamp the
 * compiled package computes, from the same files, and writes it into the bundle as a constant, so
 * a cache built by one is read as current by the other. The same goes for the two plugin folders of
 * the repository: the package does not carry them, so the build hashes each and writes the digests in
 * (`MNEMA_PLUGIN_TREES`), and the doctor compares them with the folder a host installed.
 *
 * React and some of the dependencies are CommonJS, which calls `require`; an ES module has none, so
 * each chunk opens by making one. Not minified, so a stack trace names a line a person can read;
 * no source maps are written, so none is published.
 */

import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = new URL('.', import.meta.url);
const packageRoot = fileURLToPath(new URL('..', here));

/** Where the bundle goes: beside the compiler's output, in a folder of its own. */
export const BUNDLE_DIR = fileURLToPath(new URL('../dist/bundle', here));

/** What stays an import of the installed package instead of being folded in. */
export const LEFT_OUTSIDE = ['string-width', 'react-devtools-core'];

/** The name the constant has in `packages/core/src/projections/cache-meta.ts`. */
const STAMP = 'MNEMA_PRODUCT_STAMP';

/** The name of the constant that holds the digest of each plugin folder, as JSON. */
const PLUGIN_TREES = 'MNEMA_PLUGIN_TREES';

const REQUIRE =
  "import { createRequire as __mnemaCreateRequire } from 'node:module'; const require = __mnemaCreateRequire(import.meta.url);";

/**
 * What the build writes into the program as constants: the product stamp and the digest of each
 * plugin folder. Shared with `the-single-executable.mjs`, which folds the same program into one file.
 */
export async function constantsOfTheBuild() {
  const { productStamp } = await import(
    new URL('../../core/dist/projections/cache-meta.js', here).href
  );
  const { PLUGIN_FOLDERS, pluginTreeHash } = await import(
    new URL('../dist/plugin-tree-hash.js', here).href
  );
  const trees = {};
  for (const [name, folder] of Object.entries(PLUGIN_FOLDERS)) {
    const digest = pluginTreeHash(fileURLToPath(new URL(`../../../${folder}`, here)));
    if (digest === undefined) throw new Error(`the plugin folder ${folder} could not be read`);
    trees[name] = digest;
  }
  return {
    [STAMP]: JSON.stringify(productStamp()),
    [PLUGIN_TREES]: JSON.stringify(JSON.stringify(trees)),
  };
}

/** Writes the bundle into `outdir` (the build's own folder unless a test names another). */
export async function bundleTheCli(outdir = BUNDLE_DIR) {
  const define = await constantsOfTheBuild();
  // Emptying `outdir` takes the built-in stack index with it, which `the-stack-index.mjs` put
  // there after the last bundle: say so, and name the step that puts it back. A second `pnpm build`
  // prints it too, and runs that step next. A fresh build and a test's own folder hold no index,
  // and print nothing.
  if (existsSync(join(outdir, 'stack-index'))) {
    process.stderr.write(
      'the-cli-bundle.mjs empties dist/bundle/, which removes the built-in stack index: pnpm build puts it back in its next step; run alone, run node packages/code/build/the-stack-index.mjs after this one\n',
    );
  }
  rmSync(outdir, { recursive: true, force: true });
  return build({
    entryPoints: { cli: fileURLToPath(new URL('../dist/cli.js', here)) },
    absWorkingDir: packageRoot,
    outdir,
    bundle: true,
    splitting: true,
    platform: 'node',
    format: 'esm',
    target: 'node24',
    minify: false,
    sourcemap: false,
    external: LEFT_OUTSIDE,
    define,
    banner: { js: REQUIRE },
    logLevel: 'warning',
    // `import.meta` is ESM's own and the output is ESM: nothing is emptied.
    logOverride: { 'empty-import-meta': 'silent' },
    metafile: true,
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await bundleTheCli();
