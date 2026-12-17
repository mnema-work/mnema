# Troubleshooting

<!-- description: The messages a new person meets first, what each means and what to run next. -->

Find the message you saw below: each entry quotes it, says what it means and what to run next. A word in angle brackets,
such as `<path>`, stands for what mnema fills in on your machine.

### A folder that is no project

> No mnema project here. Run `mnema init` first.

The verb you ran reads or writes a project's record, and mnema found no record for the folder you ran it in. Run `mnema init` in the project's own directory, as [Your first record](first-record.md) shows, or change to
the folder of a project that already has a record.

### `mnema init` in the home directory

> Refused (NOT_A_PROJECT_ROOT): no project can be founded at <path>: <why>. Run `mnema init` in the project’s own directory; a note that belongs to no project already goes to the machine-global tree, which needs none.

`NOT_A_PROJECT_ROOT` is the name of the refusal. The `<why>` is one of two reasons. In your home directory it is:

> the home directory is never a project’s root, since every folder under it would belong to that project

In the folder where mnema keeps this machine's keys (`~/.mnema`, or `$MNEMA_HOME`) it is:

> it holds a key root, which makes it a machine’s data directory and not a project’s tree

Nothing was written. Change to the project's own directory and run `mnema init` there; [mnema init](reference/cli/init.md) has
the options.

### A project that is already founded

> Already a mnema project at <path>: nothing to found.

This folder has a record already, so `mnema init` founded nothing new. Where a part beside the record was
missing, the line goes on with ", and what it lacked beside the record is added." Nothing needs to be run: go on from
[Your first record](first-record.md).

### A host `init` does not know

> Refused (HOSTS_NOT_UNDERSTOOD): "<value>" is not a host init writes for. --hosts takes <hosts> (several, separated by commas), or one of <words>. Nothing was founded and nothing was written.

`HOSTS_NOT_UNDERSTOOD` is the name of the refusal: a name given to `--hosts` is not one of the hosts `init` writes the mnema
instructions for. The message lists the names it takes. Run `mnema init` again with one of them; [mnema init](reference/cli/init.md)
lists them too, and [Hosts](hosts.md) says what each host needs beside them.

### `mnema verify` says local integrity FAILED

> local integrity FAILED: see issues

> local integrity FAILED: part of the record is UNREADABLE, see issues

The line starts with the name of the tree it is about (`public` is the committed one, `private` this machine's own). It is a
failure, and `mnema verify` exits 1 ([the exit codes](cli-reference.md#the-exit-codes)). The second form says a stored line
could not be read at all. The lines under it that begin with `issue` say where it broke, and the word in brackets on each
(`[T1]`, `[T2/T4]`) names the layer of the proof that did not hold: [What it proves](what-it-proves.md) says what each layer
claims. Two of those lines come up most:

> checkpoint failed: <reason>

A checkpoint, the signed statement over a range of events, no longer matches them. The `<reason>` is `range-mismatch` (the
events it covered are not the ones there now), `content-root-mismatch` (their content changed) or `bad-signature` (its
signature does not check).

> checkpoint chain break: prev does not link to the previous checkpoint

Each checkpoint names the one before it, and this one names another, so a checkpoint was taken out or replaced.

Nothing repairs a record in place, because mnema never edits it. Where it is committed, start from the last commit `verify`
passed on: `git log -- .mnema/` lists what changed the record since, and `git diff <commit> -- .mnema/` shows it. [mnema verify](reference/cli/verify.md) has the options, and [When two machines disagree](convergence.md)
covers two machines that wrote apart, which is not a break.

### Events that are not yet signed

> <n> event(s) are hash-chained but NOT yet signature-covered

This is information, not a failure: `mnema verify` exits 0 unless you ran it with `--require signed`. The hash chain holds
over those events, but no checkpoint signs them yet. When some events are signed, the line says `above the last checkpoint`
before `are`. Every write mnema makes signs what it wrote, so on a record nothing is writing to, the line most often means a
write stopped before it signed. A reader can rely on those events only as far as [What it proves](what-it-proves.md) says,
and `mnema verify --require signed` makes the line a failure, for a CI step.

### A commit `--since` cannot find

> since <rev>: not compared: <why>

`mnema verify --since <rev>` holds the committed record to the one that commit held, and here it compared nothing. It is a
failure, exit 1, because a comparison was asked for and none was made. In a clone without that commit the `<why>` is:

> no commit by that name is in this clone (a shallow checkout holds no base: clone the history it needs)

Fetch the history that holds the commit (in a shallow clone, `git fetch --unshallow`; in a GitHub Actions checkout,
`fetch-depth: 0`) or name a commit this clone has, then run it again. [mnema verify](reference/cli/verify.md) says what
`--since` checks.

### A tree with nothing to rule on

> no record here

The line goes on with a colon and the reason. For a tree that holds no record yet, such as the private tree of a clone where
nothing was written on this machine, the reason is:

> nothing has been written to this tree on this machine, so there is nothing to rule on

That is information: `verify` prints it only with `--verbose`, beside the verdict on the trees that hold a record. For a path
you named with `--workspace` that is no project, the reason is ``no `.mnema/` is at this path or above it, so there is nothing to rule on``, and
that is a failure, exit 1, unless you also passed `--allow-no-record`. Check the path, or run `mnema init` there
as [Your first record](first-record.md) shows.

### A backup key that signs nothing

> <n> backup key(s), which sign nothing until restored (informational, not a break; --verbose names the key)

This is information, exit 0, and nothing needs to be run. `mnema init` made a backup key so that the record can be signed
again if this machine's key is lost; it signs nothing until it is restored. `mnema verify --verbose` names it, and
[What a backup keeps and what it loses](what-a-backup-keeps-and-what-it-loses.md) says when you would restore it.
