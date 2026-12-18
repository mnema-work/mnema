/**
 * `mnema task move <action> <id>`: move a task through the workflow.
 *
 * This is the create command's sibling: the same adapter shape (resolve which
 * tree the write belongs to, open its writer, call ONE core operation through
 * the gate, report what it returned) applied to a state change instead of a
 * birth. It holds no workflow logic: it does not know the states, the legal
 * moves, or which action needs which proof. It forwards the action as a string
 * and the proof as fields; the gate inside {@link transitionTask} decides, and
 * an unknown action, an illegal move, or missing proof comes back as the gate's
 * own typed refusal for the CLI to print.
 *
 * The transition follows the ENTITY, not a fixed tree. A task lives in exactly
 * one tree (the one it was born in), and its move must land THERE: writing it
 * to a different tree would split the task's history across the public/private
 * boundary and leave whoever reads only one tree (the team, on the public tree)
 * with an incoherent view. So the command first LOCATES the task's home tree
 * ({@link locateEntityScopeKept}) and opens THAT tree's writer, rather than assuming
 * the public one. If no visible tree holds the task, it refuses: you cannot
 * move what you cannot see.
 *
 * The task is named by its id (the value `task` create returned), not its alias:
 * an alias is a non-reversible display hash, so there is no alias→id lookup to
 * do here; resolving one would be domain logic this surface must not hold.
 *
 * A move carries the executing agent (`which`) when the caller declares one, so a
 * move an agent made is attributable to it. Unlike a birth, `which` has NO say in
 * where the event lands: the move follows the entity to the tree it was born in,
 * so there is no scope default for an agent to shift. The gate still refuses a
 * `which` that IS the identity authorizing the move.
 */

import { catalogUpcasters, type TransitionFields } from '@mnema/chain';
import { chainRootForScope, type DiscoveryEnv, deriveAlias, gate } from '@mnema/core';
import { openTreeForWriting, transitionTask } from '@mnema/core/write';
import { forwardReplacement, type Replacement } from '../recorded-content.js';
import { locateEntityScopeKept, withCache } from '../tree-sources.js';
import { type AgentWrites, treesToWrite, whichOfTheWrite } from './write-as-the-agent.js';

/** What the transition command needs: injected so it is testable. */
export interface TaskTransitionContext extends Pick<AgentWrites, 'agentKey' | 'say'> {
  /** The working directory to resolve the project from. */
  readonly cwd: string;
  /** The discovery environment (`$HOME`, `$MNEMA_HOME`). */
  readonly env: DiscoveryEnv;
}

/** The proof a caller may carry for a move: the surface's view of the fields. */
export interface TaskTransitionProof {
  /** Why a task was canceled, blocked, or reopened. */
  readonly reason?: string;
  /** What was done when completing or approving. */
  readonly note?: string;
  /** What must change when review is not approved. */
  readonly feedback?: string;
}

/** A task moved to a new state. */
export interface TaskTransitioned extends Replacement {
  readonly ok: true;
  /** The task's id (the one that was moved). */
  readonly id: string;
  /** The short human-facing alias (`t-xxxx`), derived from the id. */
  readonly alias: string;
  /** The state the task is now in, resolved by the gate. */
  readonly to: string;
}

/** The move was refused. */
export type TaskTransitionRefused =
  /** There is no project here: a task lives in a project. */
  | { readonly ok: false; readonly reason: 'NO_PROJECT' }
  /** No visible tree holds this task: it cannot be moved from here. */
  | { readonly ok: false; readonly reason: 'UNKNOWN_TASK' }
  /** The core operation refused (an unknown/illegal move, missing proof, …). */
  | {
      readonly ok: false;
      readonly reason: 'REFUSED';
      readonly code: string;
      readonly message: string;
    };

/**
 * Moves a task in the tree it was born in. The transition follows the entity: it
 * locates which tree holds the task ({@link locateEntityScopeKept}) and opens THAT
 * tree's writer, so the move never lands in a different tree than the birth and
 * never splits the history. With no `.mnema/` found from the cwd and no global
 * home for the task, this refuses `NO_PROJECT` (a human moves project work);
 * with a project present but the task in no visible tree, it refuses
 * `UNKNOWN_TASK`: you cannot move what you cannot see. The action and proof are
 * forwarded to the core untouched; whether the move is legal is the gate's call,
 * and its refusal is surfaced as `REFUSED` with the gate's own code and message.
 */
