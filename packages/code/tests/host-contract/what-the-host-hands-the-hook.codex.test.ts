/**
 * WHAT CODEX HANDS A HOOK ON STDIN before a patch is applied, read where the plugin's handler
 * passes it on: the shim of the sandbox keeps, byte for byte, what reaches `mnema before-a-write`.
 * The method and its limits are those of `what-the-host-hands-the-hook.copilot.test.ts`.
 *
 * What the product reads of it: `tool_name`, and `tool_input.command`, which is the patch.
 */

import { describe, expect, it } from 'vitest';
import { thePayloadsKept } from './support/a-sandbox.js';
import { aCodexForEachCase, aPatchAdding } from './support/the-codex.js';
import { ruleAt } from './support/the-record-to-stand-on.js';
import { theOnlyPayloadOf, theShapeOf } from './support/the-shape-of-a-payload.js';

describe('what Codex hands the hook it runs before a patch', () => {
  const start = aCodexForEachCase();

  it('hands the event, the tool and the patch under `command`, and the fields it keeps beside them', async () => {
    const session = await start({
      // A rule at an address elsewhere, so the gate starts `mnema` at all: where no rule of any tree
      // has an address, the handler answers silence without it (`an-address-can-be-met.mjs`), and
      // nothing reaches the shim. The patch is outside the address, so the rule does not meet it.
      project: (it) => {
        it.keepThePayloads();
        ruleAt(it, 'Billing is governed', 'src/billing', 'governs');
      },
      patch: aPatchAdding('src/free/a.ts'),
    });
    const { payload } = theOnlyPayloadOf(thePayloadsKept(session.project), 'before-a-write');

    expect(payload['hook_event_name']).toBe('PreToolUse');
    expect(payload['tool_name']).toBe('apply_patch');
    expect(theShapeOf(payload)).toEqual({
      fields: [
        'cwd',
        'hook_event_name',
        'model',
        'permission_mode',
        'session_id',
        'tool_input',
        'tool_name',
        'tool_target_is_remote',
        'tool_use_id',
        'transcript_path',
        'turn_id',
      ],
      input: ['command'],
    });
    expect((payload['tool_input'] as { command: string }).command).toContain(
      '*** Add File: src/free/a.ts',
    );
  }, 180_000);
});
