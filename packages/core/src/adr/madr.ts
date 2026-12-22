/**
 * Writing ONE decision of the record as a MADR document: the other direction of `read.ts`.
 *
 * A READING, NOT THE RECORD. The file names the decision it was derived from and says, in the
 * file itself, that it is a reading of the signed record and not the source of truth: whoever
 * opens it without the tool at hand learns that before the first section. Nothing in the file
 * proves anything; `mnema verify` and `mnema show <id>` do.
 *
 * THE FORM IS THE ONE `readAdr` READS, so the round trip is a property that can be tested:
 * YAML frontmatter (`status`, `date`, and the decision's id), a level-1 title, a blockquote that
 * says it is derived, `## Decision Outcome` holding the rationale, and `## Alternatives
 * Considered` holding what was turned down, verbatim. MADR's own `## Considered Options` lists
 * EVERY option, the chosen one included, and the reader refuses to call that list "turned down"
 * unless the outcome names the chosen option in a form it recognizes; the record's alternatives
 * are free text with the chosen one already left out, so the section carries the label the reader
 * takes verbatim. There is no `## Context and Problem Statement`: the record has one field for
 * the why, and inventing a second one would put words in the file that nobody wrote.
 *
 * WHAT WAS SAID ABOUT IT AFTERWARDS COMES LAST, under `## Notes`, a section no label of the reader
 * names. A note's body is a person's text and may hold headings and rules of its own, so it is
 * quoted line by line: a `#`, `##` or `---` in it stays inside the quote and opens nothing.
 *
 * IT SAYS WHEN A DECISION WILL NOT COME BACK AS THE SAME WORDS: a rationale or alternatives with a
 * line that is a `##` heading is cut where the reader cuts it, a title with `*` loses it, and a
 * text with leading or trailing space is trimmed. The file is still written, and the caller is
 * told which decisions did not survive the trip instead of finding out at the import. It does not
 * run the reader over the text to find out: that would put record text through the reader's
 * patterns, and the cases here (`madr.test.ts`) are what hold the two sides together.
 */

import type { DecisionProjection } from '../projections/decision.js';

/** A decision as a MADR document, and whether the document reads back as the decision. */
export interface MadrDocument {
  readonly text: string;
  /** False when the text holds something the reader would cut or trim, so the import would not give the same words. */
  readonly faithful: boolean;
  /** Why it would not, one sentence each; empty when it would. */
  readonly why: readonly string[];
}

/** A note about the decision, as the file shows it. Which notes those are is the caller's to say. */
export interface MadrNote {
  readonly topic: string;
  readonly at: string;
  readonly text: string;
}

/** Every break a Markdown renderer ends a line at, a lone carriage return included. */
const LINE_BREAK = /\r\n|\r|\n/;

/**
 * One note: its topic as a `###` heading on one line, its date, and its body as a blockquote.
 * No line of the body starts with `#` or `-` in the file, so none is read as a heading, a rule
 * or an item of another section.
 */
function noteOf(note: MadrNote): string {
  const quoted = note.text.split(LINE_BREAK).map((line) => (line === '' ? '>' : `> ${line}`));
  return [
    `### ${note.topic.split(LINE_BREAK).join(' ')}`,
    note.at.slice(0, 10),
    quoted.join('\n'),
  ].join('\n\n');
}

/** The line every file carries, so a re-export can tell its own files from a person's. */
export const DERIVED_KEY = 'mnema-decision';

/**
 * Whether a body holds a line the reader cuts at: a `##` heading starts a section of its own and a
 * `###` one ends the decision's text, so what follows it would not come back as the same words.
 * A scan of lines, with no pattern run over the text.
 */
function cutsTheReading(body: string): boolean {
  return body.split('\n').some((line) => line.startsWith('##'));
}

/**
 * `decision` as a MADR document. `labelOf` names another decision by its `ADR-<n>` label for the
 * supersession link, and falls back to the id it is given when the decision is not known here.
 * `notes` are written last, under `## Notes`, in the order given; with none there is no section.
 * The reader takes nothing from that section, so it has no part in {@link MadrDocument.faithful}.
 */
export function madrOf(
  decision: DecisionProjection,
  labelOf: (id: string) => string = (id) => id,
  notes: readonly MadrNote[] = [],
): MadrDocument {
  const status =
    decision.supersededBy !== undefined
      ? `superseded by ${labelOf(decision.supersededBy)}`
      : decision.state;
  const front = [
    `status: ${status}`,
    `date: ${decision.createdAt.slice(0, 10)}`,
    `${DERIVED_KEY}: ${decision.id}`,
    ...(decision.supersedes !== undefined ? [`supersedes: ${labelOf(decision.supersedes)}`] : []),
    ...(decision.supersededBy !== undefined
      ? [`superseded-by: ${labelOf(decision.supersededBy)}`]
      : []),
  ];
  const parts = [
    `---\n${front.join('\n')}\n---`,
    `# ${decision.title}`,
    `> Derived from the signed record: this file is a reading of decision ${decision.id} (${decision.adr}), not the source of truth. Change the decision in the record, never here; \`mnema show ${decision.id}\` and \`mnema verify\` say what the record holds.`,
    `## Decision Outcome\n\n${decision.rationale}`,
    ...(decision.alternatives !== undefined
      ? [`## Alternatives Considered\n\n${decision.alternatives}`]
      : []),
    ...(notes.length > 0 ? ['## Notes', ...notes.map(noteOf)] : []),
  ];
  const text = `${parts.join('\n\n')}\n`;
  const why = [
    ...(cutsTheReading(decision.rationale) || cutsTheReading(decision.alternatives ?? '')
      ? ['a line of the text starts with ## and the reader cuts there']
      : []),
    ...(decision.title.includes('*') ? ['the title holds a * the reader removes'] : []),
    ...(decision.rationale !== decision.rationale.trim() ||
    (decision.alternatives !== undefined && decision.alternatives !== decision.alternatives.trim())
      ? ['the text has a space or a break at its edge, which the reader trims']
      : []),
  ];
  const faithful = why.length === 0;
  return { text, faithful, why };
}