export function runTaskTransition(
  ctx: TaskTransitionContext,
  input: { id: string; action: string; proof?: TaskTransitionProof; which?: string; run?: string },
): TaskTransitioned | TaskTransitionRefused {
  const upcasters = catalogUpcasters();
  const writing = treesToWrite(ctx);
  const { trees } = writing;

  // Find the tree the task lives in; the move must follow it there. When no tree
  // holds the task, distinguish "you are not in a project" (a human moves
  // project work) from "this project simply does not have that task".
  const scope = locateEntityScopeKept(trees, input.id, upcasters);
  if (scope === undefined) {
    return trees.projectPublic === undefined
      ? { ok: false, reason: 'NO_PROJECT' }
      : { ok: false, reason: 'UNKNOWN_TASK' };
  }

  const which = whichOfTheWrite(writing, scope, input.which);

  const writer = openTreeForWriting(trees, scope);
  const fields = proofToFields(input.proof);
  const moved = writer.exclusively(() => {
    const written = transitionTask(
      {
        writer,
        layout: { root: chainRootForScope(trees, scope) as string },
        upcasters,
      },
      {
        id: input.id,
        action: input.action,
        ...(fields !== undefined ? { fields } : {}),
        ...(which !== undefined ? { which } : {}),
        ...(input.run !== undefined ? { run: input.run } : {}),
      },
    );
    // Checkpoint so the transition is signature-covered at once: the same posture
    // create leaves the tree in.
    if (written.ok) writer.checkpoint();
    return written;
  });
  if (!moved.ok) {
    return { ok: false, reason: 'REFUSED', code: moved.code, message: moved.message };
  }

  return {
    ok: true,
    id: input.id,
    alias: deriveAlias('task', input.id),
    to: moved.to,
    ...forwardReplacement(moved),
  };
}

/** The moves `--through` writes to close a task, by the state it starts in: the table's own rows. */
const THE_WAY_TO_DONE: Readonly<Record<string, readonly string[]>> = {
  DRAFT: ['submit', 'start', 'complete'],
  READY: ['start', 'complete'],
  IN_PROGRESS: ['complete'],
};

/** One move `--through` wrote, and the state it left the task in. */
export interface ThroughMove {
  readonly action: string;
  readonly to: string;
}

/** A task closed through the moves the table already has. */
export interface TaskCompletedThrough extends Replacement {
  readonly ok: true;
  readonly id: string;
  readonly alias: string;
  /** The moves written, in order: the last one is `complete`. */
  readonly moves: readonly ThroughMove[];
}

/** A `--through` that stopped: refused before any write, or at a step, with the moves already written. */
export type TaskThroughRefused =
  | { readonly ok: false; readonly reason: 'NO_PROJECT' }
  | { readonly ok: false; readonly reason: 'UNKNOWN_TASK' }
  | {
      readonly ok: false;
      readonly reason: 'REFUSED';
      readonly code: string;
      readonly message: string;
      /** The moves written before the refusal, in order; empty when nothing was written. */
      readonly written: readonly ThroughMove[];
    };

/**
 * `mnema task move complete <id> --through`: closes a task from `DRAFT` or `READY` by writing the
 * moves the table already has to reach `IN_PROGRESS` (`submit`, `start`), then `complete`. From
 * `IN_PROGRESS` it is a plain `complete`.
 *
 * NO NEW ROW. A `complete` from `DRAFT` would change the format every reader applies (the table,
 * `FORMAT.md`, `event-schema.json`), and an older mnema would judge the move not in the table. Three
 * legal entries keep every state the task passed through, by the same writer and the same `which`.
 * The note goes on `complete` alone, the one move that requires it.
 *
 * NOTHING HALF WRITTEN THAT CAN BE TOLD FIRST. What the table already says is checked before the
 * first write: the state is one `--through` starts from, and the note `complete` requires is
 * there and says something (the gate is asked about the last move before any move is written).
 * The moves are written under the one lock a single move takes, so no one else's move lands
 * between them, and the tree is checkpointed once at the end. A step the gate refuses anyway is
 * reported with the moves that were written before it.
 */
