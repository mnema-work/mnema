/**
 * Turning a stack's hook on, and off: the one act a stack cannot do for itself.
 *
 * A hook is declared by the stack, never written at installation, and never on until a PERSON, at
 * a terminal, has read it and said so for that hook alone. This module is what that act does once
 * the wiring has found the person; the wiring owns the terminal.
 *
 * WHAT "ON" IS. The person's approval, kept with the script it was an approval of: the stack's
 * script is read again from a source whose digest is the digest the receipt keeps (so the bytes
 * are the ones installed), shown whole, and (once the person has typed the hook's name) written
 * non-executable beside an approvals file in the person's own tree (the private tree for a project
 * stack, the global tree for a global one; never the public tree, which is committed and shared,
 * since an approval is one person's). MNEMA REGISTERS NOTHING WITH ANY HOST AND RUNS NOTHING: the
 * approval says "this exact script, for this exact stack, was read and accepted here", and wiring
 * it into a host's configuration remains the person's own act. `stack check` holds the stored
 * script and the approval to the receipt, so a script or a stack that changed since is `stale` or
 * `altered`, never on.
 *
 * A HOOK NAME IS DATA, NEVER A PATH. To turn one on it is matched, byte for byte, against the hooks
 * the source's `stack.json` declares, and the file, event, description and hash come from that
 * source, whose digest is the receipt's; a receipt that says otherwise is refused. To turn one off
 * only what was approved is read: the file is the approvals file's, which its reader holds to
 * `hooks/` and to a relative path with nothing that climbs, so an approval is taken back whether
 * the receipt is there, refused or gone.
 */

import { lstatSync, mkdirSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkName, validateStackFiles } from '@mnema/stacks';
import { oneLine } from '../one-line.js';
import {
  type Approvals,
  approvalsOf,
  type Entry,
  factOf,
  findEntry,
  readApprovals,
  scriptPath,
} from './stack-inspect.js';
import {
  type ReceiptHook,
  refuse,
  type StackContext,
  type StackRefused,
  type StackScope,
  type StackTarget,
  sha256,
  whereOf,
  whyNotAdopted,
  writeNew,
} from './stack-install.js';
import type { SourceRead } from './stack-source.js';

/** What a person is shown before they say yes. */
export interface HookOffer {
  readonly ok: true;
  readonly hook: ReceiptHook;
  readonly script: Uint8Array;
  /** The hook's own words, from the source's manifest. */
  readonly description: string;
}

/**
 * Works out what turning `hookName` on would approve, writing nothing: the record must stand on the
 * receipt's digest, the source must be the very stack of that digest, its manifest must declare the hook, and the receipt must
 * say of it what the source says.
 */
export function offerHook(
  entry: Entry,
  hookName: string,
  read: SourceRead,
): HookOffer | StackRefused {
  const receipt = entry.receipt;
  if (receipt === undefined) {
    return refuse(
      'STACK_RECEIPT_REFUSED',
      `the receipt of ${oneLine(entry.name)} is refused (${oneLine(entry.refused ?? '')}). No hook was turned on.`,
    );
  }
  if (approvalsOf(entry.where, entry.target) === undefined) {
    return refuse(
      'STACK_HOOK_NEEDS_A_TREE',
      'a stack written with --to governs nothing and has no tree to keep an approval in. No hook was turned on.',
    );
  }
  const why = whyNotAdopted(factOf(entry, receipt), entry.name, entry.target, receipt.digest);
  if (why !== undefined) return refuse('STACK_RECEIPT_REFUSED', `${why} No hook was turned on.`);
  const report = validateStackFiles(read.files, read.problems);
  if (!report.ok || report.manifest === undefined || report.digest === undefined) {
    return refuse(
      'STACK_INVALID',
      'the source does not keep to the contract. No hook was turned on.',
      report.problems.map((p) => p.message),
    );
  }
  if (report.digest !== receipt.digest) {
    return refuse(
      'STACK_HOOK_SOURCE_DIFFERS',
      `the source is ${report.digest} and ${oneLine(entry.name)} was installed as ${receipt.digest}: ` +
        'a hook is approved only as the very bytes that were installed. No hook was turned on.',
    );
  }
  const declared = report.manifest.hooks ?? [];
  const declaredBy = declared.find((h) => h.name === hookName);
  if (declaredBy === undefined) {
    return refuse(
      'STACK_HOOK_UNKNOWN',
      `${oneLine(entry.name)} declares no hook called ${JSON.stringify(oneLine(hookName))}` +
        (declared.length === 0
          ? ', or none at all.'
          : `; it declares ${declared.map((h) => oneLine(h.name)).join(', ')}.`) +
        ' No hook was turned on.',
    );
  }
  // A valid stack holds every file a hook declares.
  const script = read.files.find((f) => f.path === declaredBy.file)?.bytes as Uint8Array;
  const hook: ReceiptHook = {
    name: declaredBy.name,
    event: declaredBy.event,
    file: declaredBy.file,
    sha256: sha256(script),
  };
  const kept = receipt.hooks?.find((h) => h.name === hook.name);
  if (
    kept === undefined ||
    kept.event !== hook.event ||
    kept.file !== hook.file ||
    kept.sha256 !== hook.sha256
  ) {
    return refuse(
      'STACK_RECEIPT_REFUSED',
      `the receipt of ${oneLine(entry.name)} does not say of the hook ${oneLine(hook.name)} what the ` +
        'stack says. No hook was turned on.',
    );
  }
  return { ok: true, hook, script, description: declaredBy.description };
}

