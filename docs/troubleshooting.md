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

In a folder whose own `.mnema/` is where a machine keeps its keys (it holds `.mnema/identity/`), as the folder above
`$MNEMA_HOME` does when that names a folder called `.mnema`, or another account's home, it is:

> it holds a key root, which makes it a machine’s data directory and not a project’s tree

Nothing was written. Change to the project's own directory and run `mnema init` there; [mnema init](reference/cli/init.md) has
the options.

Do not run `mnema init` inside the folder that keeps the keys (`~/.mnema`, or `$MNEMA_HOME`): it is not refused there, and
it founds a project's record inside that folder, beside them.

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

Each checkpoint names the one on the line before it, and `verify` compares that name with the last checkpoint that held, which
is another one here. A checkpoint was taken out or replaced, or an earlier one failed its own check: that one has its own
`issue` line, and the ones after it say this too.

Where the damage is in the committed tree, `mnema tail repair <tail>` puts it back from git: the lines of a tail that do not
read or whose hash does not hold, or the whole tail when its signed checkpoints do not hold (`mnema tail list` spells the
tail). It can do so when the revision it reads, `HEAD` unless `--from` names an older one, holds them as they were signed.
Putting back a whole tail removes the events nothing proves, and each file it changes is kept as it was in the repository's
git directory. It signs nothing and repairs neither the private tree nor the machine-global one, which git does not keep.
Run `mnema verify` again after it, and commit where `git status` shows a change;
[mnema tail repair](reference/cli/tail-repair.md) says what it refuses.

It does not repair a checkpoint that fails with `bad-signature` and is not the last of its tail, while every line still reads
and holds its hash: it answers "Nothing to repair", exits 0 and changes nothing, and `verify` fails as before. Restore the
files from git instead, with `git checkout <commit> -- .mnema/tails`, naming the last commit `verify` passed on (`HEAD` when
the damage was never committed). That drops everything recorded in those files since that commit, so keep a copy of
`.mnema/tails` first.

For what it does not repair, start from the last commit `verify` passed on: `git log -- .mnema/` lists what changed the
record since, and `git diff <commit> -- .mnema/` shows it. [mnema verify](reference/cli/verify.md) has the options, and
[When two machines disagree](convergence.md) covers two machines that wrote apart, which is not a break.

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

### A key protected by a passphrase, with no terminal

> Refused (KEY_IS_PROTECTED): the private key at <path> is protected by a passphrase and <variable> is not set, and there is no terminal to ask at. Run the command in a terminal, which asks.

The `<variable>` is `MNEMA_KEY_PASSPHRASE`. This machine's key was protected with `mnema key protect`, and the command that
had to sign ran where nobody could type the passphrase, so nothing was written. Run it again in a terminal, which asks, or
set `MNEMA_KEY_PASSPHRASE` for that one command. The message goes on:

> A host that signs for an agent has no terminal, and is not given the passphrase: it is given a key of its own: `mnema key request --agent <name> --anchor <your identity>` makes one, and `mnema key enroll --agent <the line it prints>` puts it in force, then tell the host to sign with it (`mnema mcp --agent-key <name>`, the plugin's `agent_key` option).

That half is for an agent's host, such as the plugin: give it a key of its own as the message says, never the passphrase.
[mnema key protect](reference/cli/key-protect.md) says what protecting does and how to undo it.

### A passphrase that does not open the key

> Refused (KEY_PASSPHRASE_WRONG): the passphrase given does not open the private key at <path>: the passphrase is wrong, or the file was changed. Nothing was written.

The passphrase typed, or the one in `MNEMA_KEY_PASSPHRASE`, is not the one the key was protected with. Run the command
again with the right one; a wrong passphrase changes none of the key files. A lost passphrase is a lost key, and what is
left then is the cold backup key, restored with [mnema key restore](reference/cli/key-restore.md):
[A second machine and your key](a-second-machine-and-your-key.md) says what protecting a key does and does not do.

### A machine with no key

> This machine has no key, so the record cannot show this write, and a hook never founds an identity. Run `mnema init` to found one here, then try again.

The agent's host showed this when an edit was refused. The project has a record, but this machine has no key to sign with,
as on a fresh clone, and a hook does not make one. `mnema status` says the same thing in its own words:

> Refused (NO_IDENTITY): this machine has no key of its own, so there is no identity to report as: run `mnema init`, or say whose report with --actor <id>

Both messages name `mnema init`, and in a project that already has a record it does not give this machine a key: it says
there is nothing to found, prints an `identity:` line that this machine does not hold, and makes no key. The first write makes
the key, and founds an identity of this machine's own in the record. So, after either message:

- Record what you have to record, from the command line (`mnema memory "<a note>"`, say) or through the agent's host. A write
  is permanent. A memory written from the bare command line goes to the committed tree; one written with `--which`, or through
  the agent's host, goes to this machine's private tree, and `--scope private` puts it there if you do not want a public note.
  After the write `mnema status` answers, and the hook no longer refuses for want of a key; a rule that refuses the path still
  refuses it.
- To read the status without writing, `mnema status --actor <id>` reports for an identity the record already has.

Where this machine is to join an identity you already have, follow
[A second machine and your key](a-second-machine-and-your-key.md) before writing anything, since a key never travels between
machines.

### Restoring a key outside a project

> No mnema project here. Run `mnema key restore` inside the project to recover.

A key is restored into a project's record, so the command has to run inside one. With `--agent`, the line is:

> No mnema project here. Run `mnema key restore --agent <name> <file>` inside the project whose record enrols the agent.

Change to the project's directory and run it again; [mnema key restore](reference/cli/key-restore.md) has the options.

### Another `mnema` first on the PATH

> the first “mnema” on the PATH is <path>, and the one running now is <path> (<version>); a host that starts `mnema mcp` starts the first: put the one you mean first on the PATH.

`mnema doctor` prints it on a line that starts with `to do · binary:`. A host starts `mnema` by its name, so it gets the
first one on the `PATH`, which is not the one you just ran. Remove the one you do not want, or put the directory of the one
you mean first on the `PATH`, then run `mnema doctor` again ([mnema doctor](reference/cli/doctor.md)).