export function runTaskCompleteThrough(
  ctx: TaskTransitionContext,
  input: { id: string; proof?: TaskTransitionProof; which?: string; run?: string },
): TaskCompletedThrough | TaskThroughRefused {
  const upcasters = catalogUpcasters();
  const writing = treesToWrite(ctx);
  const { trees } = writing;

  const scope = locateEntityScopeKept(trees, input.id, upcasters);
  if (scope === undefined) {
    return trees.projectPublic === undefined
      ? { ok: false, reason: 'NO_PROJECT' }
      : { ok: false, reason: 'UNKNOWN_TASK' };
  }
  const root = chainRootForScope(trees, scope) as string;

  const from = withCache(root, upcasters, (cache) => cache.getTask(input.id)?.state);
  if (from === undefined) return { ok: false, reason: 'UNKNOWN_TASK' };
  const moves = THE_WAY_TO_DONE[from];
  if (moves === undefined) {
    return {
      ok: false,
      reason: 'REFUSED',
      code: 'ILLEGAL_TRANSITION',
      message:
        `--through closes a task from DRAFT, READY or IN_PROGRESS, and this one is in ${from}: ` +
        `\`mnema task next ${input.id}\` shows the moves it has`,
      written: [],
    };
  }

  // The last move is the one that asks for proof: the gate is asked about it now, before any
  // write, so a missing or empty note refuses with nothing written. Who authorizes is the
  // writer's own and is judged at each real move; here it only has to be someone.
  const fields = proofToFields(input.proof);
  const ahead = gate({
    from: 'IN_PROGRESS',
    action: 'complete',
    ...(fields !== undefined ? { fields } : {}),
    who: 'the check before the first write',
  });
  if (!ahead.ok) {
    return { ok: false, reason: 'REFUSED', code: ahead.code, message: ahead.message, written: [] };
  }

  const which = whichOfTheWrite(writing, scope, input.which);
  const writer = openTreeForWriting(trees, scope);
  const done = writer.exclusively(() => {
    const written: ThroughMove[] = [];
    for (const action of moves) {
      const last = action === 'complete';
      const moved = transitionTask(
        { writer, layout: { root }, upcasters },
        {
          id: input.id,
          action,
          ...(last && fields !== undefined ? { fields } : {}),
          ...(which !== undefined ? { which } : {}),
          ...(input.run !== undefined ? { run: input.run } : {}),
        },
      );
      if (!moved.ok) {
        if (written.length > 0) writer.checkpoint();
        return { ok: false as const, code: moved.code, message: moved.message, written };
      }
      written.push({ action, to: moved.to });
      if (last) {
        writer.checkpoint();
        return { ok: true as const, written, replaced: forwardReplacement(moved) };
      }
    }
    return { ok: true as const, written, replaced: {} };
  });
  if (!done.ok) {
    return {
      ok: false,
      reason: 'REFUSED',
      code: done.code,
      message: done.message,
      written: done.written,
    };
  }
  return {
    ok: true,
    id: input.id,
    alias: deriveAlias('task', input.id),
    moves: done.written,
    ...done.replaced,
  };
}

/**
 * Builds the chain's proof fields from the flags a caller supplied, dropping any
 * that were absent. Returns undefined when none were given, so a move that needs
 * no proof carries no `fields` at all: the gate then requires nothing. Only the
 * three textual proof fields the gate can ever require are surfaced; pr_url and
 * links are never proof and are not part of a transition here.
 */
function proofToFields(proof: TaskTransitionProof | undefined): TransitionFields | undefined {
  if (proof === undefined) return undefined;
  const fields: { reason?: string; note?: string; feedback?: string } = {};
  if (proof.reason !== undefined) fields.reason = proof.reason;
  if (proof.note !== undefined) fields.note = proof.note;
  if (proof.feedback !== undefined) fields.feedback = proof.feedback;
  return Object.keys(fields).length > 0 ? fields : undefined;
}
