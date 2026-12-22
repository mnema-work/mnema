// @reads-the-tree
/**
 * THE ARCHITECTURE PAGE IS WHAT THE CODE DRAWS, and every code link in its flows names what it points at.
 *
 * `docs/architecture.md` holds, between two markers, the package-to-package import graph that
 * `.github/the-architecture-page/graph.mjs` makes of the imports under `packages/*\/src`. A page
 * that differs from it is red; to redraw it, run the script.
 *
 * A link to a file that is not tracked is accused by `every-link-a-page-carries-lands.test.ts`,
 * which reads this page like any other. What it cannot say is that the file still holds what the
 * link is labelled with, so it is asked here: a link into a source file whose text is a bare
 * identifier in code font must name something that file DECLARES ({@link declares}), or, for a
 * tool or a command the file registers by name, a name it holds between quotes. The links carry
 * no line anchor, and one that does is refused ({@link anchored}): a line added above a function
 * moved every anchor below it, and the page needs that the file still declares the name, not
 * where. A link labelled with a file name is not asked for a name.
 *
 * AND THE GRAPH IS HELD AGAINST THE MANIFESTS: every import between two packages is one the
 * importer's `package.json` declares, and the layers have no ring.
 *
 * AND AGAINST THE BUILD ORDER: the `references` of each package's `tsconfig.json` name exactly the
 * packages its source imports, so `tsc --build` builds a package after each one it reads, and
 * keeps no reference the source has stopped using ({@link referencesThatDisagree}).
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BEGIN,
  blockOf,
  END,
  importGraph,
  layersOf,
  withBlock,
} from '../../../.github/the-architecture-page/graph.mjs';
import { ROOT } from './support/published-examples.js';

const PAGE = 'docs/architecture.md';
const page = readFileSync(join(ROOT, PAGE), 'utf-8');

interface Graph {
  packages: string[];
  edges: [string, string][];
  evidence: [string, string, string][];
}

/** What may stand before a declared name on its line. */
const MODIFIERS =
  '(?:(?:export|default|async|private|protected|public|static|readonly|abstract|override)\\s+)*';

/**
 * Whether a source file DECLARES `name`: a line that starts, after its indentation and modifiers,
 * with `function`, `class`, `const`, `let`, `var`, `interface`, `type`, `enum` or `def` and the
 * name, or a method: the name, an optional type parameter list and a parameter list that is
 * followed by a body (`{`, after an optional return type) rather than a `;`, so a call standing
 * at the start of a line is not one, nor a call whose argument is a callback (an arrow's body or
 * a `function`). A comment line starts with `*` or `//` and is never read as one.
 */
export function declares(text: string, name: string): boolean {
  const it = name.replace(/[\\[\].*+?^${}()|]/g, '\\$&');
  const keyword = new RegExp(
    `^[ \\t]*${MODIFIERS}(?:function\\*?|class|const|let|var|interface|type|enum|def)\\s+${it}\\b`,
    'm',
  );
  const method = new RegExp(
    `^[ \\t]*${MODIFIERS}${it}\\s*(?:<[^>;]*>)?\\s*\\((?:(?!=>\\s*\\{|function\\b)[^;])*?\\)\\s*(?::[^;{=]*)?\\{`,
    'm',
  );
  return keyword.test(text) || method.test(text);
}

/** Whether the file holds `name` between quotes, as a tool or a command is registered by name. */
export function holdsQuoted(text: string, name: string): boolean {
  return [`'${name}'`, `"${name}"`, `\`${name}\``].some((quoted) => text.includes(quoted));
}

