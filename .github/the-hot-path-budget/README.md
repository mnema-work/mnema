# The hot path budget

Two things run on every session of every project that has the plugin: the commands that hand the
session the record as it opens, and the call that hands it the rules of a file before each edit.
They run whether or not anybody asked, so what they cost is paid on every edit and on every session,
and a record that grows makes them slower. This measures them every week, on records of 1,000 and of
3,000 decisions, and opens an issue when they are over the budget.

It is **not a gate**. It blocks no merge, it is not a required check, and it must never be added to
branch protection: an issue is the signal.

## What is measured

The commands are read from [`plugin/hooks/hooks.json`](../../plugin/hooks/hooks.json), so a hook that
changes is a hook that is measured, and a hooks file that loses one makes the measurer refuse:

| Name in the table | Command read from the hooks file |
|---|---|
| before an edit | the gate of the PreToolUse group for `Write\|Edit\|NotebookEdit` that runs for Qwen Code (`--host qwen`) |
| session start, the document | `session-start.mjs`, which runs `mnema brief` |
| session start, the notes | `session-recall.mjs`, which runs `mnema recall` |

Claude Code reaches the same function as the edit gate through a call into the server it already
runs, which is not a process the hook starts. The command measured is the one a host whose hooks
are processes pays at every edit: the same read of the same record, plus the start of a process.

Each command is started as a process (`sh -c`, as the host runs it) with an empty environment but a
home of its own, a PATH and what the hook needs. Each size and command is measured **warm**
(the cache the command line keeps in the tree is there) and **cold** (that file is deleted before
the run, which is a clone's first read), five runs each, and the median is what counts.

Two builds are measured in every run: the one in the checkout, and the **first build**, the commit
named in `firstCommit` of [`budget.json`](budget.json). It is the commit on `main` that brought this
budget (the branch commit of the first measurement is in no branch, so a clone does not have it).
Each build runs its own hooks file and plugin, on a record its own writer wrote with the shape below,
and the starts of the two alternate, so whatever loads the machine loads both.

## The records

[`generate.mjs`](generate.mjs) writes them with the product's own writer, in a directory under the
machine's temporary folder with a home of its own, and refuses any other place. The shape is a
function of the index of the decision, so two runs write the same record up to the ids and the
clock:

- every decision is recorded and accepted;
- one in five governs a directory, which is the proportion of the record the fix for the
  replaced-rule lookup was measured on (600 rules over 3,003 decisions), and there is one directory
  per fifty decisions, so a path meets ten rules at every size: what grows is the record;
- one in ten replaces the decision recorded just before it, so describing a rule has a replaced
  decision to name;
- one in twenty is followed by a memory, and one in twenty-five by an observation about it, half of
  each in the public tree and half in the private one, so the notes the session is handed as it
  opens are read, ranked and printed from both trees and not found absent.

The record of 1,000 decisions is the first part of the one of 3,000. Writing them is the slow part
of a run, and each build writes its own: the record of 3,000 is 7,169 writes (3,000 decisions, 3,000 acceptances, 600 links, 299
replacements, 150 memories and 120 observations). Before the notes it was 6,899 writes, which took
167 s on the runner the first measurement was taken on, and the whole job 4 minutes; each of the
270 notes is one more write of the same kind. On the runners seen since, one build's writes took 140
to 435 s, so the two builds of a run take up to about 15 minutes and the job is expected at 10 to 20
of the 40 it is allowed.

## The budget

[`budget.json`](budget.json) holds the numbers, and [`verdict.mjs`](verdict.mjs) reads them. Two
sentences, and nothing else judges:

1. For every command and for cold and warm alike, the median on 3,000 decisions is at most **3.0**
   times the median on 1,000. The records differ threefold, so 3.0 is the most that linear growth
   allows. A command that reads the whole table once per rule, which is what the read before an edit
   did until the lookup of replaced rules went through an index, is far above it.
2. For every cell, the median is at most **1.5** times the median the first build took for the same
   cell in the same run.

A cell the first build was not measured at is a failure, not a pass. A reading that lacks a command,
a size, the cold or the warm runs, or the samples of either build is refused (exit 2) and not judged,
and `scan` refuses a `--first` directory that is not at `firstCommit`.

The first sentence reads the build in the checkout alone. `first` in the file holds the milliseconds
of the runner the first measurement was taken on, 13 November 2026: it is history, printed beside
each cell for a reader, and judges nothing. It stopped judging because one runner is up to 1.6 times
slower than another with every cell moving together, so a slow runner read as a slow product.

## What was made slower on purpose

**Every read checks the signed checkpoints of each tail** (#1342), so that only what a signature
proves governs. Measured as the parent of that change against the change, on one record of 1,000
decisions, their starts alternated on one machine under other load, so only the
ratios of the pairs mean anything (median over 12 pairs, then over 14 more). Cold runs:

| Command, 1,000 decisions | Wall time, 12 pairs | Wall time, 14 pairs | Processor time, 14 pairs | Step in the weekly readings |
|---|---:|---:|---:|---:|
| session start, the document | 1.28 | 1.20 | 1.15 | 1.32 |
| before an edit | 1.06 | 1.09 | 1.21 | 1.23 |
| session start, the notes | 1.09 | 1.07 | 1.19 | 1.18 |

The last column is what moved in twelve weekly readings: each cell divided by the warm notes of the
same run (nearly a bare process start), the median of the five runs up to 18 November against the
median of the seven from 23 November. By wall time the check is most of that step for the document only (1.28 and
1.20 of 1.32); for the edit (1.06 and 1.09 of 1.23) and the notes (1.09 and 1.07 of 1.18) it is half
of the step or less, and only their processor time comes near it. What is left over was not
attributed, and it is larger at 3,000 decisions (the warm document moved 1.50 there, against the 1.28
that #1342 measured for it). In a processor profile of the cold document, six runs of each side, the
time added is in the replay of the chain (`chainReplay`, about 110 ms more a run), most of it
`foldCheckpoints`, whose work is `ruleOnCheckpoint`: the content root and the link of every checkpoint
line, and a signature of the last line of each tail. It is the price of an integrity check, kept.

## What runs, and what it does

[`../workflows/hot-path-budget.yml`](../workflows/hot-path-budget.yml) runs on Mondays and by hand.
A pull request that changes the instrument (this folder's scripts or the workflow, not its pages)
runs it once and opens no issue. Over the budget, one issue is opened under the title *The hot path
is over its budget*, or the open one gets a comment with the table. The table is in the summary of
every run.

## Reading a result

The table has, for each size, command and cache state, the median and the range of the five runs of
this build, the same of the first build, how many times the first one this build took, and the
history. A runner slower as a whole shows in both builds and in the history column, not in the
verdict. Shared runners are noisy: read the ranges before reading the verdict, and run it again
before believing a single over.

`firstCommit` is not moved to make a run pass, and neither is `factor`: when the hot path is made
slower on purpose the change says so and why, on this page.

## Running it by hand

Only in a sandbox, and never with the real home. Check out the first build beside the repository and
build both (`pnpm install --frozen-lockfile && pnpm build` in each), then:

```
env -i HOME="$(mktemp -d)" PATH="$PATH" GIT_CONFIG_NOSYSTEM=1 \
  node .github/the-hot-path-budget/measure.mjs scan --first ../the-first-build --runs 3 --out reading.json
```

`--sizes 250,500` measures smaller records for a look; the numbers of `budget.json` are for the
sizes it names.
