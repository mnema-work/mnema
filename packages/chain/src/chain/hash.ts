/**
 * Hashing primitives for the chain.
 *
 * Two distinct digests, kept separate on purpose:
 *   - the ENTRY hash links an entry to its predecessor and position (T1: it
 *     detects accidental corruption and reordering);
 *   - the CONTENT ROOT is folded from the canonical event BYTES alone and is
 *     what a checkpoint signs (T2/T4).
 *
 * The load-bearing invariant: the content root is recomputed from the event
 * bytes, never from a stored entry hash. If the root were folded over stored
 * hashes, an adversary who edits an event and then repairs the keyless
 * hash-chain would leave the stored head unchanged, and the signature over it
 * would still verify. Folding over the content means editing any event flips
 * the root even after every entry hash is repaired, so the Ed25519 signature no
 * longer matches.
 *
 * Every digest is over a FRAMED byte stream: each field is preceded by its
 * length, and each construction begins with a domain tag. Plain concatenation
 * would let two different field tuples collide (`"a"+"bc"` vs `"ab"+"c"`);
 * framing makes the split points unambiguous, so distinct inputs always produce
 * distinct bytes and only a real SHA-256 collision could forge a match.
 *
 * The second load-bearing invariant, and the reason {@link WrittenEvent} exists:
 * both digests are over the form that was WRITTEN, never over the form a reader
 * gets back.
 */

import { createHash } from 'node:crypto';

import { type CanonicalValue, canonicalBytes } from '../events/canonical.js';
import type { CatalogEvent } from '../events/catalog.js';
import { toCanonical } from '../events/parse.js';

/**
 * The domain tag every entry hash begins with. Exported off the package's public
 * surface (this module, not `index.ts`), because a doc and a published artifact
 * both NAME it, and a name typed into prose is a name that can come to differ
 * from the code. `FORMAT.md`'s guard and the vectors artifact read it from here,
 * so the day this becomes `v2` the two of them go red instead of going stale.
 */
export const ENTRY_DOMAIN = 'mnema.entry.v1';

/** The domain tag every content-root fold begins with. Named for the same reason. */
export const ROOT_DOMAIN = 'mnema.root.v1';

declare const writtenBrand: unique symbol;

/**
 * The event AS IT WAS WRITTEN: the canonical value whose bytes the entry hash
 * links and the checkpoint signature covers.
 *
 * It is a type of its own, and not merely a `CatalogEvent`, because the two are
 * not interchangeable and the difference is invisible at a call site. Reading a
 * stored line LIFTS the event through the registered upcasters (see
 * upcaster.ts), so what a reader holds is the event re-expressed under today's
 * contract: a READING, with the same standing as a projection. The proof was
 * made over the bytes that reached the disk, so it can only ever be recomputed
 * over those. Hand a lifted event to a digest and the first kind that ever gains
 * a v2 makes every chain written before it report as tampered: the entry hashes
 * stop matching (T1) and, worse, the checkpoint signatures stop verifying
 * (T2/T4), a keyless-editor alarm raised by an honest read.
 *
 * The brand is what turns that rule into a compile error. A `CatalogEvent`
 * cannot be passed where a `WrittenEvent` is wanted, so a future digest site
 * cannot repeat the mistake by accident; it has to say which form it means, and
 * only the three producers below can say it.
 */
export interface WrittenEvent {
  readonly [writtenBrand]: true;
  /** The canonical value that was (or is about to be) serialized to the line. */
  readonly value: CanonicalValue;
}

/**
 * The written form of an event this process BUILT and is about to append. The
 * builder produces the current contract's shape, so what it will write is what
 * it holds: the write path's only source of a written form.
 */
export function writtenAsBuilt(event: CatalogEvent): WrittenEvent {
  return { value: toCanonical(event) } as WrittenEvent;
}

/**
 * The written form recovered from a stored line: the event object exactly as
 * `JSON.parse` returned it, BEFORE any upcaster ran and before the catalog
 * rebuilt it. Re-canonicalizing that value reproduces the bytes the writer
 * hashed, whatever version the line was written under.
 *
 * THIS USED TO FORGIVE A REFORMATTED LINE, and said why: key order, whitespace and
 * Unicode composition could be changed by an honest reformat or a merge without
 * changing the fact, so re-canonicalizing the value let such a line verify. That
 * premise fell on two facts: `FORMAT.md` section 4 says the line IS the canonical
 * serialization, and the second reader refused every reformatted line this product
 * verified, while nothing this product writes ever produces one. So a line that is
 * not canonical is refused before this is reached, at the parse, by
 * `parseCanonicalLine`, and so is a key written TWICE, which the recomputation alone
 * could not see (`JSON.parse` keeps the last, which is the signed value). Both are
 * held by `both-readers-read-the-same-bytes.test.ts`. Re-canonicalizing here is now
 * the same bytes as the event's slice of the line, so the parse of an entry hands that slice over
 * ({@link writtenFromText}) and a line is not serialized a second time; this producer is for a
 * value that comes without its line. What it never forgave is content: a field the writer never wrote, or one whose
 * value was edited, canonicalizes to different bytes and the recomputation says so.
 */
