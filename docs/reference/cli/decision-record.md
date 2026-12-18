# mnema decision record

<!-- This page is generated from the help of the command, written where the command is defined under packages/code/src/wiring/: edit it there, then run `pnpm vitest run packages/code/src/cli.golden.test.ts -u` (which rewrites packages/code/src/cli.help.golden.txt) and `pnpm vitest run packages/code/tests/the-reference-pages-are-generated.test.ts -u`. -->

record a decision in the current project

In the help under **Record** · a command of [`mnema decision`](decision.md).

## Arguments

| Argument | What it does |
| --- | --- |
| `title` | the decision title |
| `rationale` | why the decision was made (or give it with --stdin or --body-file) |

## Options

| Option | What it does |
| --- | --- |
| `--alternatives <text>` | what was considered and turned down, and why not (optional). A decision is immutable, so this is recorded at birth: an option rejected later is a new decision, or supersedes this one. |
| `--governs <path>` | a path of this project the decision governs, recorded as a `governs` link in the same act (repeatable). It is held to the rules of a `governs` link: one refused refuses the whole act and nothing is written. |
| `--scope <scope>` | where the decision is born: public (team-visible), private (this machine, this project), or global (personal, cross-project). Omitted, a decision lands in the public tree (a declaration about the project). |
| `--which <agent>` | the agent that executed this, when an agent (a script, a CI step) is driving mnema: omit it when you are acting directly. Declared (by this flag, or by MNEMA_AGENT_KEY), never assumed; where that agent’s key signs, the fact names the agent as the record does. It names the executor. See --scope for where the fact lands. A value that names no agent (an unset variable) is refused, never credited to you. |
| `--json` | print the decision as one JSON object (id, adr, scope, alreadyRecorded), the rest on stderr |
| `--stdin` | read the rationale from standard input instead of the line |
| `--body-file <path>` | read the rationale from this file instead of the line |

<!-- Written by hand: the generator keeps what is between this line and the next marker. -->
<!-- End of the part written by hand. -->

## The whole help

```text
Usage: mnema decision record [options] <title> [rationale]

record a decision in the current project

Arguments:
  title                  the decision title
  rationale              why the decision was made (or give it with --stdin or
                         --body-file)

Options:
  --alternatives <text>  what was considered and turned down, and why not
                         (optional). A decision is immutable, so this is
                         recorded at birth: an option rejected later is a new
                         decision, or supersedes this one.
  --governs <path>       a path of this project the decision governs, recorded
                         as a `governs` link in the same act (repeatable). It is
                         held to the rules of a `governs` link: one refused
                         refuses the whole act and nothing is written.
  --scope <scope>        where the decision is born: public (team-visible),
                         private (this machine, this project), or global
                         (personal, cross-project). Omitted, a decision lands in
                         the public tree (a declaration about the project).
  --which <agent>        the agent that executed this, when an agent (a script,
                         a CI step) is driving mnema: omit it when you are
                         acting directly. Declared (by this flag, or by
                         MNEMA_AGENT_KEY), never assumed; where that agent’s key
                         signs, the fact names the agent as the record does. It
                         names the executor. See --scope for where the fact
                         lands. A value that names no agent (an unset variable)
                         is refused, never credited to you.
  --json                 print the decision as one JSON object (id, adr, scope,
                         alreadyRecorded), the rest on stderr
  --stdin                read the rationale from standard input instead of the
                         line
  --body-file <path>     read the rationale from this file instead of the line
  -h, --help             display help for command

What recording means here:
  Permanent: mnema is append-only and nothing deletes a fact. A public record
  is committed and reaches every machine that clones the repository.
  Do not record credentials: a recognized format is replaced with a placeholder
  and reported back, but what mnema does not recognize is written verbatim.
  Nor personal data: an email address is replaced with <email>; the mnid already says who wrote.
  Each text field holds at most 65536 bytes; a longer one is refused.
```
