// @plants-damage
/**
 * A READ SERIALIZES EACH STORED EVENT ONCE: the line is serialized whole, to see that it is
 * canonical, and the event's bytes are then its slice of that line, not a second serialization.
 *
 * What makes it safe is that the slice IS the canonical bytes of the event, so it is held here
 * against `canonicalBytes`, which serializes the value from scratch: over generated payloads and
 * over the lines a slice could be cut wrong in.
 */

import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import fc from 'fast-check';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { pythonRun } from '../../tests/support/second-reader-session.js';
import { identityFounded, taskCreated } from '../events/build.js';
import { type CanonicalValue, canonicalBytes, canonicalStringify } from '../events/canonical.js';
import { catalogUpcasters } from '../events/registry.js';
import { canonicalVectors, UNREAD_VECTORS } from '../events/vectors.js';
import { openChainForWriting, verify } from './chain.js';
import { entryHashHolds, parseEntry } from './entry.js';
import { eventBytes, writtenAsStored } from './hash.js';

const SEED = Number(process.env.FC_SEED);
const VERIFIER = fileURLToPath(new URL('../../verifier/mnema_verify.py', import.meta.url));

const upcasters = catalogUpcasters();
const LINK = { tail: 't', seq: 0, prev: null, hash: 'h' };

/** The line that holds `event`, as a writer lays it out. */
const lineOf = (event: unknown, link: CanonicalValue = LINK): string =>
  canonicalStringify({ event: event as CanonicalValue, link });

/** The bytes a read hands to the proofs are those a serialization of the value would give. */
function holdsTheBytes(line: string): void {
  const entry = parseEntry(line, upcasters);
  expect(eventBytes(entry.written)).toEqual(canonicalBytes(entry.written.value));
}

/** The marks a slice could be cut at, loose and inside whole keys and values. */
const MARKS = [',"link":', '{"event":', '"link":', '","link":{', '}', '{', '"', '\\', ',', ':'];

const textArb: fc.Arbitrary<string> = fc.oneof(
  fc.string({ unit: 'binary', maxLength: 12 }).filter((text) => !/\p{Surrogate}/u.test(text)),
  fc
    .array(fc.constantFrom(...MARKS, 'link', 'event', 'é', 'é', '😀', '\n'), { maxLength: 6 })
    .map((parts) => parts.join('')),
);

const keyArb = fc
  .oneof(textArb, fc.constantFrom('link', 'event', 'hash', '10', '2'))
  .filter((key) => key !== '__proto__');

const payloadArb = fc.letrec<{ value: CanonicalValue }>((tie) => ({
  value: fc.oneof(
    { maxDepth: 3 },
    fc.constant(null),
    fc.boolean(),
    fc.integer(),
    textArb,
    fc.array(tie('value'), { maxLength: 4 }),
    fc.dictionary(keyArb, tie('value'), { maxKeys: 4 }),
  ),
})).value;

/** An event of a kind no version declares carries any payload object, so it can hold anything. */
const unread = (payload: CanonicalValue) => ({ ...UNREAD_VECTORS[0]?.event, payload });