/** The lines shown before the question: the hook, then its script whole. */
export function offerLines(entry: Entry, offer: HookOffer): string[] {
  const text = Buffer.from(offer.script).toString('utf8');
  return [
    `Hook ${oneLine(offer.hook.name)} of ${oneLine(entry.name)}, on ${oneLine(offer.hook.event)}: ${oneLine(offer.description)}`,
    `script ${oneLine(offer.hook.file)}  sha256 ${offer.hook.sha256}`,
    '----- the script, whole -----',
    ...text.split('\n'),
    '----- end of the script -----',
  ];
}

/** Writes the approval and the script it is of. Call it only after the person has said yes. */
export function turnHookOn(
  entry: Entry,
  offer: HookOffer,
): { ok: true; script: string } | StackRefused {
  const dir = approvalsOf(entry.where, entry.target);
  const receipt = entry.receipt;
  if (dir === undefined || receipt === undefined) {
    return refuse('STACK_HOOK_NEEDS_A_TREE', 'there is no tree to keep the approval in.');
  }
  mkdirSync(dir, { recursive: true });
  const stat = lstatSync(dir);
  if (stat.isSymbolicLink() || !stat.isDirectory()) {
    return refuse(
      'STACK_HOOK_NEEDS_A_TREE',
      'the approvals folder is not a folder. No hook was turned on.',
    );
  }
  const at = scriptPath(dir, entry.name, offer.hook.file);
  const stored = lstatSync(at, { throwIfNoEntry: false });
  if (stored !== undefined) {
    if (!stored.isFile()) {
      return refuse(
        'STACK_HOOK_NEEDS_A_TREE',
        'something that is not a file is where the script goes. No hook was turned on.',
      );
    }
    unlinkSync(at);
  }
  writeNew(dir, `${entry.name}/${offer.hook.file.slice('hooks/'.length)}`, offer.script, []);
  const before = readApprovals(dir, entry.name);
  const kept =
    before !== undefined && before !== 'refused' && before.digest === receipt.digest
      ? before.hooks
      : {};
  const approvals: Approvals = {
    digest: receipt.digest,
    hooks: { ...kept, [offer.hook.name]: { file: offer.hook.file, sha256: offer.hook.sha256 } },
  };
  const temp = join(dir, `${entry.name}.json.part`);
  writeFileSync(temp, `${JSON.stringify(approvals, null, 2)}\n`);
  renameSync(temp, join(dir, `${entry.name}.json`));
  return { ok: true, script: at };
}

/** The approvals folders of the targets named (the three trees when none is) that hold `stack`. */
function approvalsFor(ctx: StackContext, stack: string, target: StackTarget | undefined): string[] {
  if (checkName(stack) !== undefined) return [];
  const scopes: readonly StackScope[] = ['public', 'private', 'global'];
  const targets: readonly StackTarget[] =
    target === undefined ? scopes.map((scope) => ({ scope })) : [target];
  const dirs = targets.flatMap((t) => {
    const where = whereOf(ctx, t);
    const dir = 'ok' in where ? undefined : approvalsOf(where, t);
    return dir === undefined || readApprovals(dir, stack) === undefined ? [] : [dir];
  });
  return [...new Set(dirs)];
}

/**
 * Takes the approval of one hook back, and the script kept with it, by what was approved alone.
 * Where nothing was approved under that name, the installed stack says whether there is such a hook.
 */
export function turnHookOff(
  ctx: StackContext,
  stack: string,
  hookName: string,
  target: StackTarget | undefined,
): { ok: true; was: 'on' | 'off' | 'unread' } | StackRefused {
  const holding = approvalsFor(ctx, stack, target).filter((dir) => {
    const approvals = readApprovals(dir, stack);
    return approvals === 'refused' || Object.hasOwn(approvals?.hooks ?? {}, hookName);
  });
  if (holding.length > 1) {
    return refuse(
      'STACK_AMBIGUOUS',
      `${JSON.stringify(oneLine(stack))} holds approvals in the project and in your home; name one with --scope.`,
    );
  }
  const dir = holding[0];
  if (dir === undefined) {
    const found = findEntry(ctx, stack, target);
    if ('ok' in found) return found;
    // A folder written with --to keeps no approvals, so there is nothing to take back.
    return approvalsOf(found.where, found.target) !== undefined &&
      (found.receipt?.hooks ?? []).some((h) => h.name === hookName)
      ? { ok: true, was: 'off' }
      : refuse(
          'STACK_HOOK_UNKNOWN',
          `${oneLine(stack)} declares no hook called ${JSON.stringify(oneLine(hookName))}. Nothing was changed.`,
        );
  }
  const file = join(dir, `${stack}.json`);
  const approvals = readApprovals(dir, stack) as Approvals | 'refused';
  if (approvals === 'refused') {
    // Nothing in it can be read, so every approval goes, and the scripts kept for them.
    unlinkSync(file);
    rmSync(join(dir, stack), { recursive: true, force: true });
    return { ok: true, was: 'unread' };
  }
  const { [hookName]: was, ...rest } = approvals.hooks;
  const at = scriptPath(dir, stack, (was as { file: string }).file);
  if (lstatSync(at, { throwIfNoEntry: false })?.isFile() === true) unlinkSync(at);
  if (Object.keys(rest).length === 0) unlinkSync(file);
  else {
    const temp = join(dir, `${stack}.json.part`);
    writeFileSync(temp, `${JSON.stringify({ digest: approvals.digest, hooks: rest }, null, 2)}\n`);
    renameSync(temp, file);
  }
  return { ok: true, was: 'on' };
}
