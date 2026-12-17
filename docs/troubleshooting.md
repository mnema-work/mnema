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