export function writtenAsStored(value: CanonicalValue): WrittenEvent {
  return { value } as WrittenEvent;
}

/**
 * The written form of an event read from a stored line, when the reader already holds the text of
 * its canonical serialization: the event's slice of a line accepted as canonical. {@link eventBytes}
 * then encodes that text instead of serializing the value again. The caller answers for `text` being
 * the canonical serialization of `value`, so this stays off the package's public surface and
 * its only caller is the parse of an entry, in `entry.ts`.
 */
export function writtenFromText(value: CanonicalValue, text: string): WrittenEvent {
  const written = writtenAsStored(value);
  HELD.set(written, text);
  return written;
}

/**
 * The canonical bytes of each written event, computed once: a read asks them of every line twice,
 * for its entry hash and for the content root of the checkpoint that covers it. A written event is
 * never changed once made (it is the line as it reached the disk, or as it is about to), so the
 * bytes of one object are the bytes for as long as it lives, and they go with it. A string held
 * here is the canonical text, not yet encoded.
 */
const HELD = new WeakMap<WrittenEvent, string | Uint8Array>();

/** The canonical bytes of the written event: the content every proof is over. */
export function eventBytes(written: WrittenEvent): Uint8Array {
  const held = HELD.get(written);
  // Told apart by the string: bytes made in another realm are no `Uint8Array` of this one.
  if (held !== undefined && typeof held !== 'string') return held;
  const bytes = held === undefined ? canonicalBytes(written.value) : new TextEncoder().encode(held);
  HELD.set(written, bytes);
  return bytes;
}

/**
 * The entry hash: binds an event to its position (tail + seq) and its
 * predecessor. Recomputing it on read detects a corrupted line, a reordered
 * line, or a broken predecessor link, and points at exactly which entry. All
 * fields are length-framed under a domain tag so no field boundary is
 * ambiguous.
 *
 * It takes the WRITTEN event, not the read one: see {@link WrittenEvent}.
 */
export function entryHash(input: {
  event: WrittenEvent;
  tail: string;
  seq: number;
  prev: string | null;
}): string {
  const h = new FramedHash(ENTRY_DOMAIN);
  h.field(eventBytes(input.event));
  h.text(input.tail);
  h.text(String(input.seq));
  // A null predecessor (genesis) is framed as a distinct empty field, not as
  // the empty string, so "no predecessor" and "predecessor \"\"" never collide.
  h.field(input.prev === null ? new Uint8Array() : new TextEncoder().encode(input.prev));
  h.text(input.prev === null ? 'genesis' : 'linked');
  return h.hex();
}

/**
 * Folds a content root over a sequence of events, recomputing from their
 * canonical bytes. Each step frames the running accumulator and the next
 * event's bytes under a domain tag, so a two-event sequence can never fold to
 * the same root as a one-event sequence, and no event can be silently moved
 * across a boundary. An empty range has a fixed, distinct root.
 *
 * It folds the WRITTEN events, not the read ones: see {@link WrittenEvent}.
 */
export function contentRoot(events: readonly WrittenEvent[]): string {
  let acc = contentRootStart();
  for (const event of events) acc = contentRootStep(acc, event);
  return acc.toString('hex');
}

/**
 * The accumulator {@link contentRoot} starts from: the root of an empty range. With
 * {@link contentRootStep} it lets a reader fold a root ONE EVENT AT A TIME and share the prefix of
 * two candidate ranges (`checkpoint-ruling.ts`); the bytes are the same fold's.
 */
export function contentRootStart(): Buffer {
  return new FramedHash(ROOT_DOMAIN).text('empty').digest();
}

/** One step of {@link contentRoot}: the accumulator after `event`. */
export function contentRootStep(acc: Buffer, event: WrittenEvent): Buffer {
  return new FramedHash(ROOT_DOMAIN).field(acc).field(eventBytes(event)).digest();
}

/**
 * A framed digest (section 2) over text fields alone, in lower-case hex: what a name derived from
 * other names is, such as the record's (record-name.ts).
 */
export function framedTextDigest(domain: string, ...texts: readonly string[]): string {
  const h = new FramedHash(domain);
  for (const text of texts) h.text(text);
  return h.hex();
}

/**
 * A SHA-256 over a length-framed, domain-tagged byte stream. Each `field` is
 * written as a 4-byte big-endian length followed by its bytes, so the reader of
 * the digest input can never confuse where one field ends and the next begins.
 */
class FramedHash {
  private readonly h = createHash('sha256');

  constructor(domain: string) {
    this.field(new TextEncoder().encode(domain));
  }

  field(bytes: Uint8Array): this {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(bytes.length, 0);
    this.h.update(len);
    this.h.update(bytes);
    return this;
  }

  text(value: string): this {
    return this.field(new TextEncoder().encode(value));
  }

  digest(): Buffer {
    return this.h.digest();
  }

  hex(): string {
    return this.digest().toString('hex');
  }
}