/** The links of a page into a file of the repository that carry a line anchor (`#L12`, `#L3-L9`). */
export function anchored(text: string): string[] {
  return [...text.matchAll(/\]\((\.\.\/[^)\s#]+#L\d[^)\s]*)\)/g)].map(([, path]) => path as string);
}

/** The packages a `tsconfig.json` names in `references`, as the packages call themselves. */
export function referencesOf(text: string): string[] {
  const json = text.replace(/^\s*\/\/.*$/gm, '');
  const { references = [] } = JSON.parse(json) as { references?: { path: string }[] };
  return references.map(({ path }) => `@mnema/${path.replace(/^\.\.\//, '')}`).sort();
}

/**
 * Where the references of each package and the packages its source imports disagree: one line per
 * package and side, naming the package and which side has the one the other lacks.
 */
export function referencesThatDisagree(
  referenced: ReadonlyMap<string, readonly string[]>,
  imported: ReadonlyMap<string, readonly string[]>,
): string[] {
  const found: string[] = [];
  for (const name of [...new Set([...referenced.keys(), ...imported.keys()])].sort()) {
    const refs = referenced.get(name) ?? [];
    const imports = imported.get(name) ?? [];
    const extra = refs.filter((to) => !imports.includes(to));
    const missing = imports.filter((to) => !refs.includes(to));
    if (extra.length > 0) {
      found.push(
        `${name}: tsconfig references ${extra.join(', ')}, which its source does not import`,
      );
    }
    if (missing.length > 0) {
      found.push(
        `${name}: its source imports ${missing.join(', ')}, which tsconfig does not reference`,
      );
    }
  }
  return found;
}

describe('the architecture page', () => {
  const graph = importGraph(ROOT) as Graph;

  it('holds the import graph the script draws from the code', () => {
    expect(withBlock(page, blockOf(graph))).toBe(page);
  });

  it('is accused when its block is edited by hand, and when a marker is gone', () => {
    const edited = page.replace('code --> stacks', 'stacks --> code');
    expect(edited).not.toBe(page);
    expect(withBlock(edited, blockOf(graph))).toBe(page);
    expect(() => withBlock(page.replace(END, ''), blockOf(graph))).toThrow(/once each/);
    expect(page.split(BEGIN)).toHaveLength(2);
  });

  it("draws an edge only from a module of the importing package's own source", () => {
    expect(graph.evidence.length).toBe(graph.edges.length);
    for (const [from, to, source] of graph.evidence) {
      expect(source, `${from} to ${to}`).toMatch(
        new RegExp(`^packages/${from.replace('@mnema/', '')}/src/`),
      );
    }
  });

  it('draws only imports the importing package declares, in layers with no ring', () => {
    for (const [from, to] of graph.edges) {
      const manifest = JSON.parse(
        readFileSync(join(ROOT, 'packages', from.replace('@mnema/', ''), 'package.json'), 'utf-8'),
      ) as { dependencies?: object; devDependencies?: object };
      const declared = Object.keys({ ...manifest.dependencies, ...manifest.devDependencies });
      expect(declared, `${from} imports ${to}`).toContain(to);
    }
    const layer = layersOf(graph) as Map<string, number>;
    for (const [from, to] of graph.edges) {
      expect(layer.get(from) as number, `${from} is above ${to}`).toBeGreaterThan(
        layer.get(to) as number,
      );
    }
  });

  it('references in each tsconfig exactly the packages its source imports', () => {
    const referenced = new Map(
      graph.packages.map((name) => [
        name,
        referencesOf(
          readFileSync(
            join(ROOT, 'packages', name.replace('@mnema/', ''), 'tsconfig.json'),
            'utf-8',
          ),
        ),
      ]),
    );
    const imported = new Map(graph.packages.map((name) => [name, [] as string[]]));
    for (const [from, to] of graph.edges) imported.get(from)?.push(to);
    expect(graph.packages.length).toBeGreaterThan(5);
    expect(referencesThatDisagree(referenced, imported)).toEqual([]);
  });

  it('accuses an extra reference and a missing one, by package and by side', () => {
    expect(
      referencesThatDisagree(
        new Map([
          ['@mnema/a', ['@mnema/b', '@mnema/c']],
          ['@mnema/d', ['@mnema/b']],
          ['@mnema/e', ['@mnema/b']],
        ]),
        new Map([
          ['@mnema/a', ['@mnema/b']],
          ['@mnema/d', ['@mnema/b', '@mnema/c']],
          ['@mnema/e', ['@mnema/b']],
        ]),
      ),
    ).toEqual([
      '@mnema/a: tsconfig references @mnema/c, which its source does not import',
      '@mnema/d: its source imports @mnema/c, which tsconfig does not reference',
    ]);
    expect(
      referencesOf(
        '{\n  // a reason\n  "references": [{ "path": "../core" }, { "path": "../chain" }]\n}',
      ),
    ).toEqual(['@mnema/chain', '@mnema/core']);
  });

  it('carries no line anchor on a link to a source file', () => {
    expect(anchored(page)).toEqual([]);
  });

  it('is accused by a line anchor, whatever the link is labelled with', () => {
    const edited = [
      'See [`runIt`](../packages/a.ts#L12), [the hook](../plugin/hooks/hooks.json#L3-L9),',
      'a [page](cli-reference.md#layout-on-disk) and [`main`](../packages/b.py).',
    ].join('\n');
    expect(anchored(edited)).toEqual(['../packages/a.ts#L12', '../plugin/hooks/hooks.json#L3-L9']);
  });

  it('has every code link name something its file declares, or registers by name', () => {
    const named = [...page.matchAll(/\[`([A-Za-z_][\w-]*)`\]\((\.\.\/[^)#]+\.(?:ts|mjs|py))\)/g)];
    expect(named.length).toBeGreaterThan(20);
    for (const [, name, path] of named) {
      const text = readFileSync(join(ROOT, 'docs', path as string), 'utf-8');
      expect(
        declares(text, name as string) || holdsQuoted(text, name as string),
        `${name} in ${path}`,
      ).toBe(true);
    }
  });

  it('reads a declaration, and refuses a call, a comment and a name that is gone', () => {
    const file = [
      'export function runIt(a: string): void {',
      'export default async function runDefault() {',
      'export const TABLE = 1;',
      'let counter = 0;',
      'export interface Shape {',
      'type Alias = string;',
      'class Writer {',
      '  private static exclusively<T>(act: () => T): T {',
      '  checkpoint(): void {',
      '  async recover(',
      '    at: number,',
      '  ): Promise<void> {',
      'def main(argv):',
      '  called(first);',
      '  return passed({ a: 1 });',
      '  withCallback(() => {',
      '    if (ready) {',
      '  withFunction(function () {',
      ' * mentioned() in a comment',
      '// commented(x) {',
      "  .command('merge-tail')",
    ].join('\n');
    for (const name of [
      'runIt',
      'runDefault',
      'TABLE',
      'counter',
      'Shape',
      'Alias',
      'Writer',
      'exclusively',
      'checkpoint',
      'recover',
      'main',
    ])
      expect(declares(file, name), name).toBe(true);
    for (const name of [
      'called',
      'passed',
      'withCallback',
      'withFunction',
      'mentioned',
      'commented',
      'gone',
      'merge-tail',
    ])
      expect(declares(file, name), name).toBe(false);
    expect(holdsQuoted(file, 'merge-tail')).toBe(true);
    expect(holdsQuoted(file, 'called')).toBe(false);
  });
});
