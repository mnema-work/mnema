# Install

mnema is one command-line binary, `mnema`, and a plugin for each agent host that hands the
record to the host's sessions. Install the binary first, then the plugin for your host.

<!-- not-on-the-site -->
These pages describe the next version, the `main` branch. What the version on npm does not have yet is
listed in [`changelog/unreleased/`](../changelog/unreleased), one file for each change; the [Changelog](../CHANGELOG.md) holds what each release carried.
<!-- /not-on-the-site -->

## The binary

```sh
npm i -g @mnema/code
```

That puts the `mnema` binary on your `PATH`. It needs Node `^24.15.0 || >=26.0.0`; the package is ESM-only.
`mnema --version` says whether the shell finds it. If your global binaries live under pnpm,
`pnpm add -g @mnema/code` does the same.

**If `npm i -g @mnema/code` fails with a permissions error** (Node installed by the system, so npm's
global prefix is `/usr` and writing there needs `sudo`), install under your own home instead, and put
its `bin` on the `PATH`:

```sh
npm i -g --prefix ~/.local @mnema/code
export PATH="$HOME/.local/bin:$PATH"
```

Add the `export` line to your shell's startup file so it lasts.

To update, run the same install again, then `mnema upgrade` in each project: it brings that project and this
machine up to the new version and asks before anything that changes how the repository behaves (it may also remove
the mnema server entry that your `~/.claude.json` declares a second time, after keeping a copy of the file; with `--fix` it
also removes a mnema server entry of any host whose command or folder is gone, the same way)
([what it does](reference/cli/upgrade.md#after-installing-a-newer-mnema)). Until `mnema upgrade` has run on a machine
after a newer version was installed, the first command you run there at a terminal says so in one line, once, and the
first reply an agent's connection gets carries a note for you to run it; a machine where mnema was just installed says
nothing. To run the `main` branch instead of the published version,
see [Building it from source](build-from-source.md).

## Try it without installing

To see the whole loop once before you install anything, run it in a scratch repository with `npx`, which
fetches the package, runs one command and leaves no `mnema` on your `PATH`:

```sh
mkdir mnema-try && cd mnema-try && git init -q
npx --yes @mnema/code@0.1.10 init
ADR=$(npx --yes @mnema/code@0.1.10 decision record "Keep money as integer cents" "Float sums drift; cents are exact." | grep -o -m1 'ADR-[0-9]*')
npx --yes @mnema/code@0.1.10 decision move accept "$ADR" --note "Agreed in review."
npx --yes @mnema/code@0.1.10 show "$ADR"
npx --yes @mnema/code@0.1.10 verify
```

In order: the record founded in `.mnema/` of the scratch folder; a decision, which enters proposed; accepting it;
reading it back; and `verify`, whose one line saying the record is intact is the green. `npx` keeps the package in
npm's cache, and `init` makes your signing identity under `~/.mnema`, outside the scratch folder: deleting
`mnema-try` removes the record, not that identity, which stays, with its backup key in `~/.mnema/identity/backup`,
and is the one a later install uses. To remove them too, delete `~/.mnema` (it holds your keys for every project, so
do that only if this was your first run). The pinned number is a published version; use one you mean to
try. `.github/the-npx-recipe/run.sh` runs this block, read from this page, against the package packed from
each commit of `main`.

## Check it

```sh
mnema --version
mnema doctor
```

`doctor` says, one line to a finding and with what to do about it, whether the first `mnema` on
your `PATH` is the one you meant and whether the `node` it uses takes it. It writes nothing.
[Everything it checks](reference/cli/doctor.md#is-mnema-set-up-on-this-machine).

## A single file, without Node (experimental)

A release may carry `mnema-<version>-linux-x64`: the binary as one executable file that holds its own Node, to run
the record verbs on a machine where the first `node` on the `PATH` is missing or too old. It is **experimental**, for **Linux x64 only**, and
**unsigned**: there is none for macOS or Windows yet, and the file carries no signature of its own (the npm packages
have the build provenance described [below](#where-the-package-came-from); this file does not). What you have to
trust it by is its SHA-256, which the release notes print and the release publishes as `mnema-<version>-linux-x64.sha256`.
Check it before you run it, from the folder that holds both files:

```sh
sha256sum --check mnema-<version>-linux-x64.sha256
chmod +x mnema-<version>-linux-x64
./mnema-<version>-linux-x64 --version
```

`sha256sum` prints `OK` for the file or says it did not match: in that case do not run it. Put it on your `PATH` under the name
`mnema` (or call it by its path) and it runs without any Node: the record verbs, `verify` and the merge driver that `mnema init`
writes into git's configuration, which names the file itself. `mnema stack index`, adding a built-in stack by name and
`mnema site` read files the executable does not carry and do not work in it. The plugins' hooks are not carried either: each starts with
`node` and looks `mnema` up on the `PATH`, so a host whose first `node` is missing still needs one for them. It is about 150 MB, which is
Node itself. `npm i -g @mnema/code` stays the way to install mnema and to get the plugin's hooks to find it.
[How the file is built](build-from-source.md#the-single-executable).

## Pin a version

```sh
npm i -g @mnema/code@0.1.10
```

To update, run the unpinned install again, then `mnema upgrade` in each project.

## Where the package came from

Each release of the five packages since 0.1.1 is published from this repository's release workflow,
with npm provenance (0.1.0 was published by hand and carries none). `npm audit signatures` reads the packages installed in a project, not a global
install (it fails with `EAUDITGLOBAL`), so check the version you installed in an empty folder:

```sh
mkdir mnema-check && cd mnema-check && npm init -y > /dev/null
npm i --ignore-scripts @mnema/code@0.1.10
npm audit signatures
```

It prints how many packages have verified registry signatures and how many have verified
attestations; `npm audit signatures --json --include-attestations` names each, and every
`@mnema/*` package carries an SLSA provenance attestation. The registry serves one tarball per
version, so this checks the same package a global install of that version fetches.

From the release after 0.1.8, the GitHub release also carries a Sigstore provenance bundle for the five tarballs
(`mnema-npm-packages-<version>.sigstore.json`) and one for the extension's `.vsix`
(`mnema-<version>.vsix.sigstore.json`). Download a file and its bundle from the release page, then
`gh attestation verify <file> --repo mnema-work/mnema` checks the file against its attestation.

From 0.1.7, the `mnema` command is one bundle inside `@mnema/code`
(`dist/bundle/`): the code of its dependencies is copied into it at build time, so the
dependencies the command runs are covered by the provenance of `@mnema/code`, not each by its own.
After 0.1.8, `@mnema/code` declares only `string-width`, which the bundle leaves outside: an install puts five
packages on the machine (`@mnema/code`, `string-width` and the three it needs), and `npm audit signatures` checks those.
What the bundle carries, with each license, is in the package's
[`THIRD-PARTY-NOTICES.md`](../packages/code/THIRD-PARTY-NOTICES.md).

<!-- not-on-the-site -->
## In the MCP Registry

From 0.1.5 the release workflow lists the server in the
[official MCP Registry](https://registry.modelcontextprotocol.io), and from the first release after the repository moved
to the organization `mnema-work` it does so as `io.github.mnema-work/mnema`; the entry 0.1.5 made keeps the name it was
made under. The release lists the entry after npm has the version and behind the same approval. The registry only holds
the entry ([`server.json`](../server.json), made from the version number by `pnpm release:prepare`); the package is still
the one on npm, and a client that reads the registry starts it as `mnema mcp`, over stdio. The registry lists a package
only if the version on npm carries `mcpName` equal to the entry's name, which `@mnema/code` has from that release.
Nothing here is a run of the
registry's: it is held by the file's own test (`the-registry-entry-is-what-the-package-says`), not by a
listing.
<!-- /not-on-the-site -->

## Then the plugin for your host

One line for each host. The rung is how far the host takes the record, one rung at a time: (a) the MCP
server and rules in a file, (b) the opening of a session, (c) a refusal before a write, (d) a pause for a
person ([how each cell is known](evidence.md#each-hosts-rung)).

<!-- The host table below is generated: the rows, their order, the rungs and the install lines come from packages/code/src/host-names.ts, the names shown from SHOWN in packages/code/tests/support/the-host-files.ts. -->

| Host | Rung | Install |
| :--- | :---: | :--- |
| [Claude Code](hosts.md#claude-code) | **(d)** | `claude plugin marketplace add mnema-work/mnema`, then `claude plugin install mnema@mnema` |
| [VS Code](hosts.md#vs-code-and-cursor) | **(d)** | The Claude Code plugin, then `mnema doctor --fix vscode` |
| [Cursor CLI](hosts.md#vs-code-and-cursor) | **(c)** | The Claude Code plugin, installed on the same machine |
| [Codex](hosts.md#codex) | **(c)** | `codex plugin marketplace add mnema-work/mnema`, then `codex plugin add mnema@mnema` |
| [Copilot CLI](hosts.md#github-copilot-cli) | **(d)** | `copilot plugin marketplace add mnema-work/mnema`, then `copilot plugin install mnema@mnema` |
| [OpenCode](hosts.md#opencode) | **(c)** | One file copied into `.opencode/plugins/`, and the server declared in `opencode.json` |
| [Gemini CLI](hosts.md#gemini-cli) | **(c)** | `gemini extensions install /path/to/mnema/plugin/gemini` |
| [Qwen Code](hosts.md#qwen-code) | **(c)** | `qwen extensions install /path/to/mnema/plugin` |
| [Cursor](hosts.md#any-other-host-with-an-mcp-client) | **(a)** *documented, not measured* | The server: the command `mnema` with the argument `mcp` |
| [Antigravity CLI](hosts.md#any-other-host-with-an-mcp-client) | **(a)** *documented, not measured* | The server: the command `mnema` with the argument `mcp` |
| [Factory Droid](hosts.md#any-other-host-with-an-mcp-client) | **(a)** *documented, not measured* | The server: the command `mnema` with the argument `mcp` |
| [Goose](hosts.md#any-other-host-with-an-mcp-client) | **(a)** *documented, not measured* | The server: the command `mnema` with the argument `mcp` |

<!-- End of the generated host table. -->

What each host does with the plugin, and what was and was not run, is in [Hosts](hosts.md). What is run on
Windows and macOS is in [Windows and macOS](platforms.md).

## If you already had the marketplace

The marketplace lists both plugins from the `release` branch of this repository, a branch that is moved to
each release's tag when the release is made and by nothing else. A marketplace added from an earlier
version listed them from the folder of `main`: ask the host to read the marketplace again and to update
the plugin, on the host you use:

| Host | Commands | What moves |
| :--- | :--- | :--- |
| Claude Code | `claude plugin marketplace update mnema`, then `claude plugin update mnema@mnema` | The files, only when the plugin's version differs from the installed one. At the same version the host answers that it is already at the latest, and keeps the files it had. |
| Codex | `codex plugin marketplace upgrade`, then `codex plugin add mnema@mnema` again | `marketplace upgrade` updates only the marketplace's own clone; adding the plugin again installs the files of the branch. There is no `plugin update`. |
| Copilot CLI | `copilot plugin marketplace update`, then `copilot plugin update mnema@mnema` | The files, also at the same version. |

This was run with Claude Code 2.1.311, Codex 0.161.0 and Copilot CLI 1.0.104 against a local repository, not
against github.com, and whether a host updates the plugin by itself was not measured. To know where a Claude
Code install stands, run `mnema doctor`: it reads the files of the installed plugin and says whether they are
the ones released with the binary that runs, or that they have the same version label and other content. A
Claude Code plugin whose files differ at the same version is put right by `claude plugin uninstall mnema@mnema`
and then `claude plugin install mnema@mnema`.

If a command answers with a message you do not recognise, [Troubleshooting](troubleshooting.md) quotes the first ones a new
person meets and says what to run.