describe('the event bytes of a read line', () => {
  it('are taken from the line at the parse, not serialized from the value again', () => {
    const line = lineOf(unread({ says: 'as written' }));
    const entry = parseEntry(line, upcasters);
    // Nothing changes a parsed value; changing it here tells the two sources apart.
    (entry.written.value as { payload: { says: string } }).payload.says = 'changed after';
    expect(new TextDecoder().decode(eventBytes(entry.written))).toContain('"says":"as written"');
    // Another written form of the same object is serialized: the line's bytes stay with one.
    for (const other of [writtenAsStored(entry.written.value), { ...entry.written }]) {
      expect(new TextDecoder().decode(eventBytes(other))).toContain('"says":"changed after"');
    }
  });

  it('stay the same when the encoder makes them in another realm, as in a page', () => {
    const entry = parseEntry(lineOf(unread({ says: 'as written' })), upcasters);
    const Foreign = runInNewContext('Uint8Array') as Uint8ArrayConstructor;
    const encoder = new TextEncoder();
    vi.stubGlobal(
      'TextEncoder',
      class {
        encode = (text: string) => Foreign.from(encoder.encode(text));
      },
    );
    try {
      const first = eventBytes(entry.written);
      expect(first).not.toBeInstanceOf(Uint8Array);
      expect(eventBytes(entry.written)).toBe(first);
      expect(Array.from(first)).toEqual(
        Array.from(encoder.encode(canonicalStringify(entry.written.value))),
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('are the canonical bytes of the event, whatever its payload holds', () => {
    fc.assert(
      fc.property(fc.dictionary(keyArb, payloadArb, { maxKeys: 5 }), (payload) => {
        let line: string;
        try {
          line = lineOf(unread(payload));
        } catch {
          return fc.pre(false); // Keys that collide once normalized have no bytes and no line.
        }
        holdsTheBytes(line);
      }),
      { seed: SEED, numRuns: 500 },
    );
  });

  it.each([
    ['the mark as a string value', { a: ',"link":' }],
    ['the mark at the end of a string, before a key', { a: 'x,', link: { hash: 'h' } }],
    ['a key named link, nested and last', { z: { event: 1, link: { event: { link: null } } } }],
    ['the mark as a key', { ',"link":': '{"event":' }],
    ['non-ASCII and escapes around it', { é: '😀,"link":\\"\n\u0001 ' }],
    ['integer keys, which a parse reorders', { '10': ',"link":', '2': 'x' }],
  ])('are the event and no more, with %s', (_, payload) => {
    holdsTheBytes(lineOf(unread(payload)));
  });

  it('are cut before the link, whatever the link says', () => {
    const odd = { tail: ',"link":', seq: 7, prev: '{"event":', hash: 'x,' };
    holdsTheBytes(lineOf(unread({ a: 1 }), odd));
  });

  it.each([...canonicalVectors(), ...UNREAD_VECTORS].map((one) => [one.name, one.event] as const))(
    'are the canonical bytes of the vector %s',
    (_, event) => {
      holdsTheBytes(lineOf(event));
    },
  );
});

describe('a line altered on disk and still canonical', () => {
  const scratch: string[] = [];
  afterAll(() => {
    for (const one of scratch) rmSync(one, { recursive: true, force: true });
  });

  it('is found by its hash and by verify, in both readers', () => {
    const keyRoot = mkdtempSync(join(tmpdir(), 'mnema-once-key-'));
    const record = mkdtempSync(join(tmpdir(), 'mnema-once-record-'));
    scratch.push(keyRoot, record);
    const writer = openChainForWriting(record, { keyRoot });
    const env = (subject: string) => ({
      at: new Date(Date.UTC(2026, 6, 20)).toISOString(),
      who: writer.anchor,
      signerFp: writer.signerFingerprint,
      subject,
    });
    writer.append(identityFounded(env(writer.anchor), { foundingFp: writer.signerFingerprint }));
    writer.append(taskCreated(env('task-1'), { title: 'as it was signed' }));

    const tails = join(record, 'tails');
    const tail = join(tails, readdirSync(tails)[0] as string);
    const segment = join(tail, '000001.jsonl');
    const altered = readFileSync(segment, 'utf-8').replace('as it was signed', 'as it was edited');
    writeFileSync(segment, altered);
    const line = altered.split('\n')[1] as string;
    expect(line).toContain('as it was edited');
    expect(lineOf(JSON.parse(line).event, JSON.parse(line).link)).toBe(line);

    expect(entryHashHolds(parseEntry(line, upcasters))).toBe(false);
    const here = verify(record, upcasters);
    expect(here.ok).toBe(false);
    expect(here.issues.map((one) => one.detail)).toContain(
      'entry hash mismatch: content or link was altered',
    );
    const run = pythonRun('python3', [VERIFIER, '--json', 'record', record]);
    expect((JSON.parse(run.stdout) as { verdict: string }).verdict).toBe('REFUSED');
  });
});
