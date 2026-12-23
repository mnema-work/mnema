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
named in `firstCommit` of [`budget.json`](budget.json). Since 22 December 2026 that is `bc7aa0c0`;
before, it was `11a239e5`, the commit on `main` that brought this budget
([why it was moved](#the-first-build-was-moved-once)).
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

Two integrity checks that every read makes carry most of what the hot path gained over the first
build. Both are kept. In this section the first build is the one the budget began with, `11a239e5`.
All figures here are for a record of 1,000 decisions written by it, cold, each pair of builds started
in turns on one machine under other load, so only the ratios of the pairs mean
anything (the median over the pairs):

| Command | #1234 against its parent | #1342 against its parent | Parent of #1342 against the first build | `04e76480` against the first build |
|---|---:|---:|---:|---:|
| session start, the document | 1.21 | 1.28, 1.20 | 1.23 | 1.58 |
| before an edit | 1.09 | 1.06, 1.09 | 1.15 | 1.35 |
| session start, the notes | 1.13 | 1.09, 1.07 | 1.17 | 1.41 |

These are wall times; #1342 was measured twice, over 12 pairs and then 14, and the others once, over
12 pairs or 14.

**Every line a read serves has its hash recomputed** (#1234, between the first build and the parent
of #1342), so that an altered line is left out and named instead of served. In one processor profile
a side of the cold document, the parent of #1342 took about 70 ms more than the first build and about
50 ms of that was in this check (`entryHashHolds`). Part of it was not the price of the check. The
reader serializes each line to see that it is canonical (`parseCanonicalLine`) and serialized the
event of that line again to hash it (`eventBytes`). Handing the first result to the hash took, in a
prototype, the cold document to 0.96, the edit to 0.98 and the notes to 0.96 of `04e76480`, over 12
pairs, with the same text served. The reader does that now: `parseEntry` takes the event's bytes from
the accepted line, and the hash is still recomputed over them. Against the 0.1.11 release, on one
record of 1,000 decisions, cold, on a machine under other load, over 14 pairs and then 20, the document took 0.96 and 0.96 of the
time, the notes 0.99 and 0.98, and the edit 0.99 and 0.94; in the run that gave 0.94 the release
against itself gave 0.94 for the edit too, so no gain is claimed for the edit.

**Every read checks the signed checkpoints of each tail** (#1342), so that only what a signature
proves governs. In a processor profile of the cold document, six runs of each side, the time it
added is in the replay of the chain (`chainReplay`, about 110 ms more a run), most of it
`foldCheckpoints`, whose work is `ruleOnCheckpoint`: the content root and the link of every
checkpoint line, and a signature of the last line of each tail. Its processor time, over the 14
pairs, was 1.15 for the document, 1.21 for the edit and 1.19 for the notes.

Records of 3,000 decisions were not measured this way, so how the two checks share what the weekly
run reads there is not known.

## The first build was moved once

On 22 December 2026 `firstCommit` was moved, from `11a239e5` to `bc7aa0c0`. The two integrity checks
above are kept for good, and #1557 won back the second serialization of the record lines that came
with them; the checkpoint lines are still serialized twice, about 1% of a read, which was left. What
remains is mostly the accepted cost of the two checks. Held to `11a239e5`, a run answers over because
of that cost, and does not say whether anything else got slower. The two rules and their numbers did
not change.

What this gives up: the run no longer shows how far the hot path is from where it began. The table
above keeps that distance only for 1,000 decisions, cold, and only up to `04e76480`; the history
column keeps the first milliseconds.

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

`firstCommit` is not moved because a run is over, and neither is `factor`. It moves only when the hot
path was made slower on purpose, what can be won back without weakening a check has been, or is named
here as left, and this page says what the cost is and why it is kept.

## Running it by hand

Only in a sandbox, and never with the real home. Check out the first build beside the repository and
build both (`pnpm install --frozen-lockfile && pnpm build` in each), then:

```
env -i HOME="$(mktemp -d)" PATH="$PATH" GIT_CONFIG_NOSYSTEM=1 \
  node .github/the-hot-path-budget/measure.mjs scan --first ../the-first-build --runs 3 --out reading.json
```

`--sizes 250,500` measures smaller records for a look; the numbers of `budget.json` are for the
sizes it names.
