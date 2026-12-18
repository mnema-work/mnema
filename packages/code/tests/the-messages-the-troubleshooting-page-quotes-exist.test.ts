// @reads-the-tree
/**
 * EVERY MESSAGE THE TROUBLESHOOTING PAGE QUOTES IS ONE THE PRODUCT CAN PRINT.
 *
 * A person pastes what mnema printed into a search box and lands on `docs/troubleshooting.md`. The
 * page is only worth that if its quotes are the words the program says: a message reworded in the
 * source and left as it was on the page is a page nobody finds again. So every blockquote line of
 * the page is held to the production source (`packages/*\/src`, tests excluded, as git lists it).
 *
 * HOW A QUOTE IS READ. A leading `Refused (CODE):` is the frame every refusal is printed in: it is
 * dropped once `CODE` is found as a string in the source. The rest is split at each `<what>`, the
 * place the program fills in (a path, a reason, a list), and every piece of
 * {@link SHORTEST_PIECE} characters or more must appear in the source. Shorter pieces (`: `, a lone
 * quote) would be found anywhere and prove nothing.
 *
 * WHAT IT DOES NOT HOLD. That the pieces come from ONE message, in that order, or that the message
 * is printed where the entry says. A quote assembled from two messages would pass. The page's
 * prose around a quote is not read either.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const PAGE = join(ROOT, 'docs', 'troubleshooting.md');

/** A piece shorter than this would be found in any source; it is not looked for. */
const SHORTEST_PIECE = 12;

/**
 * One spelling for the page and the source: an escaped backtick is a backtick, two string literals
 * joined by `+` over a line break are one (a template joined to a quoted string too, since a
 * message often goes on in plain quotes after the line that fills something in), and every run of
 * whitespace is one space.
 */
export function normalised(text: string): string {
  return text
    .replaceAll('\\`', '`')
    .replace(/(['"`])\s*\+\s*\n\s*['"`]/g, '')
    .replace(/\s+/g, ' ');
}

/** The quoted lines of a page, each without its `> `. */
function quotesOf(page: string): string[] {
  return page
    .split('\n')
    .filter((line) => line.startsWith('> '))
    .map((line) => line.slice(2).trim());
}

/** What of a quote must be in the source: the code of its refusal frame, and its long pieces. */
function whatMustExist(quote: string): { code: string | undefined; pieces: string[] } {
  const framed = /^Refused \(([A-Z][A-Z0-9_]+)\): /.exec(quote);
  const rest = framed === null ? quote : quote.slice(framed[0].length);
  return {
    code: framed?.[1],
    pieces: rest.split(/<[^<>]+>/).filter((piece) => piece.length >= SHORTEST_PIECE),
  };
}

const SOURCE = normalised(
  execFileSync('git', ['ls-files', '-z', '--', 'packages/*/src/*.ts', 'packages/*/src/**/*.ts'], {
    cwd: ROOT,
    encoding: 'utf-8',
  })
    .split('\0')
    .filter((path) => path !== '' && !path.endsWith('.test.ts'))
    .map((path) => readFileSync(join(ROOT, path), 'utf-8'))
    .join('\n'),
);

describe('the troubleshooting page', () => {
  it('quotes messages, and every one is in the source, code and pieces', () => {
    const quotes = quotesOf(readFileSync(PAGE, 'utf-8'));
    expect(quotes.length).toBeGreaterThanOrEqual(6);
    for (const quote of quotes) {
      const { code, pieces } = whatMustExist(normalised(quote));
      if (code !== undefined) expect(SOURCE, quote).toMatch(new RegExp(`['"\`]${code}['"\`]`));
      expect(pieces.length, quote).toBeGreaterThan(0);
      for (const piece of pieces)
        expect(SOURCE.includes(piece), `${quote}\n  missing: ${piece}`).toBe(true);
    }
  });

  it('reads an escaped backtick and a `+` joint as the message prints them', () => {
    const literal = "'Run \\`mnema init\\` in the ' +\n      'project’s own directory'";
    expect(normalised(literal)).toBe("'Run `mnema init` in the project’s own directory'");
    const mixed = "`a template that is ` +\n      'not set'";
    expect(normalised(mixed)).toBe("`a template that is not set'");
    expect(whatMustExist('Refused (SOME_CODE): at <path>: nothing to found here.')).toEqual({
      code: 'SOME_CODE',
      pieces: [': nothing to found here.'],
    });
  });
});
