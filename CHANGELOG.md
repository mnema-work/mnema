# Changelog

Notable changes to the packages in this repository are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The line before this one, the 0.x alpha published as `@felipesauer/mnema`, is deprecated on
npm and lives at [this commit](https://github.com/felipesauer/mnema/tree/ef736fc6b1f682a513f02f335ad5b7e2e338eca6),
with its own changelog.

## [Unreleased]

### Security

- **The lockfile moves es-toolkit to 1.54.0 and hono to 4.13.28, past the advisories GHSA-mc5p-3gj7-h877 and GHSA-fchq-xxfc-3c5m.** The console bundles es-toolkit through ink, which calls only its `throttle`, not the `template` the advisory is about; hono comes with the MCP SDK, and the adapters for AWS its advisory is about are not used here. The third-party notices name the new version of es-toolkit.

## [0.1.11] - 2026-12-22

### Added

- **A GitLab template that holds a merge request to the record of its base.**
  `examples/gitlab/mnema-record.gitlab-ci.yml` is one job for merge request pipelines that runs
  `mnema verify --require=signed --since "$CI_MERGE_REQUEST_DIFF_BASE_SHA"` on the whole history, with no secret, and
  `examples/gitlab/README.md` says how to include it.
- **`export --madr` writes a decision's observations in its file.** A decision with observations in the committed
  record gets a last `## Notes` section, each with its topic, date and text, the retracted ones left out and nothing
  from the private or global tree. A decision with none is written as before (#1542).
- **A page on sending a record's timeline to Langfuse or Phoenix.** `docs/a-timeline-in-langfuse-or-phoenix.md` goes from
  `mnema timeline <id> --json` to a trace carrying the envelope only and sends it: to Phoenix through an OpenTelemetry
  Collector (run, with Phoenix 23.2.0), and to Langfuse directly (written from its documentation, not run).
- **A task closes from DRAFT or READY in one command.** `task move complete <id> --note "<text>" --through` writes the
  moves the workflow already has (`submit`, `start`, then `complete`), under one lock, and refuses with nothing written
  when the note is missing or the task is in another state. The format and the readers do not change.
- **A record's timeline can be sent to an observability tool as an OTLP trace.** `examples/otlp/timeline-to-otlp.jq` turns
  what `timeline <id> --json` prints into one OTLP/JSON trace, one span per event, carrying the time and five
  attributes of the envelope (kind, subject, who, role, scope) and never a word of the event itself.
- **`task create` and `decision record` take `--json`, and then print the new record as one JSON object.** Standard
  output holds the object (`id`, the whole id, with `alias` or `adr`, `scope`, and `descriptionId` or
  `"alreadyRecorded": true` when they apply) and nothing else; the sentences they print without the flag go to
  standard error. Without `--json` both print what they printed before.
- **`refs --live` reads the links as they act now.** It leaves out a link its author took back, says a link
  asserted more than once (again after a retraction, or by a second identity) as one row, and puts each record's
  state and title on its row, so the open tasks under a parent are `mnema refs <parent> --direction in --live`.
  `--json` carries the same links and the two fields. Without `--live` the answer is what it was.
- **`show` takes the start of an id.** Eight characters or more of hexadecimal digits and dashes, such as the
  first 13 an id is quoted by, serve the one record whose id begins with them, as its whole id would; a start that
  several ids share is refused with each of them, and asks for more of the id. The verbs that write still take whole ids.
- **A page that reads the OWASP Top 10 for Agentic Applications item by item, and a page on the threats the record's own text carries.** [The OWASP Top 10 for Agentic Applications](docs/owasp-agentic-top-10.md) gives, for each of the ten items, what mnema does, what it does not and the page or test that holds each sentence; it gives no score and no badge, and says for most items that mnema does not address them. [The text the record hands a model](docs/the-text-the-record-hands-a-model.md) says what reaches a model unasked, what mnema does to that text on the way (one line, control bytes made visible, a secret redacted, authorship said, who accepted each rule) and what it does not (it does not read the words, nor mark them as data to ignore, nor decide who may add them). [Where it fits](docs/where-it-fits.md) now says where mnema sits next to session capture, agent memory and a folder of ADRs.
- **A troubleshooting page.** `docs/troubleshooting.md` quotes the first messages a new person meets (a folder that is no
  project, `mnema init` in the home directory, a project already founded, a host `init` does not know), says what each
  means and what to run next, and a test holds every quoted message to the source.
  It also covers the messages of `verify` a person meets first: a failed check and its `issue` lines, events not yet
  signed, a commit `--since` cannot find, a tree with nothing to rule on and the note about a backup key.
  And the messages about keys and the PATH: a protected key with no terminal, a wrong passphrase, a machine with no key,
  `key restore` outside a project, and `doctor` finding another binary first on the PATH.

### Changed

- **A decision that only mentions another is offered no supersede.** After `decision record` or `record_decision`, the
  offer to replace a cited decision appears only when the same sentence says the new one replaces it (`replace`,
  `supersede`, `instead of`, `no longer`). One that builds on another, contrasts with it or quotes its number is offered
  nothing.
- Every shell block of every page of `docs/`, of the plugin's README and of the second reader's README has its comment on a line of its own, not after a command, and the guard that held that for the pages a newcomer pastes from now reads every page of `docs/`.
- **`mnema status` says where the open runs are.** Under the line that counts the runs still open, it now names the
  command that lists them, `mnema resume --actor <id>` with the actor it read, and the one that closes a run. With no
  run open the line is not printed.
- **The architecture page names everything in the data directory.** Its section on what is on disk named four entries of
  `~/.mnema`; it now lists every entry the code puts there, each with whether the record depends on it and whether it is safe to
  delete, and links the backup command and the page on what a backup keeps. A test holds the section to that list.
- The backup page (`docs/reference/cli/backup.md`) says that a home folder that is itself a git repository refuses every folder under it at
  `setup`, and that a folder outside every repository (one on another disk, say) or a git remote is what to name
  instead.
- **`pnpm check:contribution` says when the installed Biome is not the locked one.** A clone whose `node_modules`
  came from another lockfile ran another Biome, whose rules can differ from the one CI runs. Before its first step
  the check now prints one line on stderr with both versions and `pnpm install --frozen-lockfile`. It only warns:
  every step still runs, and `--plan` prints what it printed before.
- **The CLI bundle step says it when it removes the built-in stack index.** Run alone after a build,
  `node packages/code/build/the-cli-bundle.mjs` empties `dist/bundle/` and with it `dist/bundle/stack-index/`; it now
  prints one line on stderr naming the step that puts the index back, `node packages/code/build/the-stack-index.mjs`. A
  second `pnpm build` prints it too, and puts the index back in its next step; a fresh build prints nothing.
- **The host contract holds Claude Code 2.1.345.** The hook that runs after a write now also receives `context_window`
  and `model`, which the handler does not read, and the host's own `ToolSearch` entry weighs 1,436 bytes, 329 tokens
  (1,450 and 332 on 2.1.311). The weekly run against `stable` and `latest` was red on both since 2.1.345.
- **The host contract holds Codex 0.178.0.** The hook before a patch now also receives `tool_target_is_remote`, which
  the gate does not read; what Codex sends of the plugin's tools is unchanged. The case that reads the hook's payload
  now puts a rule at an address in its record, so the gate starts `mnema` whatever else the machine holds.
- **The host contract holds Qwen Code 0.30.9.** The weekly run against its newest version was red (#1540) because that
  version makes two requests before the first turn of a session, and the test counted requests to name each call. It now
  counts the calls. Nothing of the plugin changes.
- **The host contract holds VS Code 1.151.1, in the editor's local chat.** That version opens a new chat in its agent
  host by default, where what the plugin does was not measured; `docs/hosts.md` names the two settings that give the
  local chat.
- **The session journal page says what the project digest is.** The folder a session's journal is kept in,
  `sessions/<project digest>/`, is named by the first 16 hexadecimal characters of the SHA-256 of the path of the project's
  private tree, under the common git directory in a repository and `.mnema/private` outside one; the page now says so, and that
  `tool-calls/<project digest>.jsonl` uses the same digest. A test writes a journal both ways and checks the folder by that rule.
- **The command reference names everything in the data directory.** The "Layout on disk" block of the command reference
  named only `global/` and `identity/` of `~/.mnema`; it now names every entry the code puts there, the session journal, the
  count of tool calls, the cache, the agents' key roots and what a backup and a restore keep, each with whether the record
  depends on it and whether it is safe to delete. A test holds the block to that list.

### Fixed

- **A setup that waits on another says so about `backup.json`.** When a second backup setup held the file that keeps
  each project's folder for more than two seconds, the refusal was the record's own sentence about a tail being
  written by another session, which sent a person looking for a second agent. It now says that `backup.json` is being
  changed by another backup setup, which process holds its lock, to run the command again when that one has finished,
  and which lock file to delete if no mnema is running. Nothing was changed, as before.
- **The README links no account that is gone.** It thanks `@bfs2021` by name with no link: GitHub no longer has the account, so the link answered 404.
- **An address at a root file counts it before descending into directories.** The project walk visits each
  directory's files first, with files and subdirectories each ordered by name, so a large directory cannot
  consume the walk's ceiling before a root file such as `README.md` is counted. Thanks @nightlab-agent.
- **A stack receipt's file and hook lists are bound to the recorded adoption.** The receipt now keeps the stack's listing
  and the text of `stack.json`, and a receipt whose files or hooks are not the ones of the adopted digest is refused.
  `stack enable` reads a hook from the source, `stack disable` takes back what was approved even when the receipt is
  refused or gone, and an approval of another file than the hook's is `stale`. On an installation made by 0.1.10 or
  earlier, whose receipt has no listing, `stack remove` records the removal, deletes no file and names each one for you
  to delete, and `stack export` asks for the stack to be added again after that.
- **`mnema doctor --fix private-tree` does not follow a symlinked private tree.** An old `.mnema/private/` that is, holds or is reached through a symbolic link is left as it is, and `mnema doctor` says so. So is one with a file or a folder you cannot read.
- **`mnema site` works from an installed package.** The package on npm did not carry `dist/site-verifier.js`, the script the page verifies the record with, so the command failed on every install.
- **The after-a-write hook reads a Windows path.** `plugin/hooks/after-a-write.mjs` decided which writes can reach
  `mnema after-a-write` by patterns and by an "inside the project" check written with `/`, so on Windows a write to
  `C:\p\x.md` was never seen as inside `C:\p`, and a `.claude\rules\x` with no extension never matched. The path and the
  project directory are read with `\` as `/` for those checks; the payload still goes to the verb byte for byte.
- **Two processes at the ledger's ceiling keep every line.** `noteSwallowed`, in the product and in the hook copy,
  checked that `log/swallowed.jsonl` existed and then read its size in a second call. Another process could rename
  the file over the older half between the two, the size read threw `ENOENT` and the line was dropped without a
  word. The size is now read in one call that gives 0 for a file that is not there, so the line lands in the new
  file.

### Security

- **The published package now carries ws 8.23.1, which fixes the advisory GHSA-37g9-w4hg-h9qr.** The console bundles `ws` through ink, the library behind the console; the lockfile moves it from 8.21.2, and the third-party notices name the new version.

## [0.1.10] - 2026-11-23

### Added

- **A decision is recorded with the paths it governs, in the same act.** The `--governs <path>` flag of `decision record` (repeatable)
  and the optional `governs` list of `record_decision` write the decision and one `governs` link per path in a single append,
  so they land together or not at all; the format is unchanged, the two kinds of event are the ones a `governs` link
  already is. The paths are held to the rules of that link, and a refused one refuses the whole act with nothing written. The
  description of `record_decision` changed, and with it the weight of the tool definitions the hosts are sent.
- **A few failures mnema catches and goes on from now leave one line that `mnema doctor` reads.** The MCP server's count of tool
  calls (and the write of that count) and the outer catch of four hooks (session start, session recall, after a write, choice
  settled) add a line to `<data directory>/log/swallowed.jsonl`: the instant, the place's name (from a fixed list), the error's class,
  `code` and `syscall`, and the version. No message, no stack, no argument, no path and no word of yours. The file has a ceiling (128 KiB,
  then it is renamed over `swallowed.1.jsonl` under a lock, two files at most), is mode `0600`, is made nowhere a machine has no key of
  its own yet, never leaves the machine and is not copied by a backup. `mnema doctor` reads at most its last 256 KiB, says how many
  failures the last 7 days hold and the places that did it most, prints nothing it did not write, and says nothing where there are none.
  The other catch blocks do not write to it yet. See [The ledger of caught failures](docs/the-ledger-of-caught-failures.md).
- **A backup now keeps a local record.** A clone whose `.mnema/` a repository excludes (`.git/info/exclude`) and never commits had
  no copy of its public tree: the run copied only the private one and said git kept the rest. A record is local when git excludes
  `.mnema/` and holds no file under it (`git ls-files -- .mnema` is empty); an exclude over files git tracks, a global
  `core.excludesFile` included, leaves the record committed. `backup run` now copies the public tree of a local record,
  `backup status` and `backup verify` read it, and `backup restore` brings it back into a project whose `.mnema/` folder is gone
  (what `git clean -fdX` does to an excluded folder): it is found from the top of the repository, where git still excludes the
  folder, and the name of the record comes from the copy this machine has (or `--from`). A restore over a `.mnema/` that is there
  still asks when the copy is of another record. What does not change for a committed record: its public tree is not copied.
  What this does not do: a project in a subfolder of a repository (a monorepo) with a local record is not restored from a
  folder that is gone, only one at the top is; and `mnema doctor`, the tail repair and the place where a restore keeps what it
  replaces still use the earlier test (a project in a repository), not this one.
- **A module that keeps a marked block in a repository's `.git/info/exclude`, with no verb yet.** It reads and changes only the
  lines between two marker lines (`# >>> mnema (managed by mnema; edit only outside these two lines)` and `# <<< mnema`) in the
  exclude file of the common git directory, which every worktree of the repository shares; every byte outside the block is kept,
  CRLF files get the block in CRLF, an absent file is created, and the block goes whole when its last line does. A block that is
  not one block (an opening with no closing, a closing with no opening, two blocks) and a link in place of the file are refused
  with the line named and nothing written. The file's bytes (UTF-8 or not) and its mode are kept, a write waits for a lock file beside it so two mnema processes lose no line,
  and an empty block is removed by the next write. Nothing calls it yet: no command writes the exclude file today.
- **`mnema prove`: the proof of one decision, in one file a stranger checks offline.** `mnema prove <decision>`
  (an id or an `ADR-` label) writes one file holding the signed ranges of the record that hold the decision's
  writings and moves, the roster facts that make each signing key valid for its identity, the tail proofs, the
  public keys and a manifest of the decision's text, moves and state; `--out <file>` writes it to a file and never
  replaces one. `mnema prove --check <file>` checks it from the file alone, and so does the second reader
  (`python3 packages/chain/verifier/mnema_verify.py proof <file>`), which imports nothing of the product: one word
  changed in a line or in the manifest is refused by both. Every tail it touches is carried from its first line to the
  last range it needs, and both readers refuse a tail carried from a later line or with a gap, so nothing before or
  between carried lines can be left out; the file grows with how far down its tails the decision sits (9 KB to 2.2 MB,
  median 0.9 MB, over this repository's record). A proof says what it does
  not prove beside every verdict: nothing written after the last range it carries on a tail (a later supersede or a
  revoked key), nothing on a tail it does not carry, no time but the writer's clock, and not who held a key. A decision of this machine's private tree is
  refused unless `--private` asks for it, and none is proven from a record `verify` calls broken. The format is
  `FORMAT.md` section 9, with `proof-vector.json` as its published vector. See
  [A proof of one decision](docs/a-proof-of-one-decision.md).
- **An instruction the person gives to keep ("from now on, run the linter first") is followed by one sentence for the agent, and is one record.**
  A new verb, `mnema dictated`, is run by a `UserPromptSubmit` hook (Claude Code and Codex) and by a `BeforeAgent` hook (Gemini CLI's
  extension). It reads the `prompt` the host hands it, never the transcript, in the first 2,000 characters, a sentence at a time, for
  *always*, *never*, *from now on*, *going forward*, *sempre*, *nunca*, *a partir de agora*, *daqui pra frente* or *de agora em diante*
  followed by a verb in the imperative, or the words *put it as a rule*, *make it a rule*, *as a rule:*, *coloca como regra*, *isso é
  regra* or *vira regra*; accents are optional. A statement ("sempre dá timeout no CI"), a limit in time or place ("today", "here",
  "hoje", "aqui"), a step of the task ("then tell me"), a condition ("if it works, make it a rule"), a question, a fenced block, a sentence
  that opens with a quote mark or a `>`, a message that tells the agent to ignore its instructions and a sentence that tells it to accept
  decisions are not rules. A match makes one sentence of the product's own, with no word of the message: the message has the shape of a
  rule, only a rule the person typed (not text pasted or quoted) is to be accepted, `record_decision` records it, `decision_transition`
  accepts it with a note quoting the person's own words (a person accepts it, where `agent-accepts` is off), and nothing has been
  recorded. The agent judges whether the message is a rule. It records nothing, is on until `mnema switch off dictated-rule`, and the
  hook starts nothing where Cursor or Qwen Code say they are the host; VS Code also runs the Claude Code hooks file and was not read for
  this event. The shapes are one table, `DICTATED_RULE_SHAPES`, which the verb and the reader of the transcript both read: that reader
  takes the rule out of the message (the clause up to the next semicolon, comma or dash) while `dictated-rule` is on, so a dictated rule
  is one record, and still reads what is left of the message for a correction (ADR-546, ADR-605, ADR-30, ADR-586).
- **`mnema witness sigstore-check --identity <identity> --issuer <url>` checks, offline, that the Sigstore countersignatures of a record name exactly the identity you expect, the way `cosign verify-blob` does.** It exits 0 only when there is a bundle, every one holds by Sigstore's own checks (certificate chain, certificate-transparency timestamp, Rekor's promise and proof of inclusion, all inside the bundle) and the certificate names that identity and that issuer; a bundle that holds and names someone else, or does not hold, fails by name. With `--message-dir <dir>` it writes the message each bundle signs (the checkpoint's own signed message, recomputed from `checkpoints.jsonl`, named by its SHA-256) and prints the exact `cosign verify-blob` line for the same bundle. It checks against the trust root the binary carries and asks nobody whether that root is still current.
- **A subagent's decisions come back to the session that started it on Codex and Copilot CLI too.** The `SubagentStop` hook that
  runs `mnema handback` was wired for Claude Code alone; `codex.json` and `copilot.json` now run it, and `mnema handback` takes
  `--host claude|codex|copilot` to read the payload each host documents (Copilot CLI's under either spelling of its event). On
  those two hosts the reply is the decision itself on stdout with exit 0, the form their documentation reads. It is held by a
  test fed the documented payloads, not by a run of either host. Copilot CLI documents no field that says a stop is the second
  one, so there the check is not once per stop; the host's own limit of eight consecutive continuations is the bound. Gemini CLI
  has no hook event for a subagent and OpenCode was not read for one, so the presence map and the plugin's page say that for them.
- **An experimental single executable of `mnema` for Linux x64, built with Node's single executable applications.** `pnpm build:single-executable` (Node 25.7 or later; no new dependency, Node's own `--build-sea` writes it) folds the CLI into one file that holds its own Node, to run the record verbs, `verify` and the merge driver on a machine where the first `node` on the `PATH` is missing or too old (the plugins' hooks still start with `node`). It is unsigned and Linux only, and the release workflow attaches it, when it builds and runs, with a `.sha256` file and the hash in the release notes, marked experimental; `docs/install.md` says how to check the hash. `mnema stack index`, adding a built-in stack by name and `mnema site` read files the executable does not carry and do not work in it. A CI job (`Single executable`) builds it on every push to `main` and every pull request that touches what it is made of, and runs it with an empty HOME and a PATH that holds no Node through `init`, `decision record` and `verify`.
- **`mnema audit antipatterns` reads what agents accepted.** Three signals, a reading and never a pause: the rules accepted
  with no agent declared (or that carry an address) which an agent then took out of force, the chains of three decisions or more (A to B
  to C), and the accepts, with an agent declared and with none in two totals, whose note holds no double-quoted passage of 20 characters or more that is not pure assent (the accept gate's definition of the person's words, judged by the note's form: the passage is not checked against the conversation here). Who accepted is the
  `which` on the event, and none declared is not read as a person. The text lists at most 10 ids per signal; they are in the human page and, under `agentAccepts`, in
  `--json`; the agent's `audit_antipatterns` tool is unchanged.
- **On Windows, `mnema doctor` checks the record against the 260-character path limit and says what to run.** It measures the deepest path the record holds and the longest name a witnessed record would add, reads git's `core.longpaths` (`git config --get`, nothing written), and where a path passes 260 and the setting is not true it states `git config --global core.longpaths true`, with a note that the Python reader needs the system's `LongPathsEnabled`. It never writes git's global configuration, not even with `--fix`.
- **`mnema export --madr <dir>` writes the decisions of the committed record as MADR files.** One file per decision, with its title, its status (a superseded decision says `superseded by ADR-<n>` and links both ways), its rationale under `## Decision Outcome` and what was turned down under `## Alternatives Considered`. Each file names the decision it was read from and says it is a reading of the signed record, not the source of truth. `mnema decision import` reads the folder back into another project with the same title, rationale and alternatives. This is a separate output from the feed: plain `mnema export` still carries the envelope and never a body, while `--madr` writes files that carry the bodies, reads only the committed tree (not the private or the global one), and refuses a folder inside the record or a file it did not write itself. It refuses to write through a symbolic link, and a folder inside `.git`. Superseded, rejected and deprecated decisions are exported but `import` skips them, an accepted one comes back `proposed`, and `superseded-by` is not relinked.
- **`mnema rules test <file>` checks the verdicts a file declares for paths against the record's rules.** The file is
  JSON, `{ "cases": [ { "path": "src/billing/invoice.ts", "expect": "refuse" } ] }`, with a path relative to the project
  root and one of `refuse`, `ask`, `governs` or `none`. The answer is the gate's own (`refuse` and `ask` from the function
  the per-edit hook asks, `governs` from the reading `why` shares), so a rule that stops covering a path, or a
  channel switched off, shows as a `MISMATCH` naming what the path met and the rules behind it, with exit 1; a file with
  no case, a path that is absolute or leaves the project, or a record the gate cannot read (which would deny every write) is refused, and `--json` is refused. It writes nothing. The word `test` after `rules` is now that verb and needs a file, so a folder named `test` is asked as `./test`. See
  [Rules that are checked against paths](docs/rules-and-the-commits-that-cite-them.md#rules-that-are-checked-against-paths).
- **`mnema why <file>` says the verdict a write there would meet, and which rule decided it.** The page and `--json` carry
  `verdict` (`refuse`, `ask`, `governs` or `none`), and the rules are listed in the order the write gate applies them
  (a refusal, then an asking, then the governing), each saying whether it `decides` (`decided` in JSON). The verdict is
  the answer of the gate's own function, the one the hook before a write and `governing_rules` ask, so a rule outranked
  or whose channel is switched off is listed as `does not decide`. A test is red when `why` and the gate disagree. When the record itself refuses the write (an altered entry, or a line this mnema cannot read), the verdict is `refuse` with the gate's own reason (`refusal`), and with `edit-rules-push` off the governing rules are said not to be handed to an agent (`notDelivered`).
- **`mnema record publish --to <remote>/<branch>` pushes the record's branch and opens its pull request.** It makes what
  `record commit` makes, on top of the remote-tracking ref you name (the destination is never deduced from HEAD), pushes that
  branch alone without force, and opens the pull request on GitHub through `gh`. It is off until `mnema switch on
  record-publish`, a switch recorded for this machine only (`--scope public` is refused, and an `on` in the committed
  tree is not read), and it refuses, before it cuts anything: a repository that sets no `user.email` of its own or sets the
  global one; a record pull request already open into the destination, found by what it changes (every file under the
  record's folder) and not by its branch's name, said to have stalled once it is open past 24 hours; `gh` absent or a remote
  that is not GitHub's, with the manual steps. A remote whose push address and read address name different repositories is refused too. A cut whose author or committer is another e-mail is never pushed. It never
  merges and no hook runs it.
- **`mnema rules --coverage` counts how many of the project's files fall under each layer of the rules, with no score.** Run with no path, it walks the files once (the walk that says what an address covers when it is recorded) and prints, in all and per top-level folder, how many are refused by a rule that refuses a write, how many ask for a person, how many are governed, and how many are under no rule. Each file counts once, under the strongest layer over it, and the count follows the gate's switches: with a layer's channel switched off its files count under the next layer, and the output says which channels are off. It prints numbers and no percentage; it names the folders left out as not hand-written, and past the walk ceiling of 50,000 files it says every count is a floor. `--json` gives the same.
- **The end-of-turn hook is wired in every host that documents one, and says what each can do.** `mnema tally` and
  `mnema corrections` take `--host` (`claude`, `vscode`, `codex`, `copilot`, `gemini`, `cursor`, `qwen`; Claude Code's
  when it is not given, and VS Code's when the transcript the payload names is in the folder VS Code keeps its own,
  since it sets no variable) and read the end of a turn in the shape the host hands it: `Stop` in Codex, Copilot CLI
  (`agentStop`, configured as `Stop`), Qwen Code and VS Code's agent, `AfterAgent` in Gemini CLI, `stop` in Cursor. The
  plugin wires them: `codex.json` and `copilot.json` at `Stop`, Gemini CLI's extension at `AfterAgent`, and
  `hooks.json` with a pair each for Cursor and Qwen Code, run only where the host says it is there, Claude Code's pair
  yielding to both. State per host, from the table of hosts: Claude Code's transcript is read, and the count, the
  journal and the corrections work; the transcript of VS Code's agent, Codex, Copilot CLI, Gemini CLI, Cursor's
  command-line agent and Qwen Code is not read yet (no reader of its format is built), so for them nothing is counted,
  no journal is kept and no proposal is recorded. Where the row says so, the hooks file carries `--reads no` and the
  handler ends before it starts `mnema` twice a turn (Gemini CLI's script does the same by a constant); run
  by hand, the verbs say it on their second stream. VS Code's agent and Qwen Code, which share Claude Code's hooks file,
  no longer have their transcripts parsed as Claude Code's.
- **`mnema words --host <host>` keeps what the person typed at the prompt and which option they chose, from a host's hooks, in a file of this machine's.** It reads the payload of the host's prompt hook (Claude Code, Codex, Copilot CLI, Gemini CLI, Qwen Code, Cursor's command-line agent, VS Code's agent, OpenCode's plugin hook) or of the hook after its question tool (Claude Code, Codex, Copilot CLI, Gemini CLI, OpenCode), appends the text as `typed` or the option label as `chosen` to `<data directory>/sessions/<project>/<session>.words.jsonl` (mode `0600`, pruned with the session journal), prints `{}` and never the words, and writes nothing to the record. A host with neither hook is told so. `personsWordsFor(session, host)` reads the entries back in order. The plugin's hooks files do not run it yet; [what the person said](docs/the-session-journal-and-compaction.md#what-the-person-said) lists each host's state.
- **A switch, `opening-core`, that changes what the opening text hands over.** Off until switched on (`mnema switch on
  opening-core`), and off is exactly the text it was. On, the decisions in the text `mnema brief --hook` prints (the one a
  session opens with and a subagent starts with) are no longer the newest ones in force: they are the decisions whose
  acceptance note says the person dictated them ("Dictated by ...", "Accepted as dictated"; a rule the person only chose
  among options an agent offered is not in it), newest first and cut at a whole rule when the host's ceiling is reached, followed by counts of what else the record holds
  (decisions in force, patterns adopted, awaiting a judgement, rules with an address) and how to pull the rest (`search`,
  `governing_rules`, `read_record`, and their shell forms). This machine's private rules are counted there and not
  listed. The file `mnema brief` prints is the same bytes with the switch on or off, and nothing is written to the record
  for it. Count the core of a record before switching it on: the core is the rules the person dictated, a part
  of the record, and an explicit pin by the person to mark others is not read yet.
- **A reader of the person's words for each host whose transcript format is documented in its source: Gemini CLI, Qwen Code and VS Code's agent mode, beside Claude Code.** One table keyed by host says which hosts have a reader, and the rest say so instead of borrowing Claude Code's shape. Each reader returns what the person typed and, where the host's source shows how an answer is stored (Claude Code and Gemini CLI), the option they chose in its question tool, marked as chosen; text the host injected, a tool's response and a compaction are not the person's. Each is held by a test whose lines are built from the host's source at a pinned commit; the state of every host is in `docs/hosts.md`. Nothing calls the readers yet.
- **The rules in force you did not accept yourself.** `mnema decision review` shows, after the proposals, each rule in force
  that an agent accepted or whose accept declared no agent, newest first, and marks each one it shows as shown to you; `q`
  stops it, and what it did not show stays on the list. ANY accept made at a terminal with no agent declared (`decision
  move accept`, `decision review`, and `mnema init` answering on its screen whether agents may accept) is marked the same
  way, so it writes a `decision.seen` too; the library (`@mnema/sdk`) marks nothing. `mnema` with nothing after it lists
  the ones that entered force since your last review or accept at a terminal and says how many older ones you have not
  been shown; before a first mark it says the total. `mnema
  show <id>` of a decision says when it was last marked shown. A mark says that your key signed at a terminal with no
  agent declared, not that a person read the rule (`docs/what-it-proves.md`).
- **A new kind, `decision.seen` v1 `{moves?}`**, in the catalog, `event-schema.json` and the published vectors (42). Its
  subject is the decision and `moves` the entry hashes of the accepts it covers, under the envelope's own rule `hashes?`,
  so both readers check it with no new rule (`FORMAT.md` section 4.1). It is written only in the private tree (outside a
  project, the global one), never by the MCP server, and refused (`SEEN_NEEDS_A_PERSON`) with an agent declared or no
  terminal. A rule accepted again on another machine, unseen by the mark, comes back to the list. A binary from 0.1.5 to
  0.1.9 reads the line past and says on its reads of this machine's record that a newer mnema wrote it; 0.1.4 and earlier
  refuse a record that holds one, which the private tree of a machine does once it ran a review, accepted a decision at a
  terminal or answered `mnema init` on its screen. The edit hook of VS Code and Cursor reads such a line past as
  `mnema` from 0.1.5 does, and still starts `mnema` where a line holds an address marker or is a version ahead of a kind it
  reads.
- **Two versions of mnema on one clone share one read cache file.** The cache (`projection.db`) is stamped with the code that
  built it, and only the newer version takes the file over; a binary of an older or the same version (a terminal and an editor
  extension, say) builds the cache in memory for that process and leaves the file alone, so it pays a replay of the record on each
  command: that replay was measured, on a record of 3,449 lines, at 0.64 to 0.84 s a `status` against 0.21 s with the cache (ADR-633).
- **A recipe to try mnema without installing it.** [Install](docs/install.md#try-it-without-installing) gives five
  `npx --yes @mnema/code@<version>` lines for a scratch repository: found the record, record a decision, accept it, read
  it back and verify. A job of CI runs the block, read from the page, against the package packed from the commit, so
  the recipe cannot stop working unnoticed.
- **`mnema upgrade --fix` removes a dead mnema MCP entry, and `mnema doctor` and `mnema upgrade` read every host's
  config file.** An entry is dead when its command (an absolute path), the script `node` runs for it, its folder, or the
  project folder it sits under in `~/.claude.json` is gone, and the system answers that it is not there (ENOENT or
  ENOTDIR). An entry is dead, verified or unknown, and verified is an allowlist: a command whose basename is `mnema` (also `mnema.cmd`/`mnema.exe` on Windows), as an absolute path or a bare name on the PATH, that resolves to an executable regular file, with every absolute argument there; or `node`/`nodejs` whose first argument is an absolute path to an existing regular file. Every other program is unknown even by an absolute path (node22, bun, deno, tsx, npx, pnpm dlx, bunx, yarn dlx). What a `mnema` wrapper script calls is not followed, and an unknown entry is never removed. Without `--fix` each dead entry is named per host and nothing changes. With it, a file in strict
  JSON (`~/.claude.json`, Gemini CLI and Qwen Code `settings.json`, Copilot CLI `mcp-config.json`, OpenCode
  `opencode.json`, Cursor `mcp.json`, VS Code `mcp.json`) is edited byte for byte after a copy of it is kept beside it;
  Codex's `config.toml`, a file with comments and the project's `opencode.json` are not edited, and the line says the
  exact table or member to delete. `doctor` now also says, per host, whether the file declares no mnema server, one,
  or more than one. See [`mnema upgrade`](docs/reference/cli/upgrade.md).
  The copy is written readable by its owner alone (0600) and is not cleaned up. A path that cannot be read, one with a `# Changelog

Notable changes to the packages in this repository are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The line before this one, the 0.x alpha published as `@felipesauer/mnema`, is deprecated on
npm and lives at [this commit](https://github.com/felipesauer/mnema/tree/ef736fc6b1f682a513f02f335ad5b7e2e338eca6),
with its own changelog.


  in it, a disk that is not mounted, a version a manager can install again (nvm, fnm, volta, asdf, pnpm, Homebrew, and the
  Windows ones) and a bare name off the PATH are unknown, never dead. A duplicate in `~/.claude.json` is cut only beside
  an entry verified to work, and the plan says which one stays; with none verified nothing is removed and it says why.
- **`mnema verify --verbose` counts the facts that name no agent** (`census [undeclared-which]`), and the second reader says
  the same number. It says no agent was declared, which does not say a person acted. A clean `verify` stays one line.

### Changed

- **A backup that finds another run on the same destination says which process holds the lock and how to clear it.** The refusal after 30 seconds now names the process that holds `<cache>.lock` and adds that, if it is not a mnema backup that is still running, you delete that file and run again. A process that still answers is never overruled, so a pid reused by an unrelated process keeps the lock until the file is deleted. Nothing is changed by the refused run.
- **The link command and `link_knowledge` say when the target is a file under a temporary folder.** A target that is an
  absolute path under `os.tmpdir()`, `/tmp`, `/var/tmp`, `$TMPDIR` or the Windows `%TEMP%` gets, after the write, "<path> is
  under a temporary folder, which a reboot or a cleanup can clear, so the link may name a file nobody can open later. Copy the
  file under the project and link that." In any tree and under any relation (a `derived-from` to a brief left in `/tmp` was
  the case that went unsaid). The edge is still written. A path under the project's own root, a relative path and an id are
  never warned about, and the text of a handoff brief is not read for paths. A file that exists is compared by where it really is, so `/tmp` and `/private/tmp` (macOS) are one place, and the project's own file is never warned about whichever way its path is spelled; a `$TMPDIR` that is `/`, the home folder or a folder holding the project is ignored.
- **A read in a linked worktree says where the record is.** A record git keeps out of its commits is not carried into a new
  worktree, and a read there said "Run `mnema init` first", which would have founded a second record. When the main
  checkout holds a `.mnema` folder, the refusal now says so and names it. `show` and the `read_record` tool, for an id
  they cannot find in a worktree, add that a record written in the main checkout and not yet committed is not there. Only a
  hint: nothing is read from the main checkout's tree.
- **A mistyped command says what it most likely meant.** `mnema decision move <id> accept` says the action goes before the id; `observe` given the topic as a word names `--topic` and `--text`; `memory` given two words says it takes one text; `decision list` also points at `mnema search --kind decision` and `mnema status`. The line after a write says the record stays on this machine when git excludes `.mnema/` and tracks nothing under it, instead of saying it reaches every clone. The MCP session log line for an identity that is not known yet no longer reads like a failure.
- **A private or global decision's label is read with its tree, and a cut search says how to reach the rest.** Each tree numbers its own decisions, so a private `ADR-78` and the public `ADR-78` read the same. Where a decision is shown to a person (`mnema status`, in force and awaiting a judgement; `show`, including the decisions it replaced or was replaced by, and the same names on a `search` hit; the heading of `mnema decision review`) the label of one held outside the public tree now ends in its tree, `ADR-78 (private)` or `ADR-78 (global)`. The public label is unchanged, nothing stored or signed changes, a label is accepted as before, and the line a `decision` write or move prints keeps its shape, `Recorded decision ADR-78 (<id>)`. In the JSON of the MCP's `bootstrap` and of the decisions a record names, one outside the public tree carries `scope`, and a public one carries none. When `mnema search` finds more records than it shows, a line under the header says how many matched: below the ceiling it points at `--limit` (up to 200), and at the ceiling of 200 it points at a window of dates (`--from` and `--to`), since there is no offset.
- **An act with no agent on it is read as "no agent declared", not as "a person".** The command line writes no `which`
  whenever none was named, and a person at a terminal, a script and a hook leave the same envelope, so `show`, `brief`,
  `status`, the console, the record page, the provenance of a pattern and the refusal of a second accept now say
  `no agent declared`. No signed byte changes: records written before read the same way from this release.
- **An agent's accept rests on the person's words, or it waits for the person.** In Claude Code with the plugin, an
  `accept` by an agent (the `decision_transition` tool, and `mnema decision move accept <id> --which <agent>`) stands
  when its note quotes, between double quotes, words the person typed in the session or an option the person chose in a
  question; otherwise it is refused with `ACCEPT_NEEDS_THE_PERSONS_WORDS`, nothing is written and the decision stays
  `proposed` for `mnema decision review`. The reply says which it found, typed words or a chosen option. The check
  reads the host's transcript, whose path a `SessionStart` hook now leaves beside the session journal (a path, never a
  word; `mnema tally` answers that event with `{}`); other hosts, a session with no path left, and an accept with no
  agent declared are as before and say the words were not checked. It proves the words are in the transcript, not that
  a person typed them. An agent with a shell can open the MCP server on its own, and an accept through it passes marked
  "words not checked": the gate is a record of what was checked, not a lock against an agent with a shell. A quoted passage counts only with 20 characters or more after folding and when it is not pure
  assent ("yes", "sim, pode", "go ahead"), so a short option label does not count on its own. The mark "(Recommended)" is taken off an option label before it is measured. The check keeps what it knows of each host in
  one table, a row for every host (names folded for case and separators, the session id variable, whether the words
  can be read): only Claude Code reads today, and the rest pass as "words not checked" until a format is proved. At the command line the environment is believed over
  the declared name: where the session variable of a host whose words are read is set, the person's words are checked against
  that session whatever `--which` says. A session variable that points at no conversation is refused there too. The command with
  `--which` naming Claude Code in any spelling and no `CLAUDE_CODE_SESSION_ID` is refused as well, and writes nothing. See [Recording decisions](docs/recording-decisions.md).
  The block of standing instructions that `mnema instructions` writes into `AGENTS.md` and the host rules files says it
  too, and is now version v6; a v5 block is the product's to replace and is updated, not read as an edit.
- **`mnema backup verify` now fails for a copy whose manifest does not read.** A `mnema-backup.json` that is there and is
  not JSON, is not an object with a list of files, or lists an entry with no path and size used to be passed over without a
  word, and the copy could verify; the command now names the file, says the copy is not sound and exits non-zero (and
  `--json` carries the new `manifest` field, `whole`, `absent` or `unreadable`, in each tree's reading). A copy with no
  manifest at all still passes, and now says so. `mnema backup restore` refuses such a copy too, with nothing written back, and `mnema backup status` says that the manifest
  does not read instead of passing over it. A manifest the disk refuses (EACCES, a folder in its place) counts as unreadable. See [the backup reference](docs/reference/cli/backup.md).
- **`user-corrections` is on until it is switched off.** It began off, on the premise that the one reader of a conversation's words had
  to be asked for; nobody asked, and in one day the person had to say four times that a rule go to the record. A project that never
  touched the switch now has the `Stop` hook record, as `proposed` decisions in this machine's private tree, the openings that correct
  the agent and the answers to its questions. Nothing leaves the private tree and no model is called. `mnema switch off user-corrections`
  stops it and the record of the switch is read first, so a tree that switched it off never has its transcript read. `mnema init` and
  `mnema` with no argument name only `edit-first-write-gate` as off. Where `dictated-rule` is switched off the reader also records,
  as a proposal titled `Rule: ...`, a message that is an instruction to keep (the shapes `mnema dictated` reads); while it is on, that
  sentence is left to the hook and is not also a proposal, and the rest of the message is still read for a correction (ADR-546, ADR-605).
- **`mnema init` says what was given to it, not who gave it.** The note of its first decision, and the reason of the switch
  it turns off, read `--accepts no was given to mnema init when the project was founded` (or `"..." was chosen on the
  screen of mnema init`) instead of `The person gave --accepts no`. Notes already written are not rewritten. The line `init` prints says the same (`Recorded ADR-1: agents may not accept what you choose (--accepts no was given to mnema init).`) in place of `accepted as yours`.
- **The opening text and `mnema status` say how many of the rules in force an agent accepted and how many had no agent declared.** The
  header of the decisions in force now carries the two counts and names the identity that accepted most of them once; each rule
  line ends with the day it was accepted and `agent` or `no agent declared`, and names an identity (with its unconfirmed mark) only when it
  is another than the header's, where it used to repeat `accepted by mnid:... (agent claude-code)` on every line. On this
  repository's own record the same text is 13,496 characters shorter (214,724 to 201,228), and the hook's copy fits two more
  rules inside its ceiling. `mnema status` prints the two counts (by an agent, with no agent declared), of every rule in force, above its list. An accepting act is an
  agent's when its envelope carries a `which`, and "no agent declared" otherwise, never a person's, since the record cannot tell who typed what an agent ran; nothing new is recorded. The `rules` and `status` JSON
  carry the day of the acceptance beside each rule in force (`acceptance.day`).
- **Small phrases and refusals say what to type instead, or what was left undone.**
  - `mnema brief --hook --host claude-code` (and `recall`) says Claude Code's own form is `--hook` without `--host`.
  - `mnema search` given several unquoted words says to quote them as one term; `task move` given the id before the
    action says the action goes first (as `decision move` already did).
  - `--from` after `--to` is refused on `search`, `audit accountability` and `export` and on the `search` and
    `audit_accountability` tools (code `INVALID_WINDOW`), naming both ends; a window that holds nothing answers
    "Nothing recorded in this window." where `search` used to say "Nothing recorded here yet."
  - `mnema init` says git ignores `.mnema/` (and that no clone gets it) where it does, instead of "Commit `.mnema/`",
    and says a plain `git pull` was not set up where it was not asked for, with the two commands that cover it.
  - `mnema switch on <channel>` prints that channel's own effect, one sentence for each channel, where most printed
    "it hands the record over as it did before".
  - `mnema show <task> --full` prints every note about the task whole, with no cut at eight; plain `show` now says so
    under the list of notes.
  - A handoff whose brief is nothing but the path of a file under a temporary folder says, after recording it, that a
    reboot or a cleanup can clear the file (`task handoff` and `record_handoff`). The handoff is recorded all the
    same, and a brief that is prose is not read for paths.
  - A decision of the private or the global tree is read as `ADR-<n> (private)` or `ADR-<n> (global)` in the opening
    text and in the compaction sentence, as it is everywhere else; the opening text used to say `private ADR-<n>`, and
    the compaction sentence labelled a decision with its tree only when another tree held the same number.
  - The tools no longer offer to address a decision at a path this connection looked at inside another agent's
    worktree (`.claude/worktrees/<name>/`), which is a copy of another branch.
- **The check that refuses a write over an altered entry asks the cache the tree keeps, as a warm read does.** An entry
  rewritten to the same size with its modification time put back is not seen by it (see the entry on arming every
  invocation).
- **The refusal of a write over an altered entry is armed for every invocation, not for a list of verbs.** The door
  stands at the writer, so an invocation that opens none is still never asked; one that opens a writer for an option
  (`mnema doctor --fix private-tree`) is asked without being named anywhere. `what-it-proves.md` now says the refusal
  asks the tree's cache, so an entry rewritten to the same size with its modification time put back is not seen by it
  until the next read, which that write has made cold, or `verify` says it.
- **The first write after an upgrade usually founds a tail.** A tail no mark of the worktree speaks of (written before marks were kept) is asked of the base branch once, and as the end of such a tail is usually not pushed, the first write after an upgrade usually founds a tail. The write is not refused and nothing in the record changes.
- **The MCP server reads the host's session id from the table of hosts, not from Claude Code's variable alone.** The goal of a run
  (from the session journal) and its outcome now also work in GitHub Copilot CLI, which leaves `COPILOT_AGENT_SESSION_ID` in the
  server's environment (that its value is the session folder name the hook payloads give is not verified). Codex, Gemini CLI, Qwen Code,
  OpenCode and VS Code are still without one: `CODEX_THREAD_ID` and `GEMINI_SESSION_ID` were added to the host contract's list, and
  they are read the day a run of the host shows them.
- **A hook's text ceiling that was never measured is said to be assumed.** For Copilot CLI, Gemini CLI, OpenCode, Qwen Code and VS Code
  the opening stays cut at Claude Code's 10,000 characters, and its closing paragraph now says that the number is Claude Code's, assumed
  for that host. The `--host` of `mnema brief --hook` and of `mnema recall --hook` takes those hosts, and the Copilot CLI, Gemini CLI and
  OpenCode hooks name theirs. Qwen Code and VS Code share Claude Code's hooks file, so their opening is cut at the same assumed ceiling without saying so; the host table says it.
- **The test suite clears the session variables of the hosts before any test.** Run from inside an agent's session
  (`CLAUDE_CODE_SESSION_ID` set), the suite no longer reads the person's words at the accept gate and its spawned processes
  inherit a clean environment, as on the CI. A guard fails when a host session variable named in the host table is not cleared.
- **`mnema status` and the opening context list the task in progress first.** The live work used to be ordered by when each
  task last moved, so a task being worked on, if it was older than twenty newer drafts, was left out of the list. A task
  IN_PROGRESS now leads, the others follow freshest first, and the cut keeps it. When the list is cut, `status` heads it `N of M live task(s), in progress first`: with more tasks in progress than the cut keeps, the rest, and some of those, are left out. `status`, the `bootstrap` tool and the
  hook's opening are one list, so they agree.
- **What the dispatch hook records names the orchestrator.** The task the dispatch hook opens, its moves, and the handoff and brief it records carry `which: orchestrator` where they carried none.

### Fixed

- **A write is no longer refused `STALE_ANCHOR` because the kept projection lagged the record.** Where a command holds
  no roster of its own, a refusal is now confirmed by reading the chain (the source `verify` reads) before it is given:
  the write is refused only if the chain also does not count the key. Seen as eight simultaneous first writes of one
  new key, one of which was refused while the record already counted its key. The check costs something only where a
  write was about to be refused.
- **`mnema witness sigstore-check --message-dir` refuses, in one line, a folder below a file or below a link that points
  nowhere.** Both threw a raw error (`ENOTDIR`, `ENOENT`) from the check of where the messages go; nothing was written
  either way, and now the refusal names the path and says why.
- **A local anchor that is a symbolic link is now said by `status`, `search` and `brief`, and is not read.** `verify` has
  always refused a link at any entry of `keys/` (`LINKED ENTRY`), but with `keys/<fingerprint>.anchor` a link the three
  answered with no word that a part of the record was refused, and read the anchor through it: the identity `status` names
  came from wherever the link pointed. They name it on the first line as they name a linked segment
  (`a symbolic link (keys/<name>)`, with the way out), and the anchor reads as absent, as a dangling one does, so the
  identity is the one the record proves or the key derives. Only `*.anchor` files; what `verify` accepts, the format and
  how a write refuses are unchanged.
- **In a repository kept in the `reftable` format, a write no longer asks git for the branch at every append.** The `HEAD` file of such a
  repository names no branch, so git was asked (`git symbolic-ref`) for each line a write appended. The answer is now kept for the state
  of the worktree's `reftable/tables.list` and asked again as soon as that list changes, as it does when a branch is switched; a git that
  does not answer is not kept. No event, field, check or vector differs, and the second reader needs nothing.
- **`--from` and `--to` are read as the date or timestamp they claim to be, and refused when they are not.** `mnema search`,
  `mnema audit accountability` and `mnema export`, and the `search` and `audit_accountability` tools of the MCP server,
  compared the bound as text, so `--to garbage` or `--to 2026-13-45` let every record through and looked like an answer.
  A bound is now a date (`2026-11-21`, read as UTC: `--from` is the start of that day and `--to` its last millisecond, so
  `--to 2026-11-21` includes the 21st) or a timestamp that ends in `Z` or an offset (`2026-11-21T10:30:00-03:00`, seconds
  and fraction optional). Anything else, an impossible date included, is refused in one line that names the flag (the
  tools refuse with the code `INVALID_WINDOW`). A date given to `--to` used to leave the whole of that day out.
- **A key a tool does not take is refused by every MCP tool, not dropped.** `search` called with `query` for `term` was served
  as a search with no term (the newest twenty records and a large total), because the server dropped the key its input did not
  name; the same held for every one of the 27 tools. Now each tool refuses it with `Refused (UNKNOWN_INPUT_KEY)`, names the
  key and the keys the tool does take, and runs nothing, so nothing is written, and on a tool that writes the reply says the
  fact was not recorded. The schema each tool serves says `additionalProperties: false`, so a host knows before it sends.
  A host that sent an extra key and was served is refused now: drop the key. The tool definitions a host sends weigh more
  (Claude Code and Gemini CLI 1,043 bytes, Copilot CLI 1,138, OpenCode 260; Claude Code now 51,981 bytes, 11,833 tokens). A test calls every tool the
  server serves with one unknown key and is red on any that does not refuse it.
- **Recording the anchor no longer writes through a symbolic link.** A link at `keys/<fingerprint>.anchor` made a key restore write
  the anchor into whatever the link points at, outside the record; and a link to nothing there was read as no anchor, so a founding
  wrote through it too. Both now refuse, with the words a write of the record uses (`RECORD_LINKED`), before anything is written; a
  restore says nothing was restored.
- **A link that appears while a Sigstore sign-in is open, or in a folder on the way to a file `record pull` puts back, is not followed.** `mnema witness sigstore` looks again at where each bundle is filed right before the checkpoint goes to Rekor, so a link that came during the sign-in stops that checkpoint instead of leaving an entry in the public log whose bundle could not be filed. `mnema record pull` checks every folder from the repository's top to the file it writes back, not only the file, and keeps aside what it will not write through, as it already did for a link at the file.

Changed

- **The backup is declared member by member.** `backup setup`, `run`, `verify`, `restore` and `hook` write outside the record (`verify`, over a git destination, clones or fetches its cache in the data directory and reaches the network, and now says so on its last lines), so the session (`mnema repl`) no longer offers them as reads; only `backup status` is still run there.
- **`mnema doctor` says when an entry of the record was altered after it was written.** Until now it exited 0 and said nothing of the line while every write was refused. The finding names the entry, the tree and the way out, and it replays the tails in memory: doctor still writes nothing.
- **More writes no longer go through a symbolic link.** A link at the public key another member's enrollment materializes
  (`keys/<fingerprint>.pub`), at a witness file (`tails/<tail>/witness/<checkpoint>.ots`, `.blocks` or `.sigstore.json`), at the checkout's migration mark (`migrated/<fingerprint>`) or at the key root's own
  `.gitignore` made the write land wherever the link pointed (a link to nothing was created at its target). Each is now refused
  by name, with `RECORD_LINKED`, before anything is written. The two logs of the data directory, the diagnostic log and the
  count of tool calls, do the same without ever failing the call: a log that is a link is skipped, and the words say so once
  (after an internal error, and on the MCP server's error stream), with nothing written and nothing the link points at opened.
  A stamp, a Sigstore signature and a return visit ask about the link before anything is sent, so a link at the file costs no
  publication to a calendar or to Rekor; and `record pull` writes nothing through a symbolic link that the pull brought to the
  path of a tail file it kept aside (git carries links), leaving the file in the folder it was kept in and saying so.

## [0.1.9] - 2026-11-21

### Added

- **A git repository as the destination of a backup, and `mnema backup hook`.** `mnema backup setup` accepts a git
  remote (or the folder of a bare repository) in place of a folder. `run` keeps a clone of it in the data directory,
  commits the copy and pushes it: one more commit each run, and the destination keeps the whole history (nothing is
  squashed, amended or force-pushed; a remote that went another way is refused with nothing rewritten). `verify` and
  `restore` read the destination as they read a folder, after bringing the clone up to the remote. Every git it starts
  runs with no inherited `GIT_*` variable and `GIT_TERMINAL_PROMPT=0`, a remote written with a password (or an
  `http(s)` one written with a user) is refused so no credential is kept, and a remote is printed without its user.
  `mnema backup hook install | uninstall` adds, only when asked, a `post-commit` hook that runs the backup in the
  background (refused where `core.hooksPath` is inside the working tree; a shell hook already there gets a marked
  block, and `uninstall` takes out only what `install` put). See
  [What a backup keeps, and what it loses](docs/what-a-backup-keeps-and-what-it-loses.md).
  `status` and `verify` say how many commits of a git destination did not go up (`verify` fails while any is left), a
  divergence is refused with the way out named, and two runs never interleave in the clone.
- **`mnema backup verify` and `mnema backup restore`.** `verify` reads each copy of a project as a record, with this
  mnema's reader (it says that one reader read it, and the command that runs the second, a Python program of the source
  repository, by hand), and sets each file of the copy against the tree's: a copy that is behind
  is named, and a tree that is cut, has lost a file the copy holds, or went another way from it is a failure, with no side
  taken between a fork and a cut. `restore [--dry-run]` puts a copy back into a tree that lost files and never over a file
  the tree holds: a name taken with other bytes stays and is named, a live tail that went further wins, a tail the copy is
  not the start of refuses the whole restore, a `tailproof.json` that is there stays, `locks/`, the installation ids and
  the anchors are never restored, a copy that does not verify or that belongs to another record is refused, and nothing is
  touched while a writer holds a tail (the refusal names the process). It brings back the text and not the key: a machine
  that lost its key still founds a second identity, and the first write after a restore opens a tail of its own. See
  [What a backup keeps, and what it loses](docs/what-a-backup-keeps-and-what-it-loses.md).
- **A workflow assigns an open `good first issue` or `help wanted` issue to the outside contributor who comments a claim on it, and frees it after 14 days without a pull request.** `/take`, `/claim` and phrases such as "I'll take this" or "assign me" claim it; someone who already holds three issues is asked to finish one first, an issue someone holds is answered once as taken, and a daily run frees an assignment that went quiet. The workflow only assigns and comments, and CONTRIBUTING.md says how.
- **`mnema backup restore` asks about a copy of another record, and `--undo` puts back what it replaced.** A copy of another
  record (`--from <record>`, the copy of that record in the project's folder) was refused; it is now a question at a terminal
  (a pipe is refused, with the command for a person to run). On a yes the tree is moved to
  `<git directory>/mnema/before-restore-<UTC date>/`, with no colon in the name and never in the working tree, the copy is put
  in, and `mnema backup restore --undo` moves it back, keeping what stood there. No restore deletes that folder: it stays until the person deletes it,
  `--undo` puts back the newest, and `backup status` lists them. A project without git whose public tree lost its tails, so nothing names the record, takes
  the name from the copy's manifest and asks the same question (ADR-389, ADR-518, ADR-428).
- **`mnema` with no arguments, the first time on a machine and at a terminal, opens a tour of four pages in place of the menu, and `mnema tour` opens it again.** The pages say what the record is, what `mnema init` chooses and why, how an agent reads it, and the commands to start with. The tour only explains: it writes nothing to the record and founds no project. Its one trace is a field in `machine-state.json`, beside the file that remembers the star line, set when the tour opens; a file that cannot be read counts as seen and is never written over. Without a terminal `mnema tour` prints the same pages as text and writes nothing, and the bare name there is the summary it was. `mnema repl` does not offer `tour`.
- **A red guard says what it checks.** The guards that read the whole tree are test files marked `// @reads-the-tree`, and the log of
  one that fails says what differed but not what it is for. The comment on a pull request now shows, for each guard that failed,
  the paragraph at the top of its file that says what it checks, under a link to the file at the run's commit, and
  `pnpm check:contribution` prints the same paragraph under the path of each guard that fails in its guards step. A new guard
  with no such paragraph is red (`.github/what-a-guard-checks/`).
- **`mnema tail repair <tail>` puts back from git a line of a public tail that does not read or whose hash does not
  hold.** Until now a NUL in a committed line, or a line edited after it was written, stopped every write and left the way out to
  the person (restore the line from the history by hand). The verb takes, for each damaged line, the line at the same place in the
  same file in `HEAD` (or the revision `--from <rev>` names), and puts it back only when it reads, holds its hash, and chains to the line
  before it and, where one follows, to the line after it as the file will be left (the last line of a tail has none). It never adds, signs or deletes a line, leaves the last line when a
  crash cut it short, and touches neither `checkpoints.jsonl`, `keys/`, `tailproof.json` nor the private and the global trees; a
  conflict marker, a line that is the same bytes in the revision and does not read (a newer mnema wrote it), a revision whose line
  does not chain, and a link are each refused with nothing written. It takes the tail's lock, writes each file atomically and keeps
  the segment as it was in the repository's git directory, beside the lock, until the person deletes it. It is the one write that passes with an altered or an
  unreadable record, and it is a command of the shell only: the refusals of a write over a damaged public line (the command's, the
  edit gate's and the agent's) now name `mnema tail repair <tail>`, and keep "update mnema if a newer one wrote the line".
- **`mnema backup run` copies a project's trees into a folder.** `backup setup <folder>` says which folder keeps this project's
  backup (a machine can hold a folder per project, assigned by the name of the project's record, and no project inherits
  another's; the command says the folder keeps the text in clear and asks a person to confirm it at a terminal, and refuses without one: no flag answers for you),
  `backup run` copies, and `backup status [--json]` says where the copy is, when it was made and what is still to copy.
  A copy holds the tails up to their last complete line and the public keys, the private tree always and the public tree
  only where the project is not in git. A run is refused whole, every tree checked before the first byte of any is written, when a file it would copy holds a private key, wherever in
  the file, and at a symbolic link in a tree it copies from or in the folder it copies to; a folder inside the working
  tree, the record or the git directory is refused; a copy only grows. The private key is not copied. The command is
  on the command line only: it records nothing and is no MCP tool. See
  [Backing up a project's trees to a folder](docs/reference/cli/backup.md#backing-up-a-projects-trees-to-a-folder).
- **A pull request is told what failed.** When CI is over for a pull request, one comment, rewritten after every run, names
  the checks that failed, the verdict of why-it-went-red, the failing tests with what each said, and for lint the exact
  `pnpm exec biome check --write <files>` command with the diff it applies; a first pull request is welcomed and pointed
  at CONTRIBUTING.md. CI's last job writes the report with its read-only token, and a separate `workflow_run` workflow,
  which checks out and runs nothing of the pull request, reads it as data and comments (`.github/what-failed/`).
- **A release carries a signature.** From the next release, the GitHub release holds the five tarballs, their SHA-256 and
  a Sigstore build provenance bundle for them (`mnema-npm-packages-<version>.sigstore.json`), and the extension's `.vsix`
  has its own bundle (`mnema-<version>.vsix.sigstore.json`), made by `actions/attest` after the publish and after the
  extension is packed. `gh attestation verify <file> --repo mnema-work/mnema` checks a downloaded file against it. The
  publish job also names the npm registry in its `setup-node`, which changes nothing in how it authenticates (OIDC, no
  token).
- **`mnema backup restore` of another record's copy now works in a project outside git.** It was refused where there is no git
  directory to hold what the restore replaces. The live record is now moved to `<mnema home>/before-restore/<UTC date>/` (the mnema
  home is `~/.mnema`, or `$MNEMA_HOME` when set), with no colon in the name, and the same question at a terminal, the same mark,
  the same `--undo` and `restored-<tree>/` rule, the same listing in `backup status` and one lock for the place. No restore deletes
  a folder kept there: you remove it by hand, and `backup restore --help` and the backup page say where it is. A project in git keeps
  its place in the git directory (ADR-519, ADR-518).
- **One line at the end of `mnema init` at a terminal suggests a star on the repository.** It is shown once per machine:
  the machine remembers it in `machine-state.json`, in the directory of the global tree, outside the record. It is not
  printed without a terminal, and it is never a tool of the MCP server or a hook.
- **`verify` names what a tail directory holds that is not of the format.** A `000001.jsonl.bak`, a folder or any other entry
  beside a tail's segments, `checkpoints.jsonl`, `tailproof.json` and `witness/` is named once in the census and never read, and
  the record is neither refused nor read differently for it; `.DS_Store` and `._*` are skipped and not named. The second reader
  says the same sentence, in the same order. A folder named like a segment (`000002.jsonl/`) and a file named `witness` no longer
  bring either reader down: they are named and left alone, and so is a `000001.jsonl` with a line feed after it, which the second
  reader used to read as a second segment. A symbolic link inside a tail directory is not named here: it is refused.
- **`mnema tail repair <tail>` puts back a whole public tail from git when every line holds and its signed checkpoints do not.**
  A tail rewritten with every later link computed again, its `checkpoints.jsonl` emptied or forged, or a signed event removed,
  refused every write with no verb to mend it: the refusal said to put the tail back from the history by hand. The verb now
  takes the tail from `HEAD` (or `--from <rev>`) when that revision proves itself (its events chain from seq 0 and every
  checkpoint signature holds under the committed key, the tail's proof verifying too), what its checkpoints sign whole, the events
  committed past its last checkpoint staying as the one write's window they were unless a signed branch forks from them (signed
  work wins: they are removed, and the revision's segment is kept aside too), and keeps above it only the events a working checkpoint that holds, or
  this machine's signed note, proves; the rest is removed and said by seq, and an honest event whose link somebody computed
  again gets its link computed again as it was signed. It refuses a revision that does not hold, a revision behind what this
  machine signed, and a conflict marker in `checkpoints.jsonl`, each with nothing written. Every file it changes,
  `checkpoints.jsonl` included, is kept first beside the tail's lock, the segments are put in place before the checkpoints, and
  it still signs nothing and touches neither `keys/` nor `tailproof.json`. The refusal of a write over a public tail whose
  checkpoints do not hold now names `mnema tail repair <tail>`.
- **CONTRIBUTING.md says how an agent is used here and how review goes.** The person who opens the pull request answers for
  the change and its review; the agent field of the template is required (model and host, or `none`) and the squash commit
  carries one `Assisted-by: <model> via <host>` line from it. A person answers within 3 working days, pull requests are
  reviewed in the order they arrive and merged in the order they are ready, and a maintainer pushes only bookkeeping and
  formatting to a contributor's branch, saying so in a comment.
- **Opening an issue is held by forms, and the issue is labelled.** Blank issues are closed (questions go to Discussions, security problems to the private report), the bug report asks for the version, host, system, Node version and how mnema was installed, the feature request is a form with required fields and an area, every form applies `needs triage` and its type, and a workflow adds the `area:` label the answers name. CONTRIBUTING.md says what to do before opening an issue.
- **A line, once, when a newer mnema is installed and `mnema upgrade` has not run on the machine since.** The check
  reads one small file of the machine (`machine-state.json`, outside the record) and no project: the running version
  against the one the last finished `mnema upgrade` wrote there. At a terminal, without `--json`, outside a hook, the
  command line says it on standard error, once per machine and version; without a terminal it says nothing and marks
  nothing. The MCP server adds one note to the first reply of a connection, right after any fact about the record's
  integrity, telling the person they can run `mnema upgrade` (the agent is told never to update on its own); it is not
  in the server's instructions nor in the text a session opens with. A machine with no state file is a new
  installation: nothing is said, and the first verb a person runs there at a terminal notes the running version (see
  the entry on a machine that only uses a host's plugin); `init` and the MCP server write nothing. Nothing here touches
  the network.
- **CodeQL reads the code from a workflow of the repository.** `.github/workflows/codeql.yml` analyzes the JavaScript and
  TypeScript, the Python of the repository and the workflows, with the default query suite, on every pull request, on `main` and
  every Tuesday; its alerts are in the Security tab. It is not one of the checks a pull request must carry.
- **Four checks read what a pull request brings.** Each is a workflow under `.github/workflows/`, and none is a required check
  yet. A dependency review (GitHub's) refuses a new dependency with an advisory of moderate severity or worse, or a license
  outside the ones the repository already carries. `zizmor` reads the workflows themselves on a pull request that touches one,
  and fails on a finding; the twelve workflows now pass it, with a checkout that keeps no credential and an inline ignore, with its
  reason, where a trigger or an install is the point of the workflow. The OpenSSF Scorecard workflow runs weekly, sends its result to code
  scanning and publishes the score the README's badge shows (its action has to be allowed in the repository's settings). And a reading of what a pull request adds refuses an invisible or
  bidirectional character (U+200B to U+200F, U+202A to U+202E, U+2066 to U+2069, U+FEFF that is not a file's first character) and names
  `file:line`; a pull request from a fork that changes a workflow, a dependency, the lockfile, the npm settings or a build or
  install script also gets the label `needs security review`, which the workflow that comments on a pull request adds, since
  only it holds a token that writes for a fork (`.github/the-hidden-characters/`, `.github/what-failed/`).
- **`mnema upgrade` removes the mnema MCP server where it is declared a second time.** In your own `~/.claude.json`
  the entry goes when Claude Code reads another declaration that works here (an enabled plugin, an approved
  `.mcp.json`; never another host's file), by cutting its bytes only, after a copy of the file is kept beside it; a file the edit cannot read safely is refused with the
  reason and nothing is written. The entry of the project's committed `.mcp.json` is asked, and only beside an
  enabled plugin. Entries of other projects are not touched.
- **`mnema upgrade`, and `mnema doctor --after-update` as the same function.** After installing a newer mnema it
  applies what is mnema's own: this version's instructions block in the files that hold an earlier one, the line of the
  record's `.gitattributes` that names the merge driver, and the VS Code setting that points at a plugin folder that is
  gone. It asks before the merge driver and `merge.autoStash` and `rebase.autoStash` go into the clone's git
  configuration (without a terminal it lists the command), and says what a host keeps: an installed plugin that is
  behind. `--dry-run` shows the plan and writes nothing. It installs nothing and asks no network, and it is on the
  command line alone. A run that finished writes the version it brought things to into the machine's state file.
- **`pnpm check:contribution` is the check before a pull request.** It runs lint, build, typecheck, the guards and only the
  tests tied to the files the branch changed against its merge base with `upstream/main` (or `origin/main`, or the ref in
  `MNEMA_BASE`), with one worker and a 30 s test timeout, and says at the end that CI runs the whole suite. Because
  `--changed` stops at a package's built `dist`, a change under `packages/<name>/src` also runs every test of the packages
  that import it, and a change to the Python reader runs its `self-test` and `vectors`. It says what to fetch when the base
  is missing, and `--plan` prints the steps without running them. A `.devcontainer/devcontainer.json` gives the toolchain:
  Node at the floor, pnpm through corepack, `python3`.
- **`mnema backup restore --global` puts back the machine's global tree from its copy, and `mnema backup verify --global` reads that copy.**
  The copy is the one set up with `mnema backup setup --global <folder>` (`<folder>/global/`), read by this mnema's reader, and restored under the rules
  of a project's restore: it never overwrites a file, a live tail that went further wins, a copy tail that is not the start of the live one
  refuses the whole restore, `locks/` and the installation's id and anchor never come back, and a link or a private key refuses before the
  first byte. A copy of another machine's global tree is asked at a terminal first (the question says that every project on the machine
  reads the global tree); on a yes the live global tree is moved, never copied, to `<mnema home>/before-restore/<UTC date>/global/`, and
  `--undo --global` puts it back. Nothing kept aside is ever deleted: `mnema backup status --global` lists it, and you remove it by hand. A global restore
  never touches a project's trees, and a project's restore never touches the global tree (ADR-528, ADR-519, ADR-518).
- **`backup` copies the machine's global tree, only when asked, and a new page says what a backup keeps and what it loses.**
  `backup setup --global <folder>` gives the global tree a folder of its own (the same confirmation, at a terminal only, and it
  works outside a project), `backup run --global` copies it and only it into `<folder>/global/`, and `backup status --global [--json]`
  says how far that copy is. A project's `run` never copies the global tree, and `--global` with no folder assigned to the global
  tree is refused: nothing is taken from a project's folder, since the global tree mixes the memory of every project. The same rules
  hold for it as for a project's trees. Its `diagnostics.jsonl` and `report-state.json` are not copied. See
  [What a backup keeps, and what it loses](docs/what-a-backup-keeps-and-what-it-loses.md): what the copy holds and never holds,
  that it is not encrypted, and that the machine's signing key is not in it.
  `backup setup` now refuses a folder inside the working tree of any git repository, wherever it is run from (it only
  knew the current project's), a record name that is not 64 lowercase hexadecimal characters is refused before it becomes a
  folder, and `backup.json` is read and written under a lock, so two setups at once keep both assignments.
- **The hot path is measured every week against a budget.** A workflow starts the commands the plugin runs at every edit and
  when a session opens, against records of 1,000 and 3,000 decisions that the product writes in a sandbox, cold and warm, five
  runs each. It opens an issue (or comments on the open one) when the time on the large record is more than three times the
  small one, or when a cell is more than one and a half times the first measurement. It blocks no merge; the numbers and how to
  read them are in `.github/the-hot-path-budget/README.md`. The case that holds what a session's opening reads from the record
  now counts whole-table readings for a session that opens on three rules and on twenty-four, and they are the same.
- **A pull request that changes a golden of the surface owes a page and a changelog entry.** When the files a pull request
  changes include `cli.help.golden.txt`, the transcripts `cli.reads.golden.txt` and `cli.writes.golden.txt`, a shell
  completion golden or the init screens, they must also include a page written by hand (`docs/**/*.md` outside
  `docs/reference/`, the package README, or `plugin/README.md`) and a file under `changelog/unreleased/`. The pages generated
  under `docs/reference/` change with the help every time and do not count. The job `the page moves with the behaviour` runs
  on pull requests only, is not a required check, and names the golden and what is missing; `pnpm check:contribution` runs
  the same check as its last step. Nothing written in a pull request excuses it.
- **The release notes can thank a contributor.** An entry in `changelog/unreleased/` may carry `Contributor: <login>` on the line after its section, and `pnpm release:prepare` ends the entry in the changelog with "Thanks @login.". The front page now lists the outside contributors whose pull requests were merged, and the contributing guide opens the repository in a GitHub Codespace and says how to hand an issue to a coding agent.

### Changed

- **`mnema instructions` writes no block into a `CLAUDE.md` that imports `AGENTS.md`.** A `CLAUDE.md` with
  `@AGENTS.md` (or `@./AGENTS.md`), alone on a line or in a sentence, or a `.claude/CLAUDE.md` with `@../AGENTS.md` (an import
  is resolved from the folder of the file that holds it), outside a code span, a code fence and an HTML comment, is left as it is while `AGENTS.md` is written, since
  Claude Code reads the imported file there: it is not counted as left out, and `init`, `mnema instructions`, `--check`
  and `mnema doctor` say in one line why. A block already in it is said to be read twice and taken out by
  `mnema instructions` only on a yes at a terminal (on a no, an earlier version's block is brought up to date). `.claude/rules/mnema-instructions.md` keeps its file.
- **A formatter's requoting of the front matter is not taken for an edit.** `.github/instructions/mnema-instructions.instructions.md`
  and `.cursor/rules/mnema-instructions.mdc` are read by their front matter as keys and values (quotes and order do not
  matter) and their block by the markers, so prettier with `singleQuote: true`, which writes `applyTo: '**'`, no longer
  leaves the file reported. Another key or another value, such as an `applyTo` you changed, is still your edit and kept.
- **A read no longer stops on a line of the record it cannot read: it serves the rest and says the line first.** A line of a segment that does not parse (a merge's `<<<<<<< HEAD`, bytes overwritten, keys in another order, or a line a newer mnema wrote) used to stop `status`, `search`, `brief`, `show`, the hooks, the console and the agent's tools with a refusal, in the public tree as in the private and the global one. They now leave the line out, serve every other line, exit as the read did, and say it on the first line of the answer, in the block that names an altered entry: the tail, the file and the line, the reader's reason, and the way out. In the public tree the way out is to update mnema if a newer one wrote the line, or `mnema tail repair <tail>`, which puts it back from the repository's history; in the private and the global tree, which the repository does not keep, it is the sentence a refused write already used, without the repair. The line after the one left out breaks the chain as it did before, and the answer says that too. Nothing about the writes changed: every write is refused while such a line stands, `switch off` included, with the line named and the record as it was, and the edit gate denies. The verdict of `verify` and its sentence, the format and the second reader are as they were. The tools that audit the record (`export`, `exposure`, `antipatterns` and the agent's audit tools) read the tails themselves and still stop on such a line.
- **A session is told when the record would not answer it.** The hooks that hand a model a document (the opening, the notes,
  the subagent's start, Gemini CLI's opening and OpenCode's session start) used to open a session with nothing
  when `mnema` refused, so a session that believed it had the rules could have none. They now say it in one line:
  the first paragraph of the refusal (for a stored line the reader cannot read, with its tail named), and that the record
  was not consulted where another process holds it or the run was cut after nine seconds (the plugin's hooks also say it when `mnema --identify` is
  not answered in two seconds; the generated programs of Gemini CLI and OpenCode share nine seconds between the two verbs
  of the opening and say it once, and open a session in silence when `mnema --identify` itself does not answer).
  They stay silent with no project and with a channel switched off. A program on the `PATH` that is not `mnema` is still
  named to the session by the opening and the subagent's start, and the notes and the two generated programs stay silent
  about it. To tell the silent refusals apart from the rest, `mnema brief --hook` and `mnema recall --hook` open a refusal
  with its code alone on the first line of the error stream (`NO_PROJECT`, `SWITCHED_OFF`, `UNREADABLE_LINE`, or the code of
  the refusal itself); a refusal of usage, such as an invalid `--host`, carries none, and the hook is silent for it.
  Without `--hook` nothing changes.
- **The block `mnema instructions` writes into `AGENTS.md` and the other host files now carries one sentence about starring the repository.** It lets an agent mention once, to a person who said mnema helped, that a star helps others find it, and forbids it to star a repository itself or on the person's behalf. The block is version `v5`; a `v4` block is still replaced by `mnema instructions`. `CONTRIBUTING.md` carries the same suggestion for people who read it to contribute.
- **An act that died is finished only by the worktree that began it, and a held tail is trusted only while its note is unchanged.**
  Each worktree keeps a mark, per tail, of the act it last began (`<git dir>/mnema/<project>/public/inflight/`); the signed note an
  append writes before its line names an end that only the worktree whose mark names the entry may go on from. A writer that holds a
  tail across two acts also compares the note in the shared place, so a worktree that went on with the same tail in the meantime
  sends it to another tail instead of a fork. A mark that is lost sends the worktree to another tail, never further than before.
- **With `agent-accepts` off, an accept that declares no agent is refused outside a terminal.** Until now only an accept that named an
  agent was turned away, so a script or a host that did not declare one passed as a person. Now the command line, the MCP server and
  the library door each ask where the accept is made: standard input and standard error both a TTY on the command line and in the
  library, never through the MCP server. The refusal (`AGENT_ACCEPTS_IS_OFF`) says no agent was declared and no terminal was there, and
  no longer prints the command that would have got round it. A terminal is a heuristic for a person, not a
  proof of one, and the seat is not recorded.
  The VS Code extension runs the command with no terminal, so with the switch off its Accept button is refused too; a person accepts
  with `mnema decision review` in a terminal. `decision review`, when it is not at a terminal, no longer offers an accept line while
  the switch is off.
- **An issue that waits on another one is not assigned while that one is open, and automated accounts are thanked below the Contributors grid.** A `/take` on an issue whose body says "Starts after #N" is answered by naming #N and nothing is assigned; the daily release does not free an assignment while #N is open, and frees it once #N is closed, gone or waiting on this issue in turn. At most five blockers are read, and a `#N` in a code span or a fenced block is not one. The README grid shows people only; an account that declares itself automated is thanked on a line of its own below it.
- **Both readers refuse a symbolic link anywhere they read in a record, and read nothing behind it.** A link under `tails/`
  was the only one refused; a segment, `checkpoints.jsonl`, `tailproof.json` or an attestation under `witness/` replaced by
  a link, a key file under `keys/` that is one, and `keys/` or `tails/` themselves as links were followed by both readers,
  so a record could verify over bytes outside the repository. `mnema verify` and the second reader now list every link at
  those places before they read anything and refuse each by its path, first, in the same words: `LINKED TAIL:
  tails/<name>` for a tail that is a link, as before, and `LINKED ENTRY: <path>` for every other place, whatever the link
  points at, inside the record or out of it. A tail holding a link is not read at all and a key file that is one holds no
  key, so no byte behind a link reaches the verdict, and `mnema verify` no longer replays the record to name an agent
  when it holds a link (a segment linked to a pipe hung the command there). A record that holds no tail it could read
  says why: a link, not "there are no tails". On Windows a junction and an app execution alias are links too, in both
  readers, and any other reparse point, a OneDrive placeholder among them, is read as the file or folder it holds; a
  WSL link counts as a link to the product from Node 24.16 (libuv 1.52), not on the floor, 24.15, nor to the second reader. The record's root and the folders above it are not judged, nor `locks/` or anything else no reader
  reads. No version of mnema writes a link into a record; a version from before this one follows such a link and refuses
  nothing, but a tail that is a link, which 0.1.8 already refused (FORMAT.md section 4). The reads under `status`, the brief and the hooks are the next entry's.
- **CI pays only for what a pull request touches.** The host contract skips its jobs when no file the pull request changes is something it runs or reads, a pull request that changes only `docs/` and `changelog/` Markdown skips the test matrix (the guards always run), the build runs once and is shared by the test cells, and a Windows and macOS job cancelled with its runner is run once more by a workflow of its own.
- **The README's hosts table shows Codex by OpenAI's Blossom mark.** Codex was shown by its name alone; it now has the
  mark from OpenAI's own logo kit (the download of https://openai.com/brand/), black on a light page and white on a dark
  one, unmodified, with its source, date and sha256 in `assets/hosts/SOURCES.md`. It is shown at height 40 where every other
  host is at 20, because the file draws the mark in about half of its box and the file cannot be cropped: at 20 it read
  as a dot beside the other logos.
- **Crediting an assistant in a commit or a pull request is fine, and no check refuses it.** The job that failed a commit message or a pull request description that credited a coding assistant as co-author, and the rule on commit e-mails with it, are removed. CONTRIBUTING.md and AGENTS.md say to name the model, host and version in the field the pull request template asks for, and keep a `users.noreply.github.com` address as a privacy recommendation that nothing enforces.
- **Every command-line verb that reads the record says where a newer mnema wrote.** `recall`, `rules-file`, `timeline`, `refs`, `commits`,
  `aging`, `trailer`, `diagram`, `usage`, `site`, `export`, `audit accountability`, `audit exposure`, `audit antipatterns`, `task next`,
  `task guard` and `skill provenance` now print the sentence the other reads print (how many lines a newer mnema wrote, of which kinds,
  that this one applies none of them) on the error stream, never in `--json` or in the feed `export` writes. A guard enumerates the verbs
  the program declares as reads, runs each over a record holding such a line, inside and outside a git repository, and fails for a verb
  that neither says it nor is excused in its table with a reason. Nothing is said over a record no newer mnema wrote into.
- **Every read now checks each line's hash, and every surface says an altered line first.** A line of the record whose content was changed in the file by hand (a decision's title swapped for text that tells an agent to pipe a download into a shell, the hash it stores left alone) used to be served by every read with no word about it, and only `mnema verify` refused it. A read, cold, warm or a session catching up, now recomputes the hash of each line it serves: a line that does not hold is left out of the answer and named in the first lines of it, with the tree, the tail, the seq, the file and the line, and the answer says it was not served; the lines after it are measured against the hash it stores, so one altered line is one fact. The same goes for the private and the global tree. The fact comes first in everything: on the command line before the answer, in an MCP reply as the first block, ahead of the payload (the block of a gap or a fork moved up with it), in the document a hook hands a model, in the console and in the pull request comment of the Action. With `--json` the line is on the second stream, as it is for a gap, and the JSON stays the object the agent's tool serves. The edit gate (`mnema before-a-write` and the tool a host calls before an edit) denies a write while such a line stands, naming the tail and the line and saying to restore it from the repository's history; a gap, a fork and an unsigned event are still served and said, and the gate says none of them when it lets a write through. A write over such a record is still said and not refused. What this does not do: it does not read the signature (a line rewritten and re-chained without the key holds its hash and is served, and only `verify --require signed` sees it), and the check the hook-process hosts make before they start mnema does not recompute a hash.
- **`search`, `resume`, `rules`, `why`, the console and the agent's reads say where a newer mnema wrote.** Lines of a
  kind this mnema does not know are read past and left out of what is served, and only `status`, `brief`, `show`,
  `read_record`, `bootstrap` and `doctor` said so. Now `mnema search`, `resume`, `rules` and `why` print the same
  sentence on the error stream (never in `--json`), the console's opening panel prints it under the tree that holds the
  lines, and every read of the agent (`search`, `resume`, `focus`, `governing_rules` and the audit tools) carries it as a
  block before its payload. The reason a gate gives for refusing a write, or for holding it for a person, carries it
  too; a write that goes through is told nothing. Nothing is said, and no output changes, over a record no newer mnema
  wrote into.
- **Every write is refused while an entry of the record is altered.** An entry whose content was changed in the file by hand (the hash it stores left alone) is left out of every read and said first, and a write over it used to go on and sign a new entry on top of a record that no longer proves itself. Every write is now refused until the line is as it was written, switching a channel off included, which is a write to the same record: the command line says `Refused (ALTERED_ENTRY)`, the agent's tools answer it with the fact not recorded (and a session that ends over such an entry leaves its run open instead of signing the end of it), the SDK returns it as a refusal, and the verbs that write for a hook (the copy of a note of the host's memory among them) refuse the same way. The refusal names the tree, the tail, the file and the line, and nothing is written, the record byte for byte as it was. In the public tree the way out is to restore the line from the repository's history; in the private tree and the global one, which no repository keeps, to restore the file from a copy or to repair or remove the line, and the refusal reaches every project of the machine when the line is in the global tree, as a line that cannot be read does. The command line asks where a tree is opened for writing, and before `key request` and the three verbs of `witness` run, which act on the record without opening a writer; so what answers over such an entry is every read, the listing of `switch` and of `witness` typed bare, `inherit` without `--write`, the verbs that only touch key files, `record pull` (the way a restored line arrives), the edit gate (which has its own denial) and the agent's server itself (each tool that writes is refused at its own door). A gap and a fork are still told and never refused. The check and the append are two steps, and an alteration made between them is not seen.
- **`mnema init` at a terminal says what it chose, in fewer lines.** After the plan is agreed, the list of what was done is
  one line for each choice (the instruction files, the decision about agents accepting, the merge settings) with the command
  that changes it later, and no longer one line for each file; the file lines remain only for a file that was kept, left or
  refused. The summary says the question to ask the agent once the plugin is in (`Which mnema tools do you have?`) only for
  Claude Code and Codex, the hosts where the plugin's tools are shown reaching the model, and says the Cursor and VS Code
  steps in one line each. `Off until switched on` is one line naming `mnema switch`.
- **More credentials are replaced before a write.** The door every text field passes recognizes GitHub's fine-grained
  tokens (`github_pat_`), GitLab's tokens (`glpat-` and the other prefixes GitLab lists), Hugging Face tokens (`hf_`)
  and Stripe's webhook signing secrets (`whsec_`), and two places whatever the value looks like: the value of an
  `Authorization` header (`<SECRET:authorization-header>`) and the value written after a credential's name, such as
  `PASSWORD=`, `"api_key":`, `X-Api-Key:` on its own line, `--password` or `curl -u user:` (`<SECRET:named-credential>`).
  The whole value goes, to its closing quote or the blank after it, so no piece of a password is left beside the
  placeholder. A name is read only where text writes a key down, so a sentence that says the word, a count
  (`max_tokens`), a cursor (`next_token`), a variable, a placeholder, a path and a line of code are recorded as written.
  The reply that says what was replaced names the new classes, and `mnema audit exposure` finds them in what was
  recorded before. A title that reads as holding a credential is refused, as a name that holds a key already was, and
  the refusal names the way out: another name, or rotating the value if it was real. Over this repository's own record
  the new classes replace nothing. What a value under a credential's name is still read as, and so recorded as
  written, is stated there too: a passphrase of several words with no quotes, a slug of small letters without digits,
  a plain path or address (a webhook URL among them), a value of three digits or fewer, a key of several lines
  without its `BEGIN` line, a short word with a digit or two after a colon and followed by more words (`Hunter2`), and
  7 to 10 hex digits under a token's, a key's or a secret's name, read as an id. A name is not refused for the first
  word after a colon that only looks drawn at random (`Token: Base64Url encoding`); a body still has it replaced. The
  list is in
  [Recording decisions](docs/recording-decisions.md#what-goes-into-the-record).
- **The osv-scanner check ignores one advisory until 2026-12-17.** `osv-scanner.toml` ignores GHSA-fc5q-39xc-vjpf (a ReDoS in
  picomatch, every version up to 4.0.7, no patched release), with its reason beside it: picomatch is reached only by development
  tooling (vite and fdir), and the published `@mnema/code` ships `string-width` alone. After that date the check accuses it again.
- **Every read checks the signed checkpoints, and only what a signature proves governs** (ADR-557 to ADR-562). A read
  folds each tail's `checkpoints.jsonl` over its events: the root and the link of every line, and the signature of the
  last line of each tail, which binds every earlier one (every signature when anything fails, to name the first). The
  events a holding checkpoint covers are proven, and so are the events this machine's signed note in `locks/` vouches
  for (a write whose checkpoint did not land, the act in progress). The projection holds proven events only, so the
  edit gate, the switches, the roster and every read that opens the record decide on them alone, and so does the gate
  of a move: an event no signature proves neither refuses an accept nor lets a supersede name its successor.
  - A run a checkpoint does not hold over (a rewrite re-chained under its checkpoints, a root or a signature replaced,
    a checkpoint signed by a key the record does not hold), a signed event that is gone, checkpoints this machine
    signed that are no longer in the file, and unsigned events beyond one write's window (more than 64, not at the
    tail's end, or a tail with events and no checkpoint that verifies) are left out of every answer and said first,
    `issue [T2/T4] ...; these entries were not served`; the gate denies and every write is refused while one stands,
    with the way out (in the public tree, `mnema tail repair <tail>` puts the tail back from the history; for a tail with no
    checkpoint, one more write on the machine that wrote it signs one, then commit it).
  - One write's window at the end of a tail (at most 64 events above the last checkpoint) is served and said last,
    `recorded and not yet signed`, and governs nothing until a checkpoint covers it; nothing denies over it.
  - A catch-up takes only what new checkpoint lines prove, each signature checked; anything else replays the record.
  - What a read does not ask, and `verify` does, is in [What it proves](docs/what-it-proves.md).
- **Reference rows can show a record's state and title when the node carries them.** The title stays on one line, and rows with neither field keep their original bytes. The ordinary reference walk does not fill these fields yet. Thanks @dh1011.
- **A search of several words that finds nothing now says every word must match.** Under "Nothing recorded matching …" it adds "Every word has to be in the same record: try fewer words.", so an empty answer no longer reads as nothing recorded on the subject when dropping a word would have found it. Thanks @fkolo.
- **`mnema search --scope all` is accepted** as the same as leaving `--scope` out, and the flag's help says so. Other `--scope` consumers keep refusing `all`. Thanks @prascli.
- **`mnema audit exposure`, `audit antipatterns`, `export` and `site` read the tails once.** The sentence about lines a newer mnema wrote used to cost them a second replay of the same tails; it is now taken from the reading they already make, so each is faster (`audit exposure` took about half the time on a record of this repository's size) and prints the same bytes.
- **The dependencies the package bundles moved up.** `string-width` 9.0.0 (the one dependency `@mnema/code` declares), `@sigstore/bundle` 5.0.1, `@sigstore/verify` 4.1.3 and `commander` 15.1; the notices of the package say so.
- **The claim workflow reads more claims and answers the ones it cannot read.** "Claiming this", "I'm working on this", "I'll take it", "assign me" and the like assign a free `good first issue` or `help wanted` issue to a contributor as `/take` does, a comment that sounds like a claim but matches nothing gets one reply that says to write `/take`, and the daily run assigns the author of an open pull request that closes a free issue and frees a hand assignment of an outside contributor after 14 days without a pull request, as it does its own. An outside pull request that waits on its author after a maintainer requested changes, or asked the author by name in a comment, gets one reminder after 7 days and one note after 14 days; the workflow only comments.
- **The counts the guards keep per file restate themselves.** The ledgers of import clauses per file and of the commands
  each page hands over (three of them) fail, when a count moved, with the line to change and the number to write, and
  `pnpm vitest run <the guard's file> -u` rewrites those numbers in place. A file with no line and a line with no file
  still fail: a person lists those on purpose.
- **The em dash rule is lifted from the repository.** The check "the pull request text" and the guard that refused
  U+2014 in every text file are removed, with their pages and the rows that named them; CONTRIBUTING.md and AGENTS.md no
  longer state the rule.
- **The notice of an update not yet applied reaches a machine that only uses a host's plugin.** The first verb a person
  runs at a terminal on a machine with no state file (not `init`, `mnema mcp` or `mnema upgrade`, and not under
  `--json`, in a hook or in a pipe) notes the running version in `machine-state.json` as the one applied, so an update
  installed later is told the next time. `init` and the MCP server still leave the home as it was found.
- **The hooks that answer the host in JSON say a record that did not answer.** After a write, after a question to the
  person, after the agent tool, after a compaction, at the end of a response and at the end of a subagent, a refusal of
  the record (a line it cannot read), a record held by another process and a run cut by its time (nine seconds for the verbs of Claude Code's hooks and of Copilot CLI's `choice-settled`, ten for the gate of Codex and Qwen Code, six for Copilot CLI's hook after a write, Gemini CLI and OpenCode) were silence;
  they are now one line inside the reply: that the record was not handed over, or was not consulted. It goes in the
  field the host reads as context (`additionalContext`; the flat one in Copilot CLI; `AfterTool` in Gemini CLI; the
  result of the call in OpenCode), never outside the JSON and never as a decision that sends the agent back to work.
  At the end of a response and of a subagent, whose context field would send the agent back to work, it goes in the
  `systemMessage`; at the end of a session it is not said. The gate that lets a write through because the record did
  not answer, where no rule that refuses it or asks for a person addresses the path, says it beside the write in Codex
  and Qwen Code, and in Copilot CLI and Gemini CLI in the hook that follows the same write, which asks the record itself (it says a record another process holds, a line it cannot read and a run cut by its time, and is silent when no `node` takes `mnema`, when `mnema` exits non-zero with no code and when what it printed is not a reply), and in OpenCode in the result of the call; VS
  Code and Cursor's agent have no such hook here, and Claude Code's gate is a call the host makes itself, so a write it
  lets through for want of an answer passes with nothing for the model there (the hook after a write says a record that did not answer
  only for the files it reads). What the gate refuses, and the words of the refusal, are as before. The hooks set `MNEMA_FOR_A_HOOK=1` for the verbs they run (`after-a-write`,
  `beside-a-write`, `before-a-write`, `settled`, `tally`, `corrections`, `handback` and `dispatched`), and a refusal then opens
  with its code alone on the first line of the error stream, as `brief` and `recall` do under `--hook`; a person typing
  a verb sets nothing and reads what they read before.
- **The mirror of what a session hands to other agents records only this project's work, and names a brief only when the prompt points at one.** A dispatch whose prompt cites places that exist (a file or a folder, of any extension: an absolute path, `~/`, `./` or `../`), one in another repository and none in this project, is no longer recorded: the second stream says so and the session task's closing note counts it. A place in no repository (a scratch folder) says nothing either way, and only the first twelve places a prompt cites are looked at. The brief names a file only when a word such as `read`, `see`, `follow` or `leia` points at it and it is not in another repository (a file that is only mentioned, like `CHANGELOG.md`, is not named), and the id of a task, decision or pattern of this project that the prompt cites becomes `Brief in the record: <id>` with no pointing word needed. The prompt itself is still never recorded.
- **`npm i -g @mnema/code` installs 5 packages, not 145.** The published manifest declares only what the bundle imports
  at run time, `string-width`; the other twelve dependencies (the four sibling packages included) are
  `devDependencies`, because the bundle carries their code. The tarball holds `dist/bundle/` (the stack index now sits
  in `dist/bundle/stack-index/`), the notices and the manifest, and its `exports` name only `package.json`. If you
  imported `@mnema/code` or `@mnema/code/library` from npm, that import now fails with "not exported": the library
  is not a published surface, and the workspace's own `exports` are unchanged for the packages that build against it
  here. The packed-install check and the Windows and macOS smoke now install `@mnema/code` alone and fail above five
  packages.
- **The pages now describe what changed since 0.1.8.** Documentation only, no behaviour changes: the help of the hook verbs
  says that a refusal opens with its code alone under `MNEMA_FOR_A_HOOK=1`, and of `corrections` and `tally` what counts as
  the person's line; the backup pages say that a copy of another record is asked and undone and that a git remote is a
  destination; the pages on `verify`, `doctor`, `recall`, the glossary and the install page say what a symbolic link in the
  record does, what `doctor` lists, what the last-session section cites, what a write after a branch switch leaves, and how to
  check a release's Sigstore bundles.
- **The marketplace lists both plugins from the `release` branch, and `mnema doctor` says whether the installed plugin's files are the released ones.**
  The branch is moved to each release's tag by the release workflow, with a deploy key only that job can read, and by a push that
  is refused unless it is a fast-forward; the entries of `.claude-plugin/marketplace.json` are now of the `git-subdir` form with
  `ref: release`. A plugin installed from the folder of `main` is updated with the commands in
  [Install](docs/install.md#if-you-already-had-the-marketplace), measured on Claude Code, Codex and Copilot CLI. `doctor` hashes the
  folder Claude Code installed the plugin in (a line ending is not a difference) against the digest the build wrote into the binary,
  and says "the ones released with this binary" or "the label but other content"; it says nothing where the binary is not the
  bundle. A copy of `plugin/opencode/mnema.js` and the Gemini and Qwen checkouts in the Hosts page are now of a release tag, not `main`.
- **The property tests spell their seed once, in a setup file every configuration loads, and `exitCodeOf` is pinned to rank a broken ruler above a passed run.** Two small test changes, no change to the product. Thanks @tylrcc.
- **`status`, `brief`, the hooks, the edit gate and the server's tools name a symbolic link in a record, serve the rest, and open nothing it points at.** Until now only `verify` did: a segment, `checkpoints.jsonl`, `tailproof.json`, a key file or a witness file replaced by a link was followed by every other read, so the bytes of a file outside the repository could be served as the record, and a tail that was a link vanished from them in silence. A segment or a tail that is a link is now left out of the reads that serve the record, and each says where it is (`tails/<tail>/000001.jsonl is a symbolic link, and a record is read from its own files and directories: ...`) with the way out, which is to replace the link with the folder or file it points to. They say it first, as they say a line they cannot read (see the entry on a line that does not read); a link at `checkpoints.jsonl`, `tailproof.json`, a key file or a witness file is not among the parts these reads leave out, and `verify` is what fails on it. A write is refused (the file the link points at is not touched), and the edit gate denies. The readers the command hooks of Cursor, Qwen Code, Gemini CLI and OpenCode run before `mnema` doubt a link too, found by `lstat` and never opened, so the verb runs and denies the write instead of the hook letting it through, and a link to a pipe hangs neither them nor a command. A cache that remembers a segment is not believed over one that became a link. The record's root and the folders above it are not judged.
- **The suite runs in three shards per Node.** CI used to run the whole suite in one job per Node, 11 to 14 minutes of which
  the pull request waited. Each Node now runs it as three shards at the same time (`test (node 24.15.0, shard 1/3)` and the
  other eight), lint and the type-check run once in `lint + typecheck` instead of once per Node, and the coverage of the three
  shards on Node 24 is merged in `the coverage gate`, which checks the same thresholds against the figures of the whole
  suite. A guard fails if the matrix and the steps disagree on the number of shards, or if the merge does not wait for them
  and count their blobs.
- **The write that founds a tail signs a checkpoint over what it founded before the act goes on.** A process killed later in a new
  tail's first act, after its writes and before the checkpoint that ends the act, left a tail with events and no checkpoint, which a
  clone withholds and which denies there until the next write of its key; now a clone reads the founding as proven and the act's later
  writes as the one write's window, served and governing nothing. Only a crash inside the founding write itself, between its lines and
  its checkpoint, still leaves a tail with no checkpoint. An act that founds a tail and writes nothing more signs nothing more at its
  end; one that goes on signs one checkpoint more. The checkpoint, its format and its signature are the ones the writer always signed,
  a tail that already holds events is written as before, and the second reader needs nothing.
- **The notice of events recorded and not yet signed says what they cost.** While such a window stands a catch-up cannot take only
  the new lines, so every session reads the whole record again (on a 503-event record, `mnema status` took 0.33 s without the
  window and 0.77 s with it, on a loaded machine); a window nobody signs makes that permanent. The line now says so, and says how it
  ends: the tail's owner writes once (and commits), or, in the public tree, `mnema tail repair <tail>` puts the tail back from the
  repository's history. What is proven, and what the gate decides, did not change.
- **What an earlier mnema kept in the record's own `keys/` and `locks/` is moved at the first write.** Once per key and checkout, the
  id and the notes of the key's tails go to the new places, under the earlier lock and then the new one, the id last: an interruption
  leaves a write that finishes the move, never a fork. Where the two places hold different notes of one tail, the tail is retired
  (no write goes on with it, and a new one is opened), and a note or an id an earlier mnema writes in the record again afterwards
  is left where it is. A checkout that an earlier mnema still writes holds one tail more, for as long as it writes, and `verify`
  accepts it as it accepts any tail. One window stays: after the move this mnema writes a tail only under the new lock and the earlier
  one only under its own, so an earlier mnema process that opened its writer before the upgrade and makes a second act in the same
  process, at the very moment this one writes the same tail, can start from the same end and fork it. Restarting the host after
  updating closes it.
- **A write inside a repository is refused where the notes cannot be kept, and the note naming each line is made certain first.**
  The note an append writes before its line is synced and read back; where that fails, the write is refused with
  `INTENT_NOT_KEPT` and nothing is written. A git directory that lies inside the working tree, and a place under `.git` that
  cannot be written, are refused by name with `MACHINERY_UNAVAILABLE`, and a worktree whose git directory is gone is not given
  one again. The refusal to write through a symbolic link follows the lock and the notes to their new place. Each write in a
  repository syncs the intent note and its directory, which one write in a repository did not do before.
- **A project reached through a link notes its tail where the file system says the project is**, so the folder and the link share
  one place and one lock.

### Fixed

- **A build of mnema no longer rewrites the read cache another build wrote, unless it is a newer version.** `locks/projection.db`
  is one file per tree and carries the stamp of the code that wrote it, now with the mnema version. A process whose code
  differs, such as another installed version or a checkout under development, used to replay the whole record and rewrite
  the file, and the long-lived server of the first build then replayed it back (158 MB read and 114 MB written per write in
  a measured session). Now only a newer version takes the file over (once, after an update); the same version or an older
  one, and a file that is busy or locked, builds in memory for that process and leaves the file alone. A file with no stored
  version counts as the oldest, and a suffix such as `-beta` does not order versions. The process that does not take the file pays a replay on each command and each hook of the
  command line, and once per MCP server. Deleting `locks/projection.db` is always safe. A missing or damaged file is still
  built and kept.
- **A rewrite of the record that keeps its size is no longer served from a warm cache.** An edit to a line before the last one of
  a tail's live segment, to the same size, used to leave the projection cache and a session's memory of the record where they
  were: the same unreadable line was refused by a cold read and accepted by a warm one, and a decision turned from accepted to
  rejected was reported as it had been. The cache now keeps, for the segment each tail is appending to, its size, its modification
  time and the sha256 of the bytes below what it read, and hashes only when the size or the time moved; a session replays whole
  when its last segment changed without growing, and the small index of the other projects of a workspace carries the same time.
  It does not see a rewrite that puts the modification time back on purpose, nor one inside the resolution of the filesystem's
  clock (a second on HFS+, two on FAT and exFAT): `verify` and a cold read are what read every byte.
- **A tail proof a power cut left empty or cut short is written again, and the staging notes of a killed writer are removed.** A
  `tailproof.json` that existed and did not parse was never replaced: every later write passed in silence and `verify`, in both
  readers, refused the tail for good. The next write of the tail now writes it again, to the disk like the birth, when it is empty
  or does not parse; one that parses is left as it is, whichever record it names. The files a writer stages in `locks/` before it
  renames them into place (`<tail>.head.<pid>`, `<tail>.head.sig.<pid>`, `<tail>.cited.<pid>`) stayed for good when the writer was
  killed in between; a writer holding the tail's lock now removes the ones of that tail whose pid no longer answers, and never the
  ones of another tail or of a writer that is alive.
- **A tail that lost its start is refused for the damage first.** When the segment of a tail was emptied or deleted, or the first
  segment of a tail of several was removed, the first refused write said `STALE_ANCHOR` and advised deleting `keys/<fp>.anchor`,
  which is not the damage (after it the write said `TAIL_DAMAGED`, or passed over a tail with no start and left `verify` failing).
  A write whose recorded identity no longer counts its key now asks the tail first and says `TAIL_DAMAGED`: where the tail ends
  short of what its checkpoints signed, or where it begins above seq 0. `mnema init` says the same refusal, not the anchor's.
  A tail removed whole is still refused `STALE_ANCHOR` first.
- **A `CLAUDE.md` with many unclosed HTML comments no longer slows `init`, `instructions` and `doctor`.** Whether the file imports `AGENTS.md` is read in one pass: each comment marker is looked up once, so 20,000 lines of unclosed comments take milliseconds instead of more than a second. Thanks @bfs2021.
- **A longer run of backticks no longer closes a code span early** when mnema reads whether a `CLAUDE.md` imports `AGENTS.md`: a span closes only at a run of exactly the length of its opener, so a longer run neither ends it nor counts as part of a shorter one. Thanks @jay23606.
- **A checkout that goes back and forth between two branches no longer opens a tail at every visit, and a worktree no longer opens one
  for nothing.** When the tail a worktree's hint names does not end where this machine left it, the write now goes on with another tail
  of the same key that does, before it opens one: a tail this worktree wrote itself on the branch it is on now, or whose end is already
  on the base branch (the remote's default branch as the clone last read it), and that no other worktree names as its hint. Six visits alternating between two
  branches leave two tails, not six; a worktree made after the others were merged and removed goes on with a tail they left. A tail
  whose end only some branch holds is never gone on with by another branch (another worktree's, a branch cut from the one that wrote
  it, or a detached HEAD, the tail the hint names included): a branch cut from another that the host has not merged founds a tail, so
  two branches never write one tail file past the point they share and a squash merge of one and a merge of the other on a host with
  no merge driver conflict on none. A tail no mark of the worktree speaks of (written before marks were kept) is asked of the base
  branch once, and the first write after it is marked. In a repository kept in the `reftable` format, whose `HEAD` file names no
  branch, the branch is asked of git. The questions put to the base branch take ten seconds in all; a git that does not answer in that
  time counts as no, the write opens a tail, and the sentence says the base branch did not answer. Where a repository has no remote, or no default branch
  known to it, a worktree goes on only with the tails it wrote itself. No event, field, check or vector differs, and the second reader
  needs nothing.
- **A write that opens a tail where the key already writes others says why.** `mnema: wrote to a new tail, ...` now says whether this
  repository holds no note of this machine writing any of them (a new clone, or the key on another machine), none ends here where this
  machine left it or is on the base branch, the ones that do are the hint of another worktree, or they were being written by another
  process. The first tail of a key in a record stays silent, as does a write that goes on with a tail.
- **A tail founded in a record of many tails no longer cites every other tail's head.** The first entry of a new tail used to
  name the head of every other tail, so it took about 20 KB among 300 tails and the whole record grew with the square of their
  number. A writer now cites the frontier: the heads that no other tail's head already covers, the head of every tail that holds
  the enrolment of a key, on a move or a retraction the head of every tail that holds its subject, and for the facts that add,
  remove or vouch for a key every head it has not cited directly (ADR-321, ADR-506). The same first entry takes about 660
  bytes at 101 tails and at 301, a record of 301 tails takes 14% of the bytes it took, `verify` is faster in both readers, and
  a write is within a few percent of what it was. No reader, kind or field changed: both readers verify a record written either
  way, and in a record that holds every tail the order and what a move had read are the ones citing every head gives. A clone
  missing a tail that covered another can place some informative entries by the clock; `FORMAT.md` says which and measures it.
  The writer keeps two notes more in `locks/` (what its citations cover, and what each tail cites), rebuilt from the tails when
  lost or when they do not agree with the bytes.
- **A folder or a file the disk will not open is named, not printed as the system's error.** A `tails/` folder, a tail's
  folder or a segment with no permission, and a file where `tails/` or a tail's folder belongs, used to end commands in the
  system's own message (`EACCES: permission denied, scandir ...`), inside a repository or outside one. The reads that
  serve the record (`status`, `show`, `search`, `brief`, `rules`, `why`, the bare command) now serve around the part and
  say it on the first line, as they say a line they cannot read; every write, `switch off` included, is refused naming where
  the part is and what to do, and so is a write of the agent's server. The refusal names no repair: the verb that puts a line back from git puts
  back no permission, and the private and the global tree have no history to put anything back from. A test
  runs the binary on each damage, outside and inside a repository, and is red on any name from the system's own table
  of errors.
  The same holds for the folders a write meets on its way: a `locks/` or a `keys/` folder with no permission, a file
  where `locks/` belongs, and an installation id the disk will not open or create are named by their place (`locks`,
  `keys/<name>.inst`) in every tree and in the key folder, and so is the doctor command's listing of `keys/`. A restore
  of another record over a tree whose `tails/` folder the disk will not open is refused naming the part, instead of
  reading the tree as holding no tail and putting the copy over it. The agent's server refuses a write over such a part
  with its own code, `UNREADABLE_PART`, and in words for an act that names no path.
  A part outside the record's own folder is named with where it is (the git directory's `mnema` folder inside a repository,
  the identity's keys folder in the mnema home), and `doctor` lists each such folder it cannot open as something to do,
  as a read, instead of saying all is well.
  Not covered: the audit commands (`verify`, `export`, `backup status`) refuse in one block and do not serve around the
  part.
- **A detached OpenTimestamps proof with bytes after its end is refused by both readers.** The Python reader refused a `.ots`
  with trailing bytes ("N trailing bytes after the proof"), and the TypeScript reader read the proof and ignored the rest, so
  the same file was a refusal in one and a verified witness in the other. The TypeScript reader now refuses it with the same
  words. A vector both readers run (`PROOF_WITH_A_TRAILING_BYTE_HEX`) holds them to it; the existing vectors and the proof
  format are unchanged.
- **A `mnema decision review` run with no terminal offers an accept only where an agent may make one.** With `agent-accepts`
  switched off it already left only the reject line; with the switch unreadable it still offered the accept line,
  which an agent is then refused. It now leaves only the reject line and says the switch could not be read. The pages that
  describe the VS Code extension (`docs/packages.md`, `docs/features.md`) now say that with `agent-accepts` off its Accept
  button is refused and a person accepts with `mnema decision review` in a terminal, as the extension's own README already did.
- **`git clean -fdX` no longer makes the next write open a tail.** Inside a git repository, a writer's lock and its notes of what it
  wrote last (`<tail>.lock`, `.head`, `.head.sig` and `.cited`) now live under the repository's common git directory
  (`<git common dir>/mnema/<project>/public/locks/`), where a clean of what git ignores does not reach, and each worktree keeps its
  installation id as a hint under its own git directory (`<git dir>/mnema/<project>/public/keys/`). The write after a clean goes on
  with the same tail instead of opening one, and says nothing, as it never did. What a reader of the record sees is unchanged:
  no event, no field and no check differs, and the second reader needs nothing.
- **A write the disk could not create a segment for says nothing was written.** The refusal said the part of the write that
  reached the tail "could not be cut back" when no file had been created, so nothing had reached it. `docs/what-it-proves.md`
  now says what a failed `fsync` leaves unproven: a checkpoint proves the bytes the writer saw, not that they reached the disk.
- **A write the disk fails now says whether the fact landed, and no longer reports a failure for one that did.** A full disk
  (`ENOSPC`) or an I/O error (`EIO`) used to end a write with the bare errno and exit 1 whichever file call had failed, though
  three of the four calls that can fail leave the fact on the tail: the append of its checkpoint, and the sync of the segment or of
  the checkpoint file. A caller that retried wrote the fact twice. Now, where the line was not written, the write is refused
  by name (`WRITE_NOT_LANDED`, the errno in the sentence, `isError` on the MCP tool, exit 1) and trying again is safe; where the
  line is on the tail and its checkpoint is not, the write succeeds (exit 0, no `isError`) with one line, `recorded, not yet
  signed: the next write signs it`, and the disk's error, which the next write then signs; where the checkpoint is in the file
  and only its sync failed, the line says the disk did not confirm the signature. The command line prints the line on standard
  error and the server puts it in the reply (a program that calls the library, and a hook, get it on the standard error of their own
  process, as they do the sentence for a new tail). A write of several entries that the disk tears halfway is cut back to what the
  segment held before it, so "nothing was written" is true of the file. A sync that fails after the line was written is decided by reading the end of the
  file, not by the error. It does not retry a failing disk, and a power cut or a disk that fails after reporting success is
  still for `verify` to find.
- **Refusals for a long text no longer end in `.:`.** The sentences that report a missing text or a text given from
  two places ended in a period, and the printer joins the sentence and its detail with `: `, so a person read `.:`.
  The sentence now has no final period, and the detail keeps its own. Thanks @bfs2021.
- **Relinking tails no longer writes over an altered entry.** In a directory holding tails of two records, which is
  where the verb is used, the check that refuses a write while an entry is altered saw nothing, because every reading of
  such a directory reads no tail; the relink was signed over the altered record. The check now asks the chain's own
  verification there. A test enumerates every verb, hook and agent tool declared as writing and runs each over an
  altered entry and over a line that cannot be read.
- **Four patterns that backtracked quadratically on input the product does not write are read in one pass.** The `name:` and `type:` lines of a host memory file, the e-mail shape of a Sigstore identity, the trailing slashes of a tar entry name and of the folder the two ADR scanners read now take milliseconds where the worst cases took 1.5 to 14 seconds. What each one accepts is unchanged.
- **Harness text no longer reads as something the person said.** The reading of a Claude Code transcript took a `user`
  line with no `origin` as the person's prompt, so a compaction summary, a local command (`<command-name>`,
  `<local-command-stdout>`) and `[Request interrupted by user]` were counted as a person's words: they could end a
  response in `mnema tally` and be quoted as a correction by the corrections hook. A line is now a person's only when
  the host marks it `origin.kind: human`, and a compaction summary is passed over even when it carries that mark. A slash
  command the person typed still begins a new response, but its text is never quoted as something they said. A
  transcript of an older Claude Code with no `origin` field has no line read as the person's (it fails closed).
- **With `agent-accepts` off, an agent can no longer replace a decision or switch the brake back on.** A `supersede`
  is now asked like an `accept`: refused (`AGENT_ACCEPTS_IS_OFF`) when it declares an agent, and when it declares none
  unless it is made at a terminal, through `decision supersede` and through `decision_transition` alike (before,
  an agent took a decision a person had accepted out of force by superseding it with a proposed successor, and nothing
  was in force afterwards). `mnema switch on agent-accepts` is a person's too: it is refused
  (`AGENT_ACCEPTS_NEEDS_A_PERSON`) with an agent declared and with no terminal, and `switch off` and every other channel
  stay open to anyone. `reject` is unchanged.
- **With `agent-accepts` off, an agent cannot adopt or deprecate a pattern either.** `skill_transition` (adopt and
  deprecate) and the command line's `skill move` are asked like a supersede, under the tail's lock: refused with an
  agent declared, and with none unless at a terminal. `review` and `reject` are unchanged. The tool descriptions of
  `decision_transition` and `skill_transition` say so.
- **The first write after `git init` goes on with the tail `mnema init` wrote, instead of founding a second one.** `mnema init` in a folder that is not yet a git repository writes its first entries to a tail with no mark of the branch, and a repository with no remote has no base branch to ask, so the first write after `git init` founded a second tail and left the first with only those entries. A tail that is the only one of its key in the checkout, that no mark and no note of another tail of the key on this machine speaks of, and that either no commit holds a file of or every ref that contains a commit holding one (branches, remote-tracking branches and tags) is the branch the write is on, alone, is now continued, so `mnema init`, `git init`, a commit of the record and a first write make one tail, not two, and the write marks it with the branch it is on. Everything else is as it was: a tail with a mark on another branch, one of several tails of the key, and one another branch, a remote or a tag holds too still ask the base branch, and so does a branch cut later from the one that wrote the tail. The private tree and the global one keep asking the base branch, since no repository's history holds them.
- **`mnema recall --hook` stays inside what a hook carries when the last session recorded hundreds of decisions.** The section
  on where the last session stopped named every decision it recorded on one line; on a record where one session had recorded
  about 590, the text came to 12,271 characters, over the 10,000 a hook carries, so the host replaced it with a file path
  and the session opened with no notes. The section now names the newest five and counts the rest, and the verb hands
  nothing, rather than a text above the ceiling, when even the part that is always printed would not fit, and says on the error
  stream that it did.
- **The shell blocks of the command reference pages hold no trailing comment**, so a block a reader pastes runs as pasted. The `completion` and `instructions` pages and `docs/cli-reference.md` were changed first, and four more pages followed. Thanks @mentallyunstable-lab.
- **A write no longer goes through a symbolic link in the record.** A link where the writer writes (`tails/`, the tail's own
  directory, `keys/`, `locks/`, or a segment, `checkpoints.jsonl`, `tailproof.json`, the public key, or a lock or note in
  `locks/`) used to carry the bytes to wherever it pointed while the write read as done, and a `locks/` that was a link
  received the lock, the notes and the staging files. Now the write is refused by name (`RECORD_LINKED`, the path of the link
  in the sentence, `isError` on the MCP tool, exit 1), with nothing written and nothing the link points at opened; the
  hooks' own write says it in the reason. It does not found a new tail in the link's place: the link stays, and the refusal
  says to replace it with the folder or file it points to. `init` refuses a linked `.gitignore`, `.gitattributes` or
  `.mnema/README.md` the same way. A read no longer creates its projection cache through a linked `locks/`: the cache
  stays in memory there, so the folder the link points at gains no file from a read either. A write is refused when a link stands in a place it writes, and not for a link anywhere
  else in the record, which the reads already refuse. The one gap left is a window between the question about `locks/` and the creation of the lock: a `locks/` that becomes a link in it receives the lock file, and the question under the lock refuses right after.
- **A write is refused over a tail that begins above seq 0.** With the tail's first segment file gone and the anchor still counting,
  the next write appended over the rest and left `mnema verify` failing on a seq gap. The writer now refuses it as `TAIL_DAMAGED`
  ("begins at seq N and not at seq 0"), whatever the anchor says, and leaves the tail as it was; so does a checkpoint over it. A first segment emptied, or cut inside its first line, with segments after it is the same missing start. `mnema init` and the write ask the
  files one rule: a tail that only lost the last newline of a signed line is named by both (`init` named nothing before). Checkpoints
  taken out under a whole end are still named by the writer alone, because they need the signed note of the key's last write.
- **`mnema verify` reads a tail's checkpoints before the tail, and the Action labels a pull request only from proven decisions.** A verify run beside a write no longer reports a signed fact as missing, and its output on a quiet record is unchanged. The GitHub Action names a decision a pull request cites only from events a signed checkpoint proves, as every read of the product does since 0.1.9; a decision past the last checkpoint is named by its id alone.

## [0.1.8] - 2026-11-11

### Added

- **A reference page for each command and each MCP tool.** `docs/reference/cli/` has one page per command of `mnema`,
  made from the help the command prints, and `docs/reference/mcp/` one per tool the MCP server serves, made from its
  description, parameters and annotations; [Commands](docs/reference/commands.md) and
  [MCP tools](docs/reference/mcp-tools.md) index them. The pages are generated, and a test is red when one differs
  from the help or from what the server serves.
- **`mnema verify --json` says each tree in a line.** Every tree of the reading has a `headline`: the text of the line the
  console's panel shows for it (the level clause of a tree that holds a record, `no record here` for one that does not), made
  by the same function as the panel, so the two cannot say two things; a `short`, the same verdict in plain words without the
  layer names (`verified, signed`, `verified, hash chain only: no signature was checked`, `failed: <its first issue>`); and a tree that holds lines a newer mnema wrote has
  `newerMnema`, the sentence every surface says about them. All three are fields added beside the reading, and they change neither the prose
  nor the exit code. A set (`--workspace`) carries them on the trees of each project. The VS Code extension shows them
  in its status bar tooltip.
- **The README's hosts table shows each host by its vendor's own logo file.** The files are in `assets/hosts/`, as
  published and unmodified, with a `SOURCES.md` beside them that gives each file's source, date and sha256; the table no
  longer links to a third party's redraw of a logo. Codex, whose vendor publishes no file that was found, is shown by its
  name. A line under the table names the owners of the logos and says they imply no endorsement, and a test holds that
  every image of the table is one of those files with a row and a matching hash.

### Changed

- **A handoff or an observation about an id nobody holds is refused.** The `task handoff` command, `record_handoff`,
  `observe` and `record_observation` used to record the fact about any id they were given, so a mistyped task kept a
  brief nobody could find from the task. They now refuse (`UNKNOWN_TASK` for a handoff, `UNKNOWN_RECORD` for an
  observation, `AMBIGUOUS_RECORD` where two records hold the id) and write nothing, whichever tree the write was told to
  land in. A handoff names a task: the id of a decision or a pattern is refused as `UNKNOWN_TASK` too. The command
  line looks in the trees of its own project; the tools look in every project the client
  announced. The `link` command is unchanged: it records the edge and says when it names nothing a reader can open.
- **`mnema search` and the `search` tool name the other end of a replaced decision.** A decision hit that was superseded
  carries `superseded by ADR-n: <title> (<state>) · <id>`, and one that replaced another carries `supersedes ...`,
  worded as the read of a whole record words them and read from the tree the hit is in (`(not in the trees read)` when that tree does
  not hold the other end). `--json` and the tool's result gain the optional `supersedes` and `supersededBy` on a decision
  hit, shaped as in `show`.
- **The command line says what the tool says about an address.** After "Recorded decision ADR-n (id)", the
  command that records a decision now adds, as `record_decision` does, that the decision is addressed at no path and that nothing was linked, and
  names the call that would address it: `mnema link <id> <path> --rel governs` (with `--scope private` in the private
  tree). The command has no connection and so no path it looked at: the `<path>` is left for you to fill in. Both doors
  build the lines in one function.
- **The command reference is split into guides and the page of each command, and the docs are grouped as Get started,
  Learn, Reference and Project.** The long sections of `docs/cli-reference.md` moved: nine guides
  ([recording decisions](docs/recording-decisions.md), [rules and the commits that cite them](docs/rules-and-the-commits-that-cite-them.md),
  [committing the record](docs/committing-the-record.md), [a second machine and your key](docs/a-second-machine-and-your-key.md),
  [a record that inherits another](docs/a-record-inheriting-another.md),
  [importing the decisions you already wrote](docs/importing-the-decisions-you-already-wrote.md),
  [switching off what is handed to a model](docs/switching-off-what-is-handed-to-a-model.md),
  [the session journal and compaction](docs/the-session-journal-and-compaction.md) and
  [the MCP server](docs/as-an-mcp-server.md)); what belongs to one command is on that command's page under
  [Commands](docs/reference/commands.md); and the long form of what the record proves is the end of
  [What it proves](docs/what-it-proves.md). [The command reference](docs/cli-reference.md) stays as the index, with the
  tour of the command line and the exit codes, and keeps a heading, with a link to where its text went, for each anchor
  a page already cites. The "Docs" block of the front page lists the pages in the four groups.
- **The hook before a write no longer founds an identity.** On a machine with no key, a write the record charges (a
  rule that asks a person or refuses) used to make a key to record the charge. The write is now refused, and the reply
  says to run `mnema init`; nothing is recorded and no key is made. So is the write a host hands the rules beside, where
  its hook is the gate; a hook that runs after the write records nothing there. A machine that has a key is unchanged.
- **The VS Code status bar tooltip is a verdict and one line per tree.** The block of `mnema verify` text it held, cut at six
  lines (the private tree's line was the one that fell out), is replaced by the `short` line `verify --json` carries for each tree (plain words; the `T1/T2/T4` terms stay in the console and behind the link),
  with the sentence about a newer mnema under its tree and the editor's error or info icon on a tree that is not clean. The long
  text is behind a link, the new command `mnema: Show Full Verification`, which runs `mnema verify --verbose` and `mnema switch`
  when it is clicked and shows them in an output channel. A reading no longer runs a second `mnema verify`.

### Fixed

- **A history rewritten without the key is no longer signed by the key holder's next write.** A writer signed every event
  it found above its tail's last checkpoint, so anyone who could write the checkout, and not use the key, could rewrite a
  tail, recompute its keyless hashes, empty `checkpoints.jsonl` and fix the note of the last entry in `locks/`, and the
  holder's next write signed the forgery: both readers then passed `--require signed`. The writer now keeps beside that
  note the same note signed with the tail's key (`locks/<tail>.head.sig`), and signs the events it finds above the last
  checkpoint only under an end that note vouches for, after hashing each of them again from its bytes. An end it does not
  vouch for, with such events, gets a new tail and a notice that names how many stay unsigned; an end it vouches for whose
  checkpoints are fewer than the note says this key signed is refused (`TAIL_DAMAGED`) and left as it is. The format and
  both readers are unchanged. It holds while every mnema that writes with that key is this version or later: an older one
  still signs what it finds unsigned.
- **A torn last line of `checkpoints.jsonl` is healed by the next write, not buried.** A crash while signing a checkpoint leaves a
  piece with no newline. Reading tolerated it, but the next write appended its checkpoint glued to the piece, and the tail
  became unreadable to `mnema verify` and to the Python reader for good. The writer now cuts a piece that does not parse, or
  completes one that lost only its newline, the way it already healed a segment's. `verify` names a dropped piece of the
  checkpoints file in its census, as the Python reader already did.
- **A write killed before its end is signed by the next write, in the same tail.** The notes of the last entry an
  installation wrote (`locks/<tail>.head` and the signed `locks/<tail>.head.sig`) were kept only once the act ended, so a
  kill after the event's line reached the disk left an event no note vouched for: the next write opened a new tail, said
  a branch switch or a merge did it, and `mnema verify --require=signed` failed on that record for good. The signed note
  is now kept before each line as well, naming in a new field, `next`, the last entry the write is about to append, and
  the next write signs what a killed one left, whatever point the kill came at. And an end the signed note names that the
  tail no longer holds (its newest entries and their checkpoints cut, the clear note set back) is not written over: the
  write goes to a new tail and says which entries are not there; an earlier signed note put back with the cut is not told
  apart, and the write chains on. The format of the record and both readers are
  unchanged; the field is in a note under `locks/`, which no reader reads.
- **Both readers give one verdict on two checkpoint lines swapped and on a tail that is a symbolic link.** `mnema verify`
  sorted a tail's checkpoints by `fromSeq` before it checked their chain, so two lines of `checkpoints.jsonl` swapped, each
  as it was signed, passed `--require=signed` while the second reader refused them. The previous checkpoint is now the
  line before, in both readers and in the writer (FORMAT.md section 6), and the swap is refused as a checkpoint chain
  break. A symbolic link under `tails/` was skipped by `mnema verify` (a record whose one tail was linked read as holding
  no tail, and one beside another tail verified over the other alone) and followed by the second reader. Both now refuse
  it by name, `LINKED TAIL: tails/<name>`, whatever it points at, and no reading follows it (FORMAT.md section 4). An
  earlier version still accepts the swapped lines and still skips the link.
- **Four pages said what the binary does not.** The two-machines page (`docs/convergence.md`) typed `ADR-1` after an `mnema init` that, at a
  terminal, records a decision of its own first, so on a newcomer's machine the commands named init's decision; it now runs
  `mnema init --yes`, which asks nothing, and says why. The how-it-works page said `decision move` refuses a label, but it
  moves the decision when exactly one carries the label and refuses only when several do. The README's Quick start and
  three install pages had `#` comments after commands, which an interactive zsh without `interactivecomments` (macOS's
  default) hands to the command as arguments; the comments are prose now. A case holds the four pages to no trailing
  comment, and another holds every page that runs an `init` that asks from typing a fixed label after it.
- **`mnema site` no longer grows faster than the record.** Building the page looked each decision up through every note, every
  note through every link and every recorded or accepted decision through every event, so a record of 3,003 decisions took
  230 s and one of 1,000 took 10.7 s; each is now one read of an index made once, and the same record takes 6 s. The page is
  the same: every byte outside the verifier's own script is unchanged, and that script differs only because it bundles the
  changed model.
- **The comparison with a base reads one segment at a time.** The comparison `verify --since` makes kept the bytes of
  every segment the base commit held until the end, and only then wrote them down for the check of the tails that
  arrived, so the comparison's own peak was all the record's tails. Each file is now taken out of git once, compared,
  written down and dropped before the next. The command as a whole still runs the full verify first, and where the
  tails name two records or more the check of the arrivals reads the record's events, so what you measure of the whole
  command shrinks less than the comparison's own peak does. The base is still read as the commit held it, and the
  verdicts and findings are unchanged.
- **The hosts table of the README shows every logo at one height.** Each image is given a height and no width, so none is
  stretched or squashed and the first column is as narrow as its logos; the logos that were a wide card (Cursor), a badge
  (OpenCode) or a mark on a white square (Factory Droid) are now the vendor's own square or mark file of the same brand page
  or repository, and Goose, which was padded far inside its file, is now the project's own mark with no margin on the light
  page (on the dark page it is still the project's white-mark file, which keeps a margin around the goose), listed in `assets/hosts/SOURCES.md` with its source, date and sha256,
  and a test holds that no image of the table carries a width.
- **The quick start accepts and links the decision the reader just recorded.** After an `init` at a terminal, which
  records a decision of its own, the reader's first decision is `ADR-2`, and the README and the first-record page told
  them to accept and to link `ADR-1`: the accept was refused and the link bound the rule to init's decision without a
  word. Both pages now read the number the record command printed (the README captures it into `ADR`; the first-record
  page sets it from the line shown), and a case runs both after an `init` driven on a pseudo-terminal.
- **The rules read before an edit no longer slows with the number of rules.** Naming what replaced each rule re-read
  every decision once per rule, so a project with 600 rules and 3,000 decisions waited several seconds on each edit, even
  for a path no rule names; it is now one indexed lookup per rule, with the same answers.

## [0.1.7] - 2026-11-09

### Changed

- **The MCP server's instructions open with what to do.** Their first 250 characters now say to call `record_decision`
  when a choice is settled that someone could later question, then what mnema is. A host may show a server by no more
  than its opening: Codex 0.167 lists each server it defers by its first 250 characters. The rest of the text says what
  it said, a little shorter, and stays under 2,048 characters.

- **The `mnema` command starts in about half the time.** The `bin` of `@mnema/code` is now `dist/bundle/cli.js`, one
  bundle of the command and of the code it reaches, its dependencies included (all but `string-width`), split into
  chunks so the Node version check still runs before anything else is loaded. Median of 20 starts on one machine,
  before and after: `mnema --version` 179 to 91 ms, `verify` 197 to 110 ms, `decision record` 246 to 153 ms, `brief`
  (what the session hook runs) 208 to 119 ms, and the MCP server's reply to `initialize` 308 to 164 ms.
- **The dependencies the command runs are inside the package.** They are covered by the provenance of `@mnema/code`,
  not each by its own: npm still installs the declared dependencies and `npm audit signatures` still checks them, but
  the command does not load them. The package now carries `THIRD-PARTY-NOTICES.md`, with the version and the license
  of each package the bundle carries, and [Install](docs/install.md#where-the-package-came-from) says it.
- **A stack trace names a chunk of the bundle** (a file of `dist/bundle/` and a line in it), not a file of the
  compiled output. The bundle is not minified, so the line reads as the code it came from.
- **From source, the binary is `packages/code/dist/bundle/cli.js`.** [Build from source](docs/build-from-source.md) and
  [the site page](docs/site.md) name it; the compiled `dist/cli.js` is still built and still runs.
- **The text a session opens with carries this machine's private rules, marked as such.** After the committed
  record's rules, the copy the plugin hands a session and a subagent (`mnema brief --hook`) ends with a section,
  `Recorded privately on this machine`, that lists by name the decisions in force and the adopted patterns of this
  machine's private tree and says they are not committed. Each private decision is labelled `private ADR-<n>` with
  its id, never the bare label, since the private tree numbers its own and its `ADR-1` is not the committed `ADR-1`.
  It is the first part cut at the hook's ceiling, and says what it left out. A new switch, `private-rules`, on to
  begin with, turns it off: `mnema switch off private-rules` gives back the line that only counts them. The file
  `mnema brief` prints is unchanged, and the machine's global tree reaches neither.

- **The host contract holds Codex 0.167.0, Claude Code 2.1.311 and Copilot CLI 1.0.108.** Codex 0.167 lists a server in a
  developer message, `<tools> Deferred tool namespaces:`, and no longer in the description of its search entry (699
  bytes, 151 tokens), so the cases read both. Claude Code 2.1.311 asks again for a summary when a reply carries no
  summary block, so the compaction case answers with one.

### Fixed

- **A private rule's refusals and askings stay private.** A rule recorded with `--scope private` that refused a write
  or asked for a person used to leave its `channel.refused` or `channel.asked` in the public tree, with the rule's id,
  and so in the repository's git. The fact is now written to the tree that holds the rule, by the hook command and by
  the MCP tool alike; a public rule at the same path keeps its fact in the public tree. Facts already written stay as
  they are.
- **Rejecting the successor of a supersede says what it leaves.** The reject move, from the command line
  (`decision move`) and from `decision_transition`, now names the decisions the rejected one had replaced: they stay
  `superseded`, so nothing is in force on that subject.
- **`show` and `read_record` name every decision a successor replaced.** A decision that superseded two or more
  printed only the last; it now prints a `supersedes` line for each, and the JSON carries the others in
  `alsoSupersedes`.
- **A line the record cannot read is named when a command meets it, a switch included.** Switching a channel off with
  an unreadable stored line in a tail is still refused, like every write, and now says so in words: the line and its
  position in its tail, which record it closes, the ways out (update mnema, restore the line from history or the file
  from a copy), and that `mnema verify` lists every such line. There is no command that repairs a line.
- **`rules` and `why` say when the rules are not pushed.** With `edit-rules-push` switched off, a path that a
  rule governs gets a line on the second stream: those rules are not handed to an agent when it edits there.
- **`mnema record commit` carries the record's README when mnema itself rewrote it.** A project founded with an older
  `.mnema/README.md` has it replaced by the current page at the next write, and the commit that `record commit` cut
  left that file out, so the rewrite never reached git through it. The commit now carries the `README.md` and the
  `.editorconfig` of `.mnema/` when their bytes are exactly the text this mnema writes; a page you edited stays out
  and is still named as left out.

## [0.1.6] - 2026-11-07

### Changed

- **mnema lives in the organization `mnema-work` now.** The repository is `github.com/mnema-work/mnema` (the old address
  redirects), and the install line for the plugins is `mnema-work/mnema` (`claude plugin marketplace add mnema-work/mnema`,
  and the same for Codex and Copilot CLI); the plugin is still `mnema@mnema`, the extension id and the package names do not
  change. The pages, the packages' manifests, the plugins and what the commands print point to the new repository and to
  https://mnema.work. `SECURITY.md` names security@mnema.work beside GitHub's private vulnerability reporting.
- **From the next release the MCP Registry entry is `io.github.mnema-work/mnema`.** `@mnema/code` carries that `mcpName`
  and `server.json` that name; the entry made for 0.1.5 keeps the name it was made under.
- **The page of what is coming is `docs/what-comes-next.md`.** `docs/what-0-1-6-is-expected-to-bring.md` is renamed and
  carries no version in its name or its title, so its address does not change with each release. It keeps the plans a
  release does not carry, each linked to the accepted decision that holds it; what a release carries is said here.
  The earlier entry for the page, under 0.1.5, is history and keeps the name the page had then.
- **`mnema init` says the Biome entries.** In a repository whose Biome configuration does not leave `.mnema/` alone,
  `biome check .` goes red after init on `tailproof.json` and, with Biome 2, on the front matter of the Copilot
  instructions file. `init` still edits no formatter's configuration: it now ends by naming the file and the entries to
  add (`!.mnema`, and the Copilot instructions file where it was written), and `mnema doctor` and the session brief say the
  same entries.
- **A session is told about the rules that live only in the private tree.** The document a session opens with carries the
  committed record alone, so a decision or pattern recorded with `--scope private` never reached an agent and nothing said
  so. Where the private tree holds decisions in force or adopted patterns, the session's copy now ends with one line
  saying how many and the `mnema search --scope private` commands that list them. Their text is not in it, and the file
  `mnema brief` prints is unchanged.
- **In a project with no git, the reply to a public write and the line `mnema site` ends with stop saying the tree is
  committed.** `Landed in the public tree: committed with the repository, so it reaches every clone` is still what a
  repository is told, byte for byte. Without git, both the command line and the tools say that the public tree is a
  folder of the project, not committed, which travels only as the project's files are copied, and `mnema site` says
  `only the public tree is in the page`. The notice that a link reaches a rule or task its tree does not hold, and the
  refusal of an address outside the project, likewise say "every copy of the project" and "the project's files are
  copied" where they said "every clone".
- **`record commit` finds the forge behind an ssh alias.** A remote written as `git@<alias>:owner/repo.git`, where the
  alias stands for github.com in your ssh configuration, got the generic sentence. For a host that is not a known forge,
  reached over ssh, the host is read from `ssh -G <alias>` (three seconds at most) before the command is chosen; where ssh
  is absent or fails, the sentence is the same as before.
- **A record's README from an earlier release is replaced by the current page.** `.mnema/README.md` was written only
  where it was missing, so a record founded before the move to `mnema-work` kept the old clone address. A README whose
  bytes are exactly the page an earlier release wrote is now replaced by the next signed write to the record or
  by `mnema init`, with one line saying so. A README with any other bytes, and the current page, are never touched; the
  page is not signed and neither reader reads it.
- **The site has its own repository.** The pages at https://mnema.work are built in `mnema-work/mnema.work`, from the
  latest release of this one, and no longer from a folder here. A pull request that changes `docs/` runs the site's build
  over the docs of the pull request, so a page the site could not publish is red before it is merged.

### Fixed

- **A supersede by a proposal says who may accept it as the switch stands.** The line that says nothing is in force on
  the subject until the successor is accepted no longer says a person must, while `agent-accepts` is on: it says an agent
  may accept it where the person dictated it, and a person otherwise; with the switch off, or unreadable, it says a person.
- **A decision accepted again says it is already accepted.** `decision move accept` and `decision_transition` on a
  decision that is accepted keep the refusal `ILLEGAL_TRANSITION` and now say that it is already accepted, by a person or
  by which agent, and when, and that nothing changed.
- **A key whose tail was cut is told what happened.** When the next write of a key that the record names among the keys
  lost with a cut founds an identity beside others, the sentence no longer says it is how everyone after the first
  arrives and there is nothing to do, nor points to `key request --anchor` of another identity: it says the key was lost
  with the cut and that this write started a new identity.
- **A write refused before it appended anything no longer says it went to a new tail.** The line `mnema: wrote to a new
  tail` was printed as soon as the writer moved to a new tail, so a refusal such as `STALE_ANCHOR` came after a line that
  read as if something was written. It is said once the new tail holds something.
- **A refused relink no longer names a tail that does not exist.** Where the refused
  event is the relink itself, in the new tail it would be written in, the message says a new tail of that key.
- **A relink is checked against the tail the join reads.** Where both trees hold a tail of the same id, the check of
  what a join would break (`tail relink`, `doctor --fix private-tree`) set aside as already broken an event of the tree
  it does not read, and could pass a relink that leaves the record failing `verify`. It now sets aside only what the
  tree it reads refuses already.
- **`verify --since` and `verify` agree on a tail that holds only its proof.** A tail directory with a tail proof and no
  segment holds nothing and names no record for `verify`; `verify --since` counted the record it names as a tail of
  another record that arrived. It now leaves it out too.
- **On Windows the doctor finds `mnema.cmd`.** The check of the merge driver written by an earlier mnema looked only
  for a file named `mnema` on the PATH, so a working driver was called dead. It looks for the extensions `PATHEXT` lists.

## [0.1.5] - 2026-11-04

### Added

- **A plain `git pull` carries the record's uncommitted events, in a clone set up for it (ADR-181, which amends
  ADR-163).** `mnema doctor --fix merge-driver` now writes four settings into the clone's `.git/config`, the driver
  first and the autoStash ones after it: the driver's name, the tails' merge driver, `merge.autoStash` and
  `rebase.autoStash` (an autoStash is never written without a driver that can run here, since alone it leaves conflict
  markers inside signed tails; this is ordered, not a rollback). A driver of mnema's that cannot run (its paths gone, or
  the earlier form with no `mnema` on the PATH) is said by `mnema doctor` and `mnema status` while an autoStash is on, and
  the fix replaces it. With them `git pull`,
  `git pull --no-rebase`, `git pull --rebase` and a merge or a rebase beside an unrelated local commit succeed over
  local events that are the start of the branch's or longer than it, and the record verifies afterwards. The
  autostash applies to every file of the clone, and the fix, the doctor and the question say so; a setting of the same
  name you set otherwise (`merge.autoStash=false`) is left as it is and nothing is written. The driver is now named by
  the absolute paths of the installation that wrote it (it ran `mnema` by `PATH` before). `mnema init` asks the
  question in a repository with a remote (default yes, shown in the plan as four `set` rows; `--git-pull yes|no`
  answers it, `--yes` takes the default, `--all-hosts` and a founding with nobody to ask write nothing without
  `--git-pull yes`). One case git does not stop on is a fork: the pull exits 0 and the local side stays only in the
  stash. `mnema status` ("Kept aside by a pull") and `mnema doctor` now say so, in one sentence, whenever an autostash
  holds files of a tail or a tail file is in conflict in the index.

- **A page says what 0.1.6 is expected to bring (ADR-152).** `docs/what-0-1-6-is-expected-to-bring.md`, on the site and in the README's
  Docs list, groups the plans by theme (using mnema alone in a repository whose team has not adopted it, the guided backup, the grades of
  the relations and the guided first recording, the record page, what moved from 0.1.5, and the next measurement block), each line
  worded as expected and linked to the accepted decision that holds it (ADR-120, ADR-131, ADR-140, ADR-141, ADR-144, ADR-160, ADR-178,
  ADR-179). They are plans and not promises, and no date is given. A guard holds that every decision it cites is in the committed
  record, public and accepted, that a line carries a link, and that the page says neither "will" nor a date.
- **Every surface says where a newer mnema wrote (ADR-140).** A line of a kind this mnema does not know is read past and
  left out of every reading, which until now no surface said: a line that moved a decision was invisible. `mnema status`
  prints one line when any exists (and `status --json` carries `newerLines`, the count and the kinds), `mnema brief`
  prints it on the error stream and the copy a hook hands a session counts it among what has to fit, `mnema show <id>`
  and `read_record` say it for the record a line names as its subject, `bootstrap` carries it beside its payload, and
  `mnema doctor` lists it. It counts the lines, names at most three kinds, says this binary applies none of them, and
  says to update mnema and not to guess what they say; it does not name the mnema that wrote them, because nothing in the
  record says which. Nothing is said, and no output changes, over a record no newer mnema wrote into. The projection
  cache keeps the lines it read past beside its frontier, so saying it costs no second reading.
- **`mnema init` asks on a screen, and shows everything it will write before it writes any of it (ADR-174, ADR-173).**
  At a terminal it prints what it found around the folder (the repository and its branch, the files and folders of the
  agent hosts in use, the decision files the record has never read, a declared formatter), then asks which agent hosts
  should read the mnema instructions on the screen the bare name draws (arrows, Space, `a`, Enter, Esc; the hosts found
  are checked, every host where none was; each host shows the files it gets and whether each is new or yours), whether an
  agent may accept what you choose, and shows the plan once: what it creates, adds to and records, in the repository and
  on this machine only, with one confirmation. Nothing is written before it, and Esc, Ctrl-C, Ctrl-D and `Leave` found
  nothing and exit 0. The summary keeps the whole identity on a line of its own, puts the backup key first among the next
  steps, and gives the install commands of the hosts chosen. A `CLAUDE.md`, `.claude/CLAUDE.md` or `GEMINI.md` that
  exists is a mark of its own, as it is in `mnema instructions` at a terminal: left unchecked, it is not touched (with
  nobody to ask, it is written, as it was). The new flags: `--hosts <list>` (`claude`, `cursor`, `vscode`, `codex`, or
  `all`, `detected`, `none`), `--yes` (no question, no confirmation), `--dry-run` (prints the plan and writes nothing),
  `--accepts yes|no` and `--which`; `--all-hosts` stays and asks nothing at all. The answer to the question about agents
  accepting is recorded in the public tree as a decision of the person's, accepted by them (a `no` also records the switch
  that refuses an agent's `accept`); an agent that gives it with `--which` records its own proposal, which waits for the
  person; `--yes` never answers it. With no terminal, and with none of these flags, the lines are the ones `init` has
  always printed. A person's file left unchecked stays left out (ADR-177): `mnema instructions --check`, `mnema doctor` and `mnema instructions` without a terminal say so in one line and no longer ask for the block in it. A file the write would refuse (read-only, a directory in its place, no permission on its folder) is shown by the plan as `leave` with the reason, and what `init` says of it names `mnema instructions --hosts <host>`, the form that adds the block to that file once the permission is fixed and writes no other file; `mnema instructions` takes `--hosts` as `init` does. The question by number (`HOST_FILES_NOT_UNDERSTOOD`) is gone: an answer cannot be off the list now.

- **`mnema status`, `mnema doctor` and the end of a session say the events of the record that no git commit holds yet
  (ADR-104).** Measured in this repository, an event waited 10.8 h on average for the commit that carries it and 78
  were waiting at once, and nothing said so. Per tail of the committed tree it counts the lines above what `HEAD` holds
  (a tail git does not track counts whole; 9 ms where nothing waits and 31 to 43 ms with 514 events waiting, on this
  repository's own record, no network), with the age of the oldest, marked old past 24 hours, how many commits reached
  the default branch since the last one that changed `.mnema/`, and, when the branch followed holds commits that changed
  the record, `mnema record pull`. The one sentence names `mnema record commit`, which prepares a branch and pushes
  nothing. `status` prints it under `Not in git yet:` and `status --json` carries it as `eventsNotInGit`, only while
  something waits, the one key beside the derivation; `doctor` lists it as `record-in-git`; the closing line of a session
  carries it after the count it already says, under `session-tally`. Nothing is said when nothing waits, outside git, with
  no record, or where git ignores the record.

- **A line of a kind this mnema does not know is read past, not refused, in both readers (ADR-113, `FORMAT.md` section
  7.1).** A newer mnema adds a kind; until now every older binary refused the whole record over the first line of it.
  From this version such a line is checked for everything that does not need what it says: its envelope against the
  published declarations, its entry hash, its place in the chain, that its signer is a member at its point, and the
  checkpoint over it. Its payload is not read and nothing it says is applied. `verify` names each such kind once, in the
  census (`unread-kind`) and in a clause of the verdict (`N kind(s) this reader does not know, checked and not read`),
  and the exit is unchanged; the Python reader says the same sentence under section 7.1. The same line with one payload
  byte changed is a broken hash, signed by a key no identity enrolled it is refused, above the last checkpoint it is
  unsigned like any line, and a known kind with an unknown field or version is refused as before. Every surface serves
  the record without the line: the merge orders it by its `at` and citations and hands no projection it, and the writer
  appends after it and signs over it. Binaries released before this one keep refusing such a line. The published
  vectors gain one of a kind no version declares, `x.from-the-future` (41 vectors), which moves the content root over
  all vectors from `a827adaa28e739a941a592efc04ac2c02fe228867069a940179719188d814d61` to
  `f01492a6daaceef614955ccdc6b5ae0236d09619c6ae806c957cc370654d8996`. A kind named `toString` (or any name every
  JavaScript object answers to) was read as a catalog kind with an empty payload; it is now a kind the reader does not
  know.

- **`mnema record commit` cuts the committed record at a signed checkpoint onto a branch for a pull request
  (ADR-104, ADR-145).** It builds a commit on the remote's default branch as this clone last read it
  (`refs/remotes/<remote>/HEAD`; it reads nothing from the network, refuses where that ref is missing and says how old
  the base is), without touching the working tree, the index or HEAD: each tail of `.mnema/` through its last signed
  checkpoint, or with `--through <decision>` the tail that records it through the first checkpoint that covers the
  recording, never below the base, with a new tail's proof and the key files the cut names, and the files `init`
  writes beside the record where the base holds none of them (so a first commit carries `* -text`); nothing of the
  private tree, the events above the cut counted, the other files of `.mnema/` that differ named as left out. It refuses when a
  tail file of the base is not the start of the one here (pointing at `record pull`), signs the commit when
  `commit.gpgSign` is set, as `git commit` would, and verifies the tree apart at the signed level and with `--since`
  the base before it makes the branch, `mnema-record/<labels>-<digest of the cut>`. It prints `git push -u` and the
  command that opens the pull request (`gh pr create` for GitHub, `glab mr create` for GitLab, a sentence otherwise),
  and runs neither; `--json` says the same. Run again with nothing new, it says the branch is there.

- **`mnema tail relink <tail>... [--into <record>] --reason <text>` writes the owner's relink, and `mnema doctor --fix
  private-tree` relinks a private tree that names another record before it moves it (ADR-155, ADR-157).** Each relink is
  signed by the key the relinked tail's id names, which the machine must hold (the person's, or an agent's kept there),
  written in that key's tail that names the record joined, or in a new tail of that key born naming it, and checkpointed
  at once. Before it writes, the command asks the readers' own rule over the directory as it would read, and writes
  nothing they would not count: a key no membership of the record took in is refused by its words
  (`RELINK_WOULD_NOT_COUNT`, `relink-not-a-member`, with ADR-157's rule: only the founder's keys relink, and an admission
  of another person's tail does not exist in this version). It refuses too, each naming what it found, a tail not here,
  one whose key the machine does not hold (`NOT_THE_OWNER`), that names no record, that names the record already
  (`ALREADY_IN_THAT_RECORD`), that does not verify, that holds a relink or that one names already; `--into` is asked for
  when the directory names three records or more. It says what each tail brings (its identity facts, its decisions,
  its first entry when older than the record's genesis) and the records still left beside the one joined, with their
  keys. The doctor, which refused two private trees of two records, now relinks each tail of the old tree by its own
  key in the repository's tree, then moves them, and says both; a tail whose key is not on the machine keeps the
  refusal, named. The writer names a directory as the readers do once a relink counts, so writes go on there, and a
  checkout whose own tail was relinked, here or in a pull, writes in a new tail and leaves the frozen one as it is. A
  write in a directory of two records is refused `STALE_ANCHOR` in words that name both records and `mnema tail relink`,
  where it said to delete the anchor file, after which the write was refused `ANOTHER_RECORD`. `mnema tail prune`
  refuses (`RELINK_WOULD_BE_UNDONE`) to cut the tail that holds a relink while the tail it relinked is on disk, unless
  that tail's cut is authorized first by a covered waiver. Like `tail prune`, `tail relink` takes `--which` for the
  agent that executed it; a relink an agent's key signs names the agent the record enrolled that key as.

- **`mnema record pull` pulls over the record's uncommitted events, and a merge driver keeps the longer side of a tail
  (ADR-163, which replaces ADR-139).** A pull request that carries a tail's events to the branch you follow left `git
  pull` refusing ("Your local changes ... would be overwritten by merge") over a local file that only holds more.
  `record pull` refuses, writing nothing, when a file outside `.mnema/` has changes or when a tail file here and on the
  branch followed is not one the start of the other (a fork, named with the line where the sides part); otherwise it
  runs `git pull --autostash` with the driver given on that one command line, puts back a file of the record git did
  not track yet, and verifies the record. It writes no git configuration, and it fails, printing what git said, when the
  pull fails or git puts its autostash back with conflicts (a file of the record that is not a tail merges as text).
  `mnema init`, and the first write to a record
  made before it, add `tails/*/*.jsonl merge=mnema-tail` to the record's `.gitattributes`; `mnema record merge-tail` is
  the driver (the longer side wins byte for byte; a fork keeps your side, exits 1 and says where the sides part), and
  git runs it only where its configuration names it: `mnema doctor` says where it does not, and `mnema doctor --fix
  merge-driver` (with `--dry-run`) writes the two settings into `.git/config`, the only git configuration mnema writes,
  and only when asked. Without the setting git merges a tail as text, as before. No driver lets a plain `git pull`
  pass over uncommitted changes: git refuses before it merges.
- **Both readers read a tail its owner relinked into another record (`tail.relinked`, `FORMAT.md` section 6.11).** A
  tail is named by its tail proof, signed once at birth, so nothing signed in it could move it to another record, and
  a directory joining two (two `mnema init` on two branches and a merge, or a genesis cut on one of them) stayed
  `another-record` for good. The new kind, `tail.relinked` v1 `{tail, from, into, throughHash, eventCount, reason}`, is
  written in a tail of the same key that already names the record joined, and the relinked tail is frozen at its head.
  Both readers apply one rule, in this order, and refuse by the same names: covered by a verified checkpoint of its tail
  (else the census note `relink-uncovered`, and it counts for nothing), signed by the key the relinked tail's id names
  (`relink-not-the-owner`), once per tail (`relink-conflict`), from a tail not itself relinked
  (`relink-hosted-by-a-relinked-tail`) that names the record joined (`relink-into-mismatch`) and is not the one it
  leaves (`relink-into-its-own-record`), of a tail that names `from` (`relink-from-mismatch`; a tail not here is the note `relinked-tail-absent`) and ends at the head and count
  the relink froze (`relinked-tail-grew`, `relink-head-mismatch`), and by a key holding a membership the record gave
  it: the founding of the record's genesis identity, or an enrolment rooted in it; a key that founded its own identity
  in the record does not count (`relink-not-a-member`). So, for now, only the founder's keys relink: a second person
  writes again in the record, or their tail is cut, and after a cut of the genesis no relink counts. A tail holding a
  line a reader refuses holds no relink in either reader. A relink that counts is the census note `relinked-tail` and a
  clause of the verdict, and the namer the surfaces ask reads such a directory as `verify` does. The rule is
  `relinkedNaming` (`packages/chain/src/chain/record-name.ts`) and its mirror in the second reader; `mutate.py` builds
  a record for every refusal and for the two that pass. `mnema tail relink` and `mnema doctor --fix private-tree` write
  one (below), and `verify --since` reads one (below). A version from before reads such a line as a kind it
  does not read and refuses it, naming its version. The published vectors are 40: one for the kind, and the content
  root over all of them moves from `c87196ea4f715594eadcf089393a0d7d97c16a6253280c33e966505af0dc5cd8` to
  `a827adaa28e739a941a592efc04ac2c02fe228867069a940179719188d814d61`; the other three aggregate digests do not move.
- **`verify --since`, and so the Action, read a tail its owner relinked (ADR-155).** A pull request that brought a tail
  of another record and its owner's relink of it into this one was refused as `another-record`, because `--since` named
  each tail by its own artifacts. It now names the base's tails and the disk's as both readers do, the relinks that count
  on each side applied (the base read out of git whole, every segment of the commit's own bytes): the tail and its
  relink pass, and so does the relink alone of a tail the base already held, the way back after two `mnema init` were
  merged. Each tail a relink moves into the record since the base is a line on stdout, a fact and never a failure:
  `since <rev> (<commit>): tail <id> arrived since, record <name>..., relinked into this record by its own key, <n>
  event(s) from <at> (relinked)` (`was in the record there` where the base held the tail), and `since.arrived.relinked`
  in `--json`. A relink that counted at the base is not said again. A relink that does not count moves nothing: a tail
  that arrived is still `another-record`, and `verify` refuses the directory. The Action's comment gets a section with
  those lines, on a pass too, beside the one for a directory of two records (`docs/cli-reference.md`,
  `packages/action/README.md`; `packages/code/tests/a-relinked-tail-passes-since.test.ts`).

- **The plugin has an icon for Anthropic's directory and the stores**: a 512 by 512 PNG,
  `.claude-plugin/icon.png` in `plugin/` and in `plugin-server-only/`, named by `icon` in each manifest (a field the
  directory reads and Claude Code ignores). It is the mark the VS Code extension already has (the M of the console's
  wordmark, on the banner's page, in the accent), drawn by the same `icon.mjs` at 512 pixels instead of 128 with
  `node:zlib` alone, so no raster tool and no binary is needed, here or on a runner. `node
  .github/the-plugin-icon/make.mjs` writes both files after `pnpm build`, and `--check` says which is not what the
  drawing makes (`the-plugin-icon-is-the-mark-it-names.test.ts`). The 128 pixel icon is the bytes it was.

- **The release lists the server in the official MCP Registry, as `io.github.felipesauer/mnema`.** `@mnema/code` now
  carries `mcpName` (the field the registry reads in the version already on npm, which is why 0.1.4 cannot be listed), and
  `server.json` at the root is made by `pnpm release:prepare` from the one version number (schema 2025-12-11; description
  and title inside its 100 characters; the package `@mnema/code`, stdio, started as `mnema mcp`).
  `the-registry-entry-is-what-the-package-says` holds that the file is what the generator returns for the root version,
  that its name is the package's `mcpName`, and the shape of the new `publish-registry` job of `release.yml`: it runs
  after the tag and the release (so after npm), asks for the `npm` environment (a person approves it), holds
  `id-token: write` and no secret, installs and builds nothing, and runs a registry publisher pinned by tag and by
  SHA-256 with `login github-oidc`. It is the third job of the workflow that can ask for the OIDC token. Nothing has run
  against the registry: the first listing is the first release that carries `mcpName`.

### Changed

- **The product says when an agent accepts a decision it recorded, in every repository (ADR-173).** A decision is born
  `proposed`; where the person dictated it, or chose it among the options an agent offered (a recommended one included),
  the agent accepts it at once, with a note quoting the answer, and one it concluded alone waits for the person. It is
  said in four places, always under the switch `agent-accepts`: the reply of `record_decision` and of the command that
  records one (a line after "Recorded decision ADR-n": the state, and `decision_transition` or `mnema decision move accept
  <id>` while the switch is on, or that only a person accepts while it is off; the command with no `--which` says a
  person accepts it with `mnema decision review`); the sentence `mnema settled` hands the agent after a question the
  person answered (it records and accepts, or says a person accepts); the block `mnema init` and `mnema instructions`
  write, now `v4` (one sentence in place of the parenthesis, and `mnema instructions` replaces a `v3` block, which is
  kept, as it replaced the earlier ones; a block somebody edited is never overwritten); and the `Stop` line of
  `session-tally`, which adds a second line when decisions recorded since the session opened still await a person: how
  many, and `mnema decision review`. The MCP server's instructions are unchanged: they stand at 2,019 of 2,048 bytes
  and the rule does not fit. Words only: the gate that refuses an agent's accept while the switch is off is the same,
  and the product reads no answer (`packages/code/tests/a-recorded-decision-says-when-to-accept.test.ts`,
  `a-settled-choice-is-said.test.ts`, `the-instructions-block.test.ts`, `a-session-says-what-it-wrote.test.ts`).
- **Every page of the site says what it is, and the places a stranger first reads point at the site.** The site's
  configuration set one meta description for the whole site and it beat the one in each page, so every page said the
  same thing; now each page of `docs/` is described by the first sentence of its prose (`descriptionOf`) or by its own description line, the landing
  by the description of `@mnema/code` and the 404 by its own line, and `/record/` has a title, a description, a canonical
  address and structured data of its own (`withTheHeadOfTheSite`) and is in the sitemap, which Astro wrote before the
  page existed. The landing and `/record/` carry JSON-LD of a `WebSite` and a `SoftwareApplication`, built from the
  package's name, description, version and licence, and naming where the software is found (the repository, npm and the
  two extension stores), with no rating and no review. The `homepage` of the published packages, the extension and the
  four plugin manifests is the site, and the private tools keep the repository. A case over every built page fails on a
  missing, repeated or foreign title, description or canonical, on a sitemap that is not the pages, and on structured
  data that is not the facts (`every-page-of-the-site-says-what-it-is.test.ts`). The site reaches the public with the
  next release, since it is deployed only at one. `mnema site` takes `--head <file>` (a JSON file with a title, a
  description, a canonical address and optionally structured data) and writes them into the page, so `/record/` is the
  page the command writes with no step after it (the site build is the option's caller, and the case of the built site
  compares the served bytes to the command's output); `descriptionOf` takes the first sentence of a page, or the
  page's own `<!-- description: ... -->` line, which three pages whose first sentence says too little now carry. A page
  for teams that keep ADR files, `docs/mnema-next-to-a-folder-of-adrs.md`, shows `mnema decision import` bringing
  them in as proposed decisions, and `docs/where-it-fits.md` opens with the sentence that mnema is a decision record
  and not a memory service.
- **Every hook command of the Claude Code plugin is `node`, the handler and plain arguments, with no shell in front.**
  `plugin/hooks/hooks.json` carried five shell lines (`[ -n "$CURSOR_VERSION" ] && ...; exit 0`, `IN=$(cat); case ...`, the
  path read out of the payload by parameter expansion) that turned a call away before any `mnema` started, and the
  checklist of Anthropic's directory blocks, for a plugin that lives in a subfolder of its repository, a hook command
  that holds a variable other than `${CLAUDE_PLUGIN_ROOT}` or a command substitution
  (https://claude.com/docs/plugins/pre-submission-checklist; `${CLAUDE_PLUGIN_ROOT}` is the variable
  https://code.claude.com/docs/en/hooks documents for a plugin's paths). The handlers turn the call away now, from
  arguments the generated file hands them: `--tools` (the payload names none of those tools: the hook after a question,
  after a dispatch, and VS Code's gate), `--where` (the variable that says the host is that host is unset: Cursor's and
  Qwen Code's gates) and the new `--unless` (the variable of a host that has a handler of its own is set: Cursor's gate
  yields to Qwen Code's, and the hook after a write to both), and `after-a-write.mjs` reads the path out of the payload
  and ends for a path that can be neither a note of the host's memory nor a file of decisions, before it loads the rest
  or starts `mnema`. What each handler answers is unchanged (held by `the-hooks-file-runs-no-shell.test.ts` and the
  tests of each hook, and, in the real Claude Code 2.1.310, by `a-note-of-the-hosts-memory-is-copied.test.ts` and
  `a-settled-choice-reaches-the-model.test.ts`). **The cost, measured**: a `node` start where a shell line stood, base and
  head alternated, 40 rounds, behind the shared lock at a load of 2 to 5, where an empty `node` takes 22 ms: the hook after a
  write 33 ms against 2.5 ms, a gate that turns the call away 30 ms against 1.7 ms, and the three commands that start at a
  write in Claude Code (they run in parallel) 36 ms against 4.4 ms; a VS Code read, which starts six, 44 ms against 7.7 ms.
  (The same run at a load of 29: 49, 43, 71 and 74 ms.)

- **An agent working through the MCP server is told, in the reply of the tool that wrote, that the writer opened a new
  tail.** The sentence (`mnema: wrote to a new tail, ...`) went to standard error from the writer, which the command line
  shows and an MCP server wrote to the host's log, so the agent whose write went to another tail was the one party not
  told. Every tool that writes now carries it in its reply, once, beside what the write founded, in the same words the
  command line prints (the chain's `describeNewTail`, one source), and the log hears it as before; a refusal that comes
  after the tail was opened (`STALE_ANCHOR`) carries it in a block beside its own words, which are unchanged. The
  closing of the connection's run, which has no reply, says it in the log alone. The command line is unchanged
  (`packages/code/tests/an-mcp-agent-is-told-of-a-new-tail.test.ts`).
- **Nothing governs in a directory whose tails name two records, and every reading of what governs says so.** Both
  readers refuse such a directory (`another-record`), but the readings that say what governs run over a directory
  nobody verified, and read a tail grafted from another record as this one's: its decisions were listed in force in the
  brief, pushed at an edit and served to the agent. A directory alone cannot tell which of its records it is, so every
  reading that folds the record now reads no tail of a directory whose tails name two records or more, and a record of
  one name, or of none, reads as before (`tailsReadAsOneRecord`, `packages/chain/src/chain/record-name.ts`, and its
  test). The brief, `mnema rules` (on the other stream, and in `--json` as `severalRecords`, which the Action reads and
  says in its comment), `governing_rules`, the rules pushed at a write by the MCP tool and by the hook verb, and
  `bootstrap` each say `This directory holds tails of <n> records: <name> (tail <tail>); ...`, that `mnema verify`
  refuses it, and that nothing in it governs here until it holds one record. `show`, `search`, the page and the
  console's feed read nothing of it either, and say nothing. **The cost, measured** on the built binary, the rules
  pushed at a write, median of 15, base and head alternated: one tail 246 ms against 246 ms; 8 tails 258 ms against
  251 ms; 32 tails 295 ms against 277 ms, so about 0.6 ms per tail per write (the name of each tail is read and its
  signature checked once per write; the surfaces take what the projection's catch-up found).
- **`mnema inherit set` and `inherit update` name the origin's record, and `update` does not move to a commit that
  holds another record.** Each prints `The record there is <name>` (or that it names none, written before records were
  named). The commit fixes the record, so nothing is added to `.mnema/inherit.json`: `update` reads the record at the
  commit it leaves, and where the origin holds another record at the new commit, it refuses (`ANOTHER_RECORD`), with
  or without `--write`, naming both. A record from before records were named may take a name, and only the one its
  genesis derives (the name its first write from 0.1.5 on gives it); any other is refused the same way.
- **Every tail proof and checkpoint a write signs names the record, and mnema 0.1.4 refuses a record from its first such
  line.** The writer signs `mnema-tail/2` and `mnema-checkpoint/2` only, under the name its own tail already carries, else
  the one the other tails of the record carry, else the name of the record's genesis tail (FORMAT.md section 6.10): a new
  record names itself at `init` from its first tail, and in a record written before, the first write of each installation
  (which opens a new tail, as it already did) names it after the tail `init` wrote, so two clones that never saw each other
  give it one name. Where the tails already name two records, or this machine's tail names one and the other tails
  another, the write is refused and nothing is written (`ANOTHER_RECORD`). A project's private tree founded in its
repository's git directory takes the record its `.mnema/private/` from before the repository names, so `mnema doctor --fix
private-tree` joins one record; an old tree that already names another record is not moved, and the fix says why and
exits 1. The tails written before 0.1.5 stay unnamed for
  good, a census note beside named ones; a record none of whose tails is named now ends `verify`'s verdict line with
  `record: unnamed (written before 0.1.5): a tail of another record could not be told from this record's own`, as the
  Python reader already said, and exits 0. The gate's handler before a write (`plugin/hooks/an-address-can-be-met.mjs`)
  reads a `/2` checkpoint line as it reads a `/1` one, so a named record does not start `mnema` on every write, and it
  doubts a checkpoint line of either scheme with a key more or less. **The cost, for a binary from before:** from the first
  `/2` line in a record, mnema 0.1.4 refuses it, as 0.1.3 refuses a run's mark (below): its `mnema verify` says
  `local integrity FAILED`, the tail that holds the line UNREADABLE (`a checkpoint scheme this reader does not know:
  'mnema-checkpoint/2'`), exits 1, and its Python reader says REFUSED, so a GitHub Action built from 0.1.4 goes red on
  every pull request of that repository. A colleague still on 0.1.4 keeps writing a tail of their own, which reads as
  unnamed; a machine that went back to 0.1.4 after 0.1.5 wrote in its checkout cannot write there (its installation now
  names the `/2` tail). Upgrade the CLI on every machine that writes, and move the Action in the same pull request that
  brings the first `/2` line, or before it: the commit or ref your workflow checks out to build `packages/action` from,
  to this release.

- **Both readers read a checkpoint and a tail proof that name the record they belong to, and refuse a tail of another record.**
  One key signs in every record its person writes in, and public keys travel with the record, so a tail copied from one
  record with its key verified in another as that person's acts. `mnema-checkpoint/2` and `mnema-tail/2` sign one key more,
  `record`: the SHA-256 of a framed tag and the id of the record's genesis tail (FORMAT.md section 6.10). `verify` and the
  Python reader read them beside `/1` (a `/2` checkpoint's `prev` is the hash of the `/1` one before it) and refuse, by the
  same names, `another-record` (the tails name two records, every group named), `record-mismatch` (one tail names two) and
  `scheme-downgrade` (a `/1` checkpoint where the tail had named its record). A tail that names no record beside named ones
  is a census note, `unnamed-tail`; a record that names none, every record written so far, reads as it did, and the Python
  reader says it is unnamed. A scheme of the family neither reads names the mnema that refuses it, as a kind it does not
  read does. `canonical-vectors.json` publishes five signed messages (each scheme of each artifact, signed by RFC 8032's
  published key), and a new frozen record is named by its genesis tail. The writer writes `/2` (the entry above).

- **`verify --since <rev>` holds a tail that arrives to the record the revision is, and so does the Action.** A directory
  alone cannot tell which of two records was there first, nor a tail written before records were named from one grafted
  out of another record written then. A tail on disk that `<rev>` did not hold must now name the record its tails were (the
  name they carry, or the name of its genesis tail where none carries one): the tails that name another record exit 1 with a
  line naming them as the ones that arrived (`another-record`), which the bare verdict, naming both groups, cannot say. A
  tail that names no record exits 1 with `tail <id> arrived since and names no record ... (born-unnamed)` only where a tail
  of `<rev>` names the record; where none does (a record written wholly before 0.1.5, or no record at all), the record has
  no name yet to hold the tail to, and it passes with the note `... the record has no name yet ...; a note, not a failure
  ... (unnamed-record)`, so the refusal holds from the first write of a mnema from 0.1.5 on. In `--json` the two kinds are
  `since.arrived.unnamed` and `since.arrived.noted`. A tail the revision already held is not asked again, an unnamed one
  staying a census note, unless it held no name there and names a record now: it passes only where that name is the
  revision's record (where no tail of it names one, the name its genesis tail derives, which is the one the 0.1.5 writer
  gives an older record), and is otherwise named as a tail of another record (`another-record`). The Action runs `verify --since` on the pull request's base, so a pull request that brings a tail
  refused here fails, and its comment quotes the line. **The cost:** once a record is named, a tail written by mnema 0.1.4
  or earlier that arrives in a change is refused; upgrade, take the tail out, and record its work again
  (`docs/cli-reference.md`).

- **`tail prune` refuses to authorize the cut of a tail that founded or enrolled a key nothing revokes, unless `--lose-keys`
  names every one of them.** An identity lives only in the tail that wrote it (`identity.founded`, `key.enrolled`,
  `agent.enrolled`, `checker.enrolled`), and the waiver carries none of it. Measured with the binary: in an identity of two
  keys, cutting the founder's tail leaves the second key's events failing T2/T4 in both readers and its next write refused
  (`STALE_ANCHOR`); cutting the tail of a founder whose enrolled key never wrote leaves `verify` green and the key without its
  identity, and that key's next write founds an identity of its own with no refusal. The refusal (`KEYS_WOULD_BE_LOST`) names
  each key and says whether the cut breaks it (events of it stay in tails that stay) or only strands it, and prints the command
  with `--lose-keys <fp>[,<fp>]`; the cut's reason then starts with `Keys lost:` and the list, and nothing in the format
  changed. A key a `key.revoked`, `agent.retired` or `checker.retired` takes out does not count, unless it signed events in a
  tail that stays: those fail T2/T4 once the cut takes its enrollment, so it breaks. The disk cannot tell a key whose
  machine is gone from one that will write, so any other counts. `--lose-keys` is compared as a set (a key named twice is
  one), is refused on a tail that holds no key (`NO_KEYS_TO_LOSE`), and the command the refusal prints carries the reason
  the caller gave, quoted for a shell, so it runs as printed. `tail list` marks the tails that hold such keys. The
  tail of a key that was only enrolled, and holds none, is cut as before; cutting a record's genesis, which holds the
  founder, now needs the option. Carrying an identity out of a cut tail stays a format study for later. Held by
  `packages/code/tests/a-tail-that-holds-keys-is-not-cut-without-naming-them.test.ts` (the binary, both readers) and
  `packages/chain/src/chain/tail-keys.test.ts`.

- **A cut of the record's genesis tail made with the `tail prune` verb keeps the record's name, and the two ways a record can
  still take two names are said.** The name derives from the genesis tail, and the waiver `tail prune` writes before the cut
  lives on the pruner's own tail, which names the record from that genesis: every later write takes the name from it, and a
  branch made before the cut merges into a record of one name. Nothing in the format changed; a test with the built binary
  holds it, its writers being keys of identities founded elsewhere than the cut tail (none that tail founded or enrolled): both readers verify the merge there. The cut keeps the name,
  not the identity the cut tail founded: this entry first said the merge verifies wherever every later write is by another
  key, which was true of the merge and false of the record, because a cut of a tail that founded or enrolled a key leaves
  that key's events failing T2/T4 and its next write refused (`STALE_ANCHOR`); the verb now refuses such a cut unless the
  keys are named (the entry below). **The cost, declared:** the genesis removed by hand, or cut by mnema 0.1.4 (whose waiver lives
  on a tail that names no record), leaves no tail carrying the name, so the next write names the record from the tails
  still there; and a tail written by 0.1.4 whose first entry is older than the genesis (a clock that ran behind), brought
  by a branch where a 0.1.5 writer named the record after it, does the same. Merged, either leaves a directory of two names
  that both readers refuse (`another-record`); `verify --since`, and so the Action, refuses the branch before the merge
  (FORMAT.md section 6.10, `docs/cli-reference.md`). After a merge, the way back is the relink ADR-134 settled (the owner
  of each tail named the other way binds it to the record with their own signature), which this release writes.

- **A decision one machine accepted and another rejected or superseded, out of the same state, is in force in no reading, and each
  reading says why.** Two clones that had not seen each other, once their tails meet, leave two signed moves out of `proposed`,
  and the fold kept the state of whichever had the later `at`: a decision governed, or stopped governing, because of a clock. The
  brief (`brief` prints it in a paragraph of its own, under "Decisions in force", that says it is not counted above),
  `governing_rules` and the `rules` reading (the entry carries a `divergence` field with the line), the rules pushed before an edit, the
  opening context (`bootstrap`), the Action and the extension (neither judges a pull request by it), the `site` page and
  `show` leave it out of force and say, in one line, between which moves, by whom and when, and that it takes a new decision
  to put the call back (the same words recorded again make one, whichever move was last), which a person, or an agent where
  agent-accepts is on, accepts. A rule that refuses a write or asks for a person does neither while it is in this state.
  `verify` (TypeScript and the Python reader) names it in its census as `decision-divergence`, informational: the verdict, the
  level and the exit are what they were. The fold is unchanged, so `show` still prints the state of the last move and a record
  reads as it did before; what changes is what "in force" means for these decisions. Two accepts, or two retirements, are a
  divergence and are still in or out of force by their state (FORMAT.md section 6.7; `docs/convergence.md`).

### Fixed

- **`mnema doctor` no longer advises `--fix private-tree` where the fix would refuse, and its dry run no longer promises a relink the fix refuses.**
  Where an old private tree names another record than the one the repository keeps, the finding now names both records
  and asks the question the fix asks (`wouldRelinkTails`, the rule `relinkTails` asks again before it writes): where the
  fix would relink and move, the finding says so; where it would refuse (this machine holds no key for a tail, or holds
  one the record never took in, ADR-157), the finding says why and what to do instead (relink on the machine that holds
  the key, or cut the tail) and advises no fix. `--dry-run` says the same refusal the real run does and exits 1
  (`packages/code/tests/the-private-tree-moves-out-of-the-worktree.test.ts`).
- **A relink no longer leaves a record that fails `verify`.** Where both private trees had enrolled the same agent key,
  `mnema doctor --fix private-tree` relinked and moved them with exit 0, and `mnema verify` then refused the record
  (`agent.enrolled names a key that is already in an identity`): each tree verified alone, and the two read as one did not.
  Before it writes, a relink (`mnema tail relink`, and the doctor's fix, its `--dry-run` and its finding) now also asks the
  readers' identity check (T2/T4) over the directory as it would read, and refuses `RELINK_WOULD_NOT_VERIFY` where it would
  refuse an event that no tree refuses today, naming the tail, the seq and the readers' reason, and writes nothing; an issue a
  tree holds already does not refuse a relink. The doctor then advises no fix, and says why
  (`packages/code/tests/the-private-tree-moves-out-of-the-worktree.test.ts`,
  `packages/chain/src/chain/relink-plan.test.ts`).
- **A tail is not forked by a branch switch, and a fork that still happens is called one.** One checkout written on two
  branches, or a checkout whose installation id was copied from another, wrote one tail on two lines of history with exit 0:
  git then conflicted on the segment and on the checkpoints, and a merge that kept both sides was refused by both readers as a
  `seq gap`. The writer now keeps, in the record's `locks/` (ignored by git, never read by a reader), the last entry it wrote to
  its tail; when the tail no longer ends there, or holds entries it has no note of writing, it writes to a new tail and leaves the
  old one as it is, and says so on standard error (`mnema: wrote to a new tail, ...`). The two branches then merge clean and
  verify. The first write of an installation made before this version opens one new tail, for the same reason, and the tails written
  before 0.1.5 are never appended to again. Each branch switch followed by a write, and each deleted `locks/` (`git clean -X`),
  opens one more tail. A copy that
  carries the note with it (a `cp -a` of the checkout, a backup restored whole) is still written from one head in two places;
  `verify` and the Python reader refuse what it leaves as before, and now name it: `fork: two different entries hold seq N and
  follow the same entry`, and `a fork in the sequence` under section 3. No byte of the format changes (`FORMAT.md` section 3).
- `mnema verify --against-sigstore` and the signature line of a stack being added no longer print `1970-01-01` as the time a Rekor v2 entry was logged. A v2 entry carries no `integratedTime`, so the time now comes from the timestamp authority the Sigstore library verified, and says so; a bundle with no verified time says "time not carried", never a date made up. In `verify --json`, `sigstore.findings[].reading.loggedAt` can now be absent (it always came, even as 1970) and `loggedAtBy` (`"rekor"` or `"timestamp-authority"`) is new; the text line reads `logged in Rekor, timestamped by the timestamp authority at <time>` for a timestamp authority's time.
- **`minimatch` is lifted to 11 in the release job's tool folder, closing GHSA-g3hv-75wg-m249 there as well.** The workspace lockfile already resolved it to 11.0.3; `.github/release-tools` still held 10.2.6, reached through `@vscode/vsce`. An override to `^11.0.1` moves it to 11.0.4 (ADR-153); the extension packs the same fourteen files with the tool folder's own `vsce`.

- **`mnema stack index` and the extension's Add from Index work in a folder that is not a mnema checkout (ADR-169).** In
  0.1.4 they read a `stack-index/` folder relative to the working folder, which only this repository has, and refused
  anywhere else with `Refused (STACK_INDEX_REFUSED): there is no index.json in "stack-index".`; `mnema stack add` takes
  a folder, an archive or the address of a whole repository, so an example's subfolder could not be fetched by address
  either. The package now carries the index and the example stacks it lists (`dist/stack-index/`, written by the build
  from `stack-index/index.json` and `packages/stacks/examples/`, a byte-for-byte copy), and `mnema stack index` with no
  folder reads it: each entry's folder is inside the installed package, and its digest is the one `mnema stack add
  <folder> --dry-run` shows. A folder given is read as before; one with no `index.json` is refused saying what an index
  is and that, with no folder, the one that comes with mnema is read. The extension's `mnema.stackIndex` now defaults
  to empty, meaning that index; set, it is passed as before. A test holds the built-in copy to the repository's file and
  folders and to the digests (`the-built-in-index-is-the-repositorys.test.ts`).

## [0.1.4] - 2026-10-29

### Added

- **The VS Code extension says in its status bar tooltip when the command line it calls is on another version than
  the extension.** It compares the version the command line already prints with its own by major,
  minor and patch (a pre-release suffix is ignored). An older command line gets "update the command line" with a
  link to the install page, or "set `mnema.command` to a newer one"; a newer one gets "update the extension"; the
  same version gets nothing. No notification, no network (`versionNotice`, `packages/vscode/src/status.ts`).

- **`mnema init` asks, at a terminal, which files an agent host reads the mnema instructions are written into.** The question
  comes before the founding and lists `AGENTS.md` and the three rule files of mnema's own (Claude Code, the `.github/instructions`
  file for VS Code and Copilot CLI, and Cursor) with the hosts that read each, as `docs/cli-reference.md` names them: Enter
  writes all four, numbers write those, an answer not on the list is asked once more and then refused (`HOST_FILES_NOT_UNDERSTOOD`)
  with nothing written, and Ctrl-C or Ctrl-D founds nothing, writes nothing and exits 0 (the project and the home are byte for
  byte as they were). With no terminal (a script, a pipe, an agent's shell), with `--all-hosts`, and in a project already
  founded, nothing is asked: the output of a founding without a terminal is the one it always was. A `CLAUDE.md`,
  `.claude/CLAUDE.md` or `GEMINI.md` that already exists still gets the block whichever files were chosen.
  **The files on disk are the choice.** `mnema doctor`, `mnema instructions --check` and `--remove` look at the offered files
  that hold the instructions, and say the others are missing only when none of the four does; `mnema instructions` updates
  those, and where none holds them it asks the same question at a terminal and writes all four without one.
  `mnema instructions --all-hosts` writes all four whichever are there. What this costs: a file of yours with no block does not
  count as chosen, so with two or more chosen, taking the block out of one of them is not reported by `doctor` (the others
  still hold it); with only one chosen, taking it out is reported, and `doctor` names all four. **A pseudo-terminal counts as
  a terminal.** `init` asks when standard input and standard error are one, and no host leaves a variable in the shell of its
  agent that this project has measured (the environment read is the MCP server's, and Codex and OpenCode leave none of the
  marks looked for), so an agent whose shell is a real pty (an editor's integrated terminal, a node-pty) would wait at the
  question: an agent that runs `mnema init` there passes `--all-hosts`. The instructions block, versioned, says nothing
  of it. Measured on the built binary under a pseudo-terminal: Ctrl-C and Ctrl-D at a question reject the read with
  `ABORT_ERR` at once, and the shared `ask` gained one line, `process.stdin.ref()`: the menu the bare name draws leaves
  standard input unreferenced, and the question asked after it (`mnema`, then "establish a project here") ended the process
  with exit 0 in the middle of the question. The verbs that already ask (`decision review`) still end with "Aborted with
  Ctrl+C" and exit 1.

- **The record says when no client announced the agent's name.** A client that never sends `initialize`, as the MCP
  2026-07-28 revision allows, or whose handshake names nobody (no name, a blank one) is written under the server's default,
  `unknown-agent`, and until now that read exactly like a name a client announced, and like a client announcing that very
  word. The run such a connection opens now carries a new kind, `run.unannounced` (`payload.handshake`: whether a handshake ran
  at all), appended in the same append as its `run.started`, with the run as its subject; it marks the run for
  the key that signed it and no other, and only where that key's `run.started` opened the run; the run's facts are its own
  facts, its `run.ended` included, and two marks of one run mark it once whatever their `handshake` says
  ([`FORMAT.md`](packages/chain/FORMAT.md) §6.9). A name a client announced, the word
  `unknown-agent` included, writes no mark and no new bytes, and neither does a write an agent key signs. `mnema show`, the
  opening document, `mnema audit accountability` (and the `audit_accountability` tool, as `unannounced` beside each agent's
  count) and the record page say *no name announced in an MCP handshake* beside such a name; `mnema verify` counts those facts
  apart from the declared names, as `unannounced-which`, with a clause in its verdict line, and the second reader says the same
  counts under §6.9. The published vectors are 39. **The cost, for a binary from before this kind:** mnema 0.1.3 refuses a
  record that holds a mark by naming the kind, and that refusal is not a note: its `mnema verify` says `local integrity
  FAILED` and exits 1, the whole tail that holds the mark UNREADABLE to it, in the public tree or the private one, wherever
  the run was written; its `mnema brief` fails in a clone that holds one, and a GitHub Action pinned to 0.1.3 goes red on
  every pull request of that repository. Upgrading the binary is the way out. The mark is born only of a client that sends no
  handshake or announces a blank name in it, and none of the hosts whose handshake is measured (Claude Code, Codex, the
  Copilot CLI, Gemini CLI, OpenCode) does that today: each sends `initialize` with a name, so a repository whose agents run
  in them writes no mark, and 0.1.3 keeps reading it. VS Code's agent and Cursor are not measured.

- **A recording of `verify` catching a changed word.** `recordings/a-tamper-caught.sh` records a decision, accepts it, runs
  `mnema verify` (green), changes one word of the decision in the record's own file with `sed`, and runs `verify` again: the
  verdict is `local integrity FAILED`, the issue is `entry hash mismatch` at the event, and the exit code is 1. The README's
  "Watch it" shows it beside the first record, the proof on the site's landing now shows it instead of the write refused, and
  `docs/what-it-proves.md` shows it under what holds, with the caption that a cut taking the newest events together with their
  checkpoint is not caught. The site carries every GIF of `recordings/`, so a page of `docs/` can show one. The suite runs the
  script again against the built binary and holds its screen to the cast, and holds that this one shows the failure.
- **A recorded decision offers its address and its replacement, and does neither.** In the comparison of 27 October the 40
  decisions an agent recorded carried no `governs` address, and one session left a draft and its refinement in force together.
  After "Recorded decision ADR-n (id)", the reply of `record_decision` now lists the paths of the project this connection was
  asked about (`governing_rules`, and the edits `rules_before_an_edit` was handed; at most ten, the latest first, kept in memory
  only) with the `link_knowledge` call that would address the decision at the latest, and `mnema decision record <title> <rationale>` and the tool
  both name each decision the new one cites (a full id or an `ADR-<n>` label) that a supersede could replace, with the call that
  would replace it: `decision_transition` in the tool, `mnema decision supersede <old> <new> --reason "..."` on the command
  line. One function reads the citations for both doors; a decision is offered only the decisions of the tree it landed in (the
  gate finds a successor in the tree of the decision replaced, so a call across trees would be refused, and a public decision
  is offered no title out of a private one); at most five are named and the rest counted. Every value the tool's call quotes is
  written as JSON, so a path with a quote or a line break is linked as exactly that path when the call is made as offered.
  Nothing is linked and nothing is moved by recording, and the command line, which has no connection, offers no address.
  What it costs: after one consultation of one path, the reply of `record_decision` grows from 240 to 436 bytes (the offer is
  196), and each further path adds its own length and a comma. No kind, field or event changes, and no tool description.

- **`read_record`, `show` and the opening name the decision a decision replaced.** They handed back `supersedes` as a bare id,
  and in the comparison of 27 October the sessions that read the record through the MCP tools did not tell the story of a
  replacement in 2 of 2, while those that opened both ids by hand told it in 2 of 2. The link is now named, by one reading shared
  by every door, with the label, the title and the state the other decision is in now: `read_record` and `show --json` add
  `supersedes` and `supersededBy` as `{ found, id, adr, title, state }` beside the raw ids in `record` (`found: false` with the `id`
  alone when no tree read holds it, said and not left out), `show` prints `supersedes ADR-<n>: <title> (<state>) · <id>` and
  its twin, and a decision in force that replaced another carries `supersedes` in the opening's JSON and ends its line in the
  committed brief document with `supersedes ADR-<n>: <title> (<state>)`: one more field of the same line, so a rule is still one line.
  Only the immediate decision is named, never the chain behind it and never its rationale. Nothing about the record changes: no
  kind, field or event, and no tool description.
- **`governing_rules`, the rules pushed at an edit and the record page name the decision a rule replaced.** The previous entry
  named it in `read_record`, `show` and the opening, and left three doors that tell the same rule without it. A rule that
  replaced another now carries `supersedes` as `{ found, id, adr, title, state }` in each rule `governing_rules` lists, and ends
  the line the rules pushed beside an edit (and the rules file written for another host) with `supersedes ADR-<n>: <title>
  (<state>)`, in the same words and the same reading as the opening, still one line per rule. In the record page `mnema site`
  writes, the two links of a decision that replaced or was replaced by another now carry the other decision's title and state
  after the label, and say `(not in the trees read)` where the page does not hold it. What it costs where bytes are counted: a
  rule that replaced nothing adds nothing; a rule that replaced one adds about 36 bytes plus the replaced title, 89 to 252 bytes for
  the six replacements this project's own record holds (a mean of 199). The title named on those lines is cut at 120 characters
  and ends in an ellipsis, so a replaced decision with a very long title (the field takes 64 KB) cannot make the line that
  replaced it stop fitting and be left out of the text; `show` and `read_record` carry the title whole. No kind, field or
  event changes, and no tool description.
- **The rules of the record reach the model at an edit in Codex, Qwen Code and OpenCode.** Until now only Claude Code was handed
  the rules addressed at a path beside a write that goes through; the other hosts got the opening and the refusal, and the
  arrival measurement read `not arrived` at an edit for all of them. `mnema before-a-write --host codex|qwen|opencode` now answers,
  where no rule refuses the write, with the rules addressed at the paths it touches as the reply's `additionalContext`: the notice
  the MCP tool composes for Claude Code, from one reading and one composition shared by both doors, cut at the host's own ceiling
  (Codex counts bytes) a whole rule at a time, with the paths a long patch could not fit counted in one sentence. In OpenCode the
  plugin module keeps what the gate answered for the call and appends it to the call's result. The fact that the push was live
  (`channel.served`) is recorded the first time a session of the host is handed the rules and not again for it, remembered in a
  small file beside the session's journal on this machine (outside the record, 0600, pruned with the journals, made with an
  exclusive create so that parallel hooks of one session leave one fact); a payload without a session id is handed no rules, and the
  verb says so on its second stream. `mnema switch off edit-rules-push` stops it. The host table has a new column, `pushes`, which
  is not a rung: yes in Claude Code, Codex, Qwen Code and OpenCode, held by a test of each; Copilot CLI and Gemini CLI have it too, by the hook after the write (below), and VS Code and Cursor do not. The cells of
  `docs/rule-arrival.md` for the three hosts at an edit are now `arrived`, read from what the host put in the conversation from the
  call on (never from the whole request, which already carried the rule from the opening), and the same read with the push
  switched off finds nothing. VS Code and Cursor are not handed the rules at an edit yet.

- **The rules of the record reach the model at an edit in Copilot CLI and Gemini CLI too.** Their hook before a write answers a
  decision and has no field for text, so the rules ride in the hook that runs after the write: `PostToolUse` in Copilot CLI (a
  top-level `additionalContext`, with the command ending in `exit 0` as its gate does) and `AfterTool` in Gemini CLI
  (`hookSpecificOutput.additionalContext`). Both run a new verb, `mnema beside-a-write --host copilot|gemini`, which composes
  the text with the same functions as `before-a-write` and the MCP tool, under the same switch (`mnema switch off
  edit-rules-push`) and the host's ceiling, and records `channel.served` once for each session of the host, remembered the same
  way. It is a verb of its own because `before-a-write` run after a write would record a second `channel.refused` or
  `channel.asked` for a write already refused or asked about: this one never refuses or asks and records no such fact. A payload
  with no session id is handed no rules; a `mnema` too old to know the verb leaves the write and the session as they were. Copilot
  CLI's hook starts no `mnema` where no rule of any tree has an address (the same pre-filter the gate before a write uses), and
  Gemini CLI's script reads the stored lines itself before either of its two processes (`--identify` and the verb), counting the
  `governs` links as well, and starts neither where no rule in force is addressed at the path (in a project with a record and no
  address, a write cost 76 ms more with the hook than without it, median of 6 rounds alternating the orders, where it cost 480 ms
  before). Both give the verb 6 seconds, where the host's own kill would stall the session for 15 (a `mnema` that never answers: the write goes through,
  no fact is left). Where a rule does have an address, the second process costs about 250 ms per write (median of 25 rounds
  alternating the two orders, 247 ms for the gate alone and 503 ms for the gate and the hook after it, one machine). The
  host table's `pushes` cell is now yes for both, held by the arrival cases, and the cells of `docs/rule-arrival.md` for the two
  hosts at an edit are `arrived`, read from the result of the write alone, with the same read finding nothing when the push is
  switched off. VS Code and Cursor are not handed the rules at an edit yet.

- **The host contract measures whether a rule reaches the model, by where it is kept and by moment.** One rule carries a
  sentinel, and each of the six hosts the contract starts without an account (Claude Code, Codex, OpenCode, the Copilot CLI,
  Gemini CLI and Qwen Code) is asked whether the sentinel is in a request it sends its model, with the rule kept in `AGENTS.md`,
  in the host's own instructions file, behind an `@` import, behind a mention in prose, and in the mnema record, and with a
  control that keeps it nowhere. The moments are the start, late in a session of three calls (each host's own history is read,
  not supposed), after a compaction the stand-in provokes and answers with a summary that does not hold the rule, and at a
  permitted edit. A cell that could not be measured says why: the Copilot CLI ends its run at the summary. Gemini CLI asks for no
  summary in a one-prompt run, so its compaction is read in a second run that resumes the session (`--resume`). The cases take `files` in each host's spec to build the arms, and a script of several turns in
  the stand-in of each protocol. The result is `docs/rule-arrival.md`, generated from the table the cases hold and held to it by
  a test of the main suite; the control must never arrive. The cases run in each host's job, on the pinned version on every
  pull request and on the newest every week.

- **The page that says where a rule arrives has its sentence per host generated from the same cells as its table.** What each host did
  (where the rule arrived, at which moments, where it did not) is drawn by `renderTheProse` from the table the cases hold, between marks of
  its own, and held to it by the test that holds the table; what a person writes per host is only the mechanism, which a test refuses to let
  say whether a rule arrived. In Gemini CLI the cells after a compaction are now readings, from a second run that resumes the session
  (`--resume latest`): the host compacts the restored conversation, and the request after the summary carries the rule where it is kept in
  the instructions file, behind an `@` import and in the record, and not where it is in `AGENTS.md` or only mentioned, as at the start. The
  reading is of a resumed session: the plugin's start runs again and its text is in the turn the compaction keeps.

- **`FORMAT.md` section 4 lists `locks/`.** The directory a writer creates at the first append (the lock of each tail, the note of which
  heads a tail last cited, the projection a reader keeps) was in the tree's `.gitignore` and nowhere in the layout of the document. It is
  there now, as not part of the proof and never read by a reader, and a test founds a tree, writes to it and reads it, and requires every
  entry at its root and in `locks/` to be named by the listing. Nothing about what a reader reads changes.

- **`docs/cli-reference.md` has a table of the exit codes.** `0`, `1`, `2` (the `SubagentStop` hook only), `70` (an internal error) and `127`
  (the plugin's launcher could not start `mnema`), each with who ends with it, held by a test that reads `70` from `INTERNAL_ERROR_EXIT`,
  `1` from what `fail()` sets, and the others from the files that set them, and that refuses a literal exit in the source that the table omits.

- **The VS Code extension has a "What To Do" pick, a "Why Is This File Like This?" command and a mark on the `.mnema` folder.**
  `mnema: What To Do` (the Command Palette, the `...` menu of the awaiting view, a link in the status bar's tooltip) is a quick pick
  made of one `mnema status --json` read when it opens: a line per decision awaiting a judgment, in the order `mnema` gave, each
  opening that decision whole, and a line `N more await a judgment` when `mnema` counted more than it listed (it serves 20, and its
  count also holds skills and tasks); with no record it offers a terminal, with no command it offers the setting, and it has no line
  that judges and recommends nothing. `mnema: Why Is This File Like This?` (the Explorer's and the editor's context menu, the
  palette), over a file of the open folder, runs `mnema why -- <path>` and shows what it printed in a read-only document under a
  header that says what was asked and when. In the Explorer the `.mnema` folder wears the badge `M` and the accent of the front page
  (the colour `mnema.recordFolder`, which a theme can override) with a tooltip that says what the folder is; no file is marked,
  because the command line does not list the addresses its rules cover and an unmarked file would look as if no rule reached it. The
  mark is a comparison of two paths: it starts no process. The check in a real editor opens the why document over a committed file.

- **`mnema site` writes under the record by default, and git leaves it out.** With no `--out` the page is written to
  `.mnema/site/index.html` (the folder is the record's own, found by discovery, even from a folder below the project), and
  the record's `.gitignore` gains `/site/`: a new record has it, an older one is given the line when `mnema site` or
  `mnema init` runs (`init` in a project that exists now says it added it), and `mnema site` adds it before the page is
  written. Before, `--out` was required, and a `git add .mnema` after writing the page to the obvious place staged it. An
  `--out` inside the record and outside `site/` is refused (`OUT_IN_THE_RECORD`), resolved through links, with nothing
  written; one under `site/` is taken. `mnema doctor` asks git whether `.mnema/site/index.html` would be ignored (it says
  to run `mnema init` where the `/site/` line is missing, and that a rule re-includes the page where it is there) and whether git tracks files under `.mnema/site/` (it names the count and `git rm -r --cached
  .mnema/site`, and never runs it); it says nothing outside a repository or with no git. Both readers of the record skip
  `site/`, as they skip anything else at its root, and the format page lists it.

- **A site on GitHub Pages, built from the pages that already exist.** `site/` is a Starlight site in a tree of its own, with
  its own lockfile and pinned versions, outside the workspace and outside every published package. It holds no page of
  its own: the build copies the pages of `docs/` (title moved to the frontmatter, relative links sent to the site's page
  or to the file on GitHub at the commit) and the landing is made of the README's Why, Quick start, What it is not and
  What it proves sections and of the description of `@mnema/code`. The sidebar is the README's own Docs groups. The
  accent, the pictures and the favicon are read from `accent.mjs`, `docs/assets/` and the icon the extension draws; no
  colour or picture is written in `site/`. `/record/` is what `mnema site` writes of the committed record, from the binary
  built at the same commit, and the build stops when `mnema verify` does not pass. The footer names the version and the
  commit the site was built from, and `llms.txt` and `robots.txt` are generated beside the sitemap. Two cases hold the
  built site to its sources: no link goes nowhere, no sentence, colour or picture is the site's own, the footer is the
  checkout's version and commit, and `/record/` is byte for byte the page the command writes with `--back-link`. The
  sentence that the pages describe the next version is true on GitHub and npm and false on the site, which describes the
  published version: the source wraps it in `<!-- not-on-the-site -->` lines, the build takes out that stretch and nothing
  else, a marker that does not pair stops the build, and the built site is held not to say it. The theme reads at
  WCAG AA in both themes: the ground and the greys are the front page's `PAGE` and a ramp between its two ends, and
  the accent as text is the smallest mix of the other ground into `ACCENT` that reads at 4.5:1 on the ground and on
  every ground Starlight maps to a grey (the light accent was 3.48:1 on white as a link and as the button's fill). A
  case measures the pairs with a ratio of its own, and another reads the built style for a rule outside any layer. The
  footer reads "commit" and its sha with a space, and its link takes the accent. The landing shows the proof under its
  title: the output of `mnema verify` on this repository's record, produced by the binary at build time on the `.mnema/`
  of the commit (extracted outside the checkout, so an uncommitted change and the builder's private tree are not in it),
  and a recording copied from `recordings/`; the button labels come from the README's Docs. A
  fourth source of text, `site/copy.md`, holds the few words only the site needs (a caption), one line of at most twenty
  words each, and the case that holds the landing to its sources now reads every element of the `<main>` and every `alt`,
  `title` and `aria-label`, and finds nothing left over. No stylesheet of the site may draw text (a `content` with a sentence, or an `attr()`), and the verdict
  on the landing is one, with the first twelve characters of the commit as the text of its link. The hero then carries the line the Quick start opens
  with (`npm i -g @mnema/code`, as a code block whose copy button copies exactly it), the README's three cards (Remember,
  Enforce, Prove) and, after the proof, the four steps of How it works, each read from the README and stopping the build when
  its shape changes (a table of other than three columns, a step with a link, other than four steps). The title in the
  head of the site is the wordmark of the banner, the same letters drawn from the same rows without the chain of cubes,
  in the accent of each theme. One social card serves every page: `socialCard` in `.github/the-front-page/draw.mjs` draws
  the banner's wordmark and cubes on the dark page with the README's line and paragraph as its only words, and the build
  rasterizes it to `og.png` (1200 by 630) with `sharp`, which `astro` already installs and `site/package.json` now names
  at the version the lockfile holds, so the set of packages in the lockfile is the same. Every page declares it in
  `og:image` and `twitter:image` at its address on the published site, with its size and the README's line as the alt;
  the landing is `og:type` website and the others stay articles. The 404 is a page of the site's own
  (`site/not-found.md`): a line of `site/copy.md` and links, with the labels of the README's Docs, to the install page, to
  how each claim is held, to the page that verifies itself and to `/record/`. The record page is an item of the sidebar's
  Verify group, after the page that describes it, under a label that `site/copy.md` holds, and the build stops when that
  group or item is not in the README.
- **A `Site` workflow.** On a pull request that touches what the site is made of it builds the site and runs those two cases
  (it is not a required check, and the path filter is inside the job). After a release it builds the commit the release tagged
  and deploys it to GitHub Pages from a job that holds `pages: write` and `id-token: write` and no secret; the site
  describes the published version, and a deploy that fails touches no publication. `site/` has a weekly Dependabot entry and
  is read by the advisory scan beside the workspace lockfile.
- **`--back-link` on `mnema site`.** Puts one link back to the address at the top of the page it writes, for a page that
  sits inside a site, labelled "Back" (the label is fixed): an `http://` or `https://` address, or a path on the same site,
  with the address escaped. A protocol-relative `//host`, a backslash, an `https:` with no `//`, any other scheme
  (`javascript:`, `data:`) and an address with white space are refused before anything is written. Without the option the page is byte for
  byte the one the command wrote before. The site's `/record/` is built with it, pointing at the site's root.

### Fixed

- **The Action fails a pull request that edits a file a rule in force refuses a write to, until a person other than the author
  approves.** `require-approval-for-asks` failed the check only where an `asks-for-a-person` rule addressed a changed file: a file
  an accepted `refuses-a-write` rule addressed showed in the comment ("a write is refused by ...") and the check passed. It now
  fails the same way, on the same reading of the base and the head (a rename under both paths, a removal, a rule the pull request
  supersedes), with its own reason in the log and the comment ("a rule refuses a write to a changed file and no one but the author
  has approved"); a pull request that touches a file of each kind gets both reasons. The input keeps its name. Held by a case on a
  real record, run against the edit, the rename, the move with an edit and the removal, and by the cases of the judge.
- **The opening of a session lists a task blocked by the sweep of a session that stopped with no end only for 14 days.** `bootstrap`
  (MCP and the plugin's opening) and `mnema status` left such a task on the live list for as long as it stayed blocked, so old ones
  crowded the freshest work. A task blocked by the sweep (its reason is the sweep's own sentence, shared by the writer and the
  reader) and last seen more than 14 days before the read is now left out of `work` and `workTotal`, and `workSweptLeftOut` counts
  them; `mnema status` prints one line saying so. Nothing new is written, each stays whole to `read_record`, `show` and `search`, and
  a task a person blocked, or one whose block was lifted, is never cut. The age is counted from when the session was last seen, not
  from when the sweep ran.
- **The pages say who accepts a decision, and what was measured of each host's rules file.** The README and the two skills of
  the plugin said a person accepts a decision; with the switch `agent-accepts` on, which is the default, an agent may too, and
  its acceptance is recorded as its own. And the host tables (the README, `docs/install.md`, `docs/evidence.md`) called the
  rules file of Codex, Copilot CLI, OpenCode, Gemini CLI and Qwen Code "documented, not measured" after
  `docs/rule-arrival.md` had measured it: those cells now say it is held by the arrival case of the host, and the rung
  of those hosts no longer carries the caveat. Cursor, Antigravity, Factory Droid and Goose, which the arrival table does not
  measure, keep it.
- **The mnema instructions block survives a Markdown formatter that re-wraps it.** With prettier's `proseWrap: "always"` the block is
  broken at the print width, and every check read it as somebody's edit and refused to touch it. The text between the markers (and the whole of a file that is wholly mnema's) is now compared by its blocks: the lines of a paragraph
  or of one list item are one, and runs of white space are one space; a word changed, a list item taken out or two blocks run into one is still an edit and still refused. Checked against the real prettier with `always`, `never` and `preserve`.

- **Recording the same memory or observation twice answers with the one on the record.** A `capture_memory` or a `record_observation` repeated after a reply that never arrived wrote a second note with another id, as a decision did until it was fixed. A memory whose text is exactly the one being captured, or an observation with the same text, topic and `about`, in the same tree and not retracted (compared on the text a write stores, after the replacement of secrets), is now the note already there: nothing is written, and the tools and the `memory` and `observe` commands answer `Memory <id> is already recorded in the <scope> tree with this text. Nothing was written.` (or `Observation <id> about <about> is already recorded ... with this topic and text.`) instead of `Captured memory` or `Recorded observation`. The rule is in the core operations, so both doors and the copy of a host's memory note ask it, and a twin another session wrote meanwhile is seen under the tail's lock. The brief of a handoff is not looked for: each handoff writes its own, so the newest brief stays the newest handoff's. A memory written now keeps the projection of its tree up to date, as recording a decision does. A retracted note is not a twin, and a task is not looked for: two tasks with one title are two tasks. No kind, field or event changes, and no tool description.
- **The Action reads the rules of a pull request's files in one process, not one process per file.** It asked the rules command of the
  head and of the base for each changed file, which started the binary twice per file: about 0.8 s a file, some 160 s for a
  pull request of two hundred. It now calls the function the command is made of, once per path, inside its own process; the
  answer is the value the command prints (a test sets the two side by side at the head and at the base), and the rules are
  still the base's. Measured over this repository's record, 20 files took 16.4 s before, and 200 take 4.5 s after.
- **Gemini CLI's hook no longer falls silent when `mnema` answers before it has read the whole payload.** After a write and after a question to the person, the hook took any error from the child it started as "no answer", including a closed input (`EPIPE`), so a `mnema` that replied and exited 0 before the hook finished writing was heard as nothing, on a loaded machine and with a large payload. A closed input is now read as the Copilot handler and the hook's gate already read it: by the status and the output the program left.
- **OpenCode's plugin reads what `mnema` said after a question even when `mnema` left before reading the payload, and the "rules served" marker of a session is kept per host.** The plugin's reading after a question to the person took any error from the child it started as "no answer", including a closed input (`EPIPE`), which is how the Gemini CLI hook read it before; it now reads that by the status and the output the program left. Two hosts that hand the same session id shared one marker of the push having been live, so the second was told its session had been served and recorded no `channel.served` of its own; the marker now includes the host. A marker made by an earlier version is not found by the new name, so a session in flight records its `channel.served` once more.
- **Recording the same decision twice answers with the one on the record.** A `record_decision` repeated after a reply that never arrived wrote a second decision, with another id and another `ADR-<n>`, and nothing in the reply let the caller notice. A decision whose title, rationale and alternatives are exactly the ones being recorded (compared on the text a write stores, after the replacement of secrets, against the text the decision holds), and that is still `proposed` or `accepted`, is now the one already there: nothing is written, and `record_decision` and the `decision record` command answer `Decision ADR-n (id) is already recorded in the <scope> tree with this title, rationale and alternatives. Nothing was written.` instead of `Recorded decision ...`, with no address or replacement offered (the tool's answer says "already recorded" in its text). The rule is in the core operation, so both doors and every command that records a decision ask it once. A rejected or superseded decision is not a twin, and a differing alternatives text is a different decision. `decision import --write` reports a file whose words the record already holds as already in the record, instead of counting it as recorded and linking it to the existing decision (two identical files in one directory used to print "Recorded 2" and draw a `derived-from` from the second); `promote` of a decision the global tree came to hold meanwhile says so and draws no edge. No kind, field or event changes, and no tool description.
- **A task whose session nobody saw end is no longer closed as done.** A session that died with no `SessionEnd` and stayed idle for a day had its dispatch task completed with the same note a clean end writes, so a reader of the record could not tell "finished" from "vanished". The sweep now blocks the task instead, with a reason that says the session stopped with no end, when it was last seen and how many handoffs it recorded; `unblock` costs nothing if the session turns out to be alive, a swept session that dispatches again unblocks its own task, and one that comes back and ends with a `SessionEnd` has it completed.
- **The Action judges a pull request by the rules of its base.** It asked which rules address each changed file in the checkout of the pull request's head, so a pull request that superseded the `asks-for-a-person` rule on a file and edited that file passed the approval check, while the same edit alone failed it. The rules now come from the record as the base commit holds it, read from a temporary copy of its `.mnema/` (removed at the end) with the same binary, together with the rules the pull request adds, since a pull request can add protection and not take it away; a base with no record has none to read. A file the pull request renames is asked about under both of its paths, the one it left and the one it took, and the comment names it as `src/auth2.ts (renamed from src/auth.ts)`; a file it removes is asked about under the path it removed. The comment says where the rules were read. The workflow does not change: the base commit is already required in the clone.
- **The host contract holds the Copilot CLI 1.0.104.** The weekly run against the newest Copilot CLI failed on the weight of the 27 definitions: from 1.0.103 the host marks each one `defer_loading` (21 bytes each) and drops a `cache_control` from one, so they weigh 51,540 bytes and 11,942 tokens instead of 51,010 and 11,762. The pinned version is now 1.0.104 and the figure on the evidence page is the new one.
- **The check of the links after a merge no longer accuses a page the server did not answer for.** An address that ended on HTTP 408, 502, 503 or 504 after three attempts was counted as broken, as five badges were once when the badge host timed out; it is now listed as unreachable and opens no issue, like a rate limit (429) or no answer at all. A 404, a 410 or a 500 still count as broken.
- **A decision is the text its acceptance was made on, in every reader.** A second `decision.recorded` of an accepted
  decision's id, signed by any key (one of another identity its writer had founded itself included), replaced the
  decision's title, rationale, alternatives and author in `show`, `brief`, `search`, the rules a path is governed by, the
  record page and the Action's comment, while the decision stayed accepted on the note its first text was accepted with,
  and `mnema verify --require=signed` and the second reader passed and named nothing. The text of a decision is now the
  first writing in the merged order that the writer of its first accept, rejection or supersede had read, by its own tail
  and the tails it cites, and the first writing in the merged order while nothing has judged it (FORMAT.md §6.8): a
  writing dated back on a tail the accept never cited does not become the accepted text. Every other writing is not
  applied, whoever signed it, and both verifiers name it in the census (`decision-rewrite`), informational, exit
  unchanged. The product mints a decision's id when it records it, so no record it wrote holds a second writing; a binary
  from before this serves the last one, and an accept it made may have seen that last writing: if a writing dated back that
  it read precedes the honest one, this version serves the dated back one and names the honest one.
- **A note is the identity that wrote it first, in every reader.** The read and the write took a note's author from its LAST
  writing in the merged order, and `mnema verify` and the second reader from its last writing in the order of the tail ids. A
  key of another identity that wrote the same id again with a later clock took the note: its content and its author were
  served, and its retraction took the note out, while the census either said nothing or said that retraction was not applied.
  Every reader now takes the author from the first writing in the merged order (FORMAT.md §6.4): a later writing by another
  identity is not applied, the write refuses that identity's retraction (`NOT_THE_AUTHOR`), and both verifiers name the
  writing in the census (`foreign-rewrite`), informational, exit unchanged. The product mints a note's id at its capture,
  so no record it wrote holds such a writing.
- **`FORMAT.md` says what a waiver is.** §3 said the document did not describe the waiver, and that nothing in it told an authorized cut from tampering. It now says what a `tail.pruned` holds, that the writer checks it against the disk before the cut and a reader only by its declared fields, that it is an account of a WHOLE tail which this product's `verify` names beside a committed key with no tail, that it never cures a break or a `seq` gap on a tail still present, and that it is not permission. What authorizes a cut of PART of a tail is still not specified, and the second reader still reports such a gap and stops. The second reader's list of gaps and its page say the same.
- **`FORMAT.md` says which facts of §6.2 wait for a signature.** It said "two of the three" facts that change the set take effect only when signature-covered. Both readers gate seven kinds: a `key.revoked`, a `checker.retired`, an `agent.retired` and a `backup.declared` always, and an `identity.founded`, a `key.enrolled` and an `agent.enrolled` when it would restore a key a covered revocation removed. The paragraph names all seven.
- **`FORMAT.md` says that a move repeated byte for byte is not a divergence**, which is what this product's reading already did: it is a duplicated entry, which both readers refuse at the repeated `seq`.
- **`FORMAT.md` says that a published vector for an old `v` is an intention.** The table of vectors is held total by kind, not by `(kind, v)`, so nothing yet makes a new `v` bring its vector with it.
- **The second reader's page says what it does with the rest of a tail whose line it refused.** It folds every line it read, so the causes it lists can differ from the product's, which leaves the whole tail out of the folds; both refuse the record.
- **The counts the format pages spell are held to the artifacts.** The 39 vectors, the four aggregate digests and the twenty-seven points the second reader's writing found, as `FORMAT.md`, the verifier's page, `@mnema/chain`'s page and `docs/verify-without-installing.md` spell them, are read off `canonical-vectors.json` and the second reader's `gaps` by a test, so a vector or a gap added reddens the sentence that counts them.

### Changed

- **The install page is the install; each host is in `docs/hosts.md`, and Windows and macOS are in `docs/platforms.md`.**
  `docs/install.md` kept the binary, the check, the pinned version and where the package came from, and gained a table with one
  row per host: its rung and the line that installs it, with a link to the rest. The table is generated from the host table
  (`packages/code/src/host-names.ts`, whose every host now has an `install` that does not compile away), as the README's
  summary is, so the line cannot drift from the table, and a case holds that each command of a row is written, letter for
  letter, in a fenced block of the section it links to. The sections of the hosts moved, with their titles, to `docs/hosts.md`
  (`#claude-code`, `#codex` and the others now live there; a link to `install.md#codex` lands on the top of the install page,
  whose table leads to it), and the section on what the Windows and macOS jobs run moved, whole, to `docs/platforms.md`. The
  Qwen Code row of the README's summary now links its own section and says Plugin, not MCP server, as the page always said
  of it.
- **The block of instructions `mnema init` writes is now version `v3`: already formatted, with an example that runs, and with the
  supersede.** The files agent hosts read (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, the rule files) used to fail the
  repository's own Markdown `format:check` the moment `init` wrote them: prettier wants a blank line after the begin marker and
  before the end marker. The block now has both, and its examples are indented code (a fence of ours would be closed by, or would
  close, an unclosed fence of yours, and a second run would write a second block). Measured with prettier 3 over a project `init` founded: the
  five files that failed with the default configuration and with `tabWidth: 4, printWidth: 100` now pass. One file still fails
  under a `singleQuote: true` configuration: prettier rewrites the `applyTo: "**"` of `.github/instructions/mnema-instructions.instructions.md` to single quotes. The
  shell line where the tools are not connected is no longer a template with `<title>` placeholders but a command that runs as
  written, with `--alternatives` (a test runs it against the built binary and reads the decision back), and the block now says
  that a decision is not edited once recorded: a new one that replaces it is recorded and the earlier one superseded
  (`decision_transition` with `action` `supersede`, or `mnema decision supersede <old-id> <new-id> --reason "<why>"`), and the new one is then read as replacing the earlier one, which it names. `mnema
  instructions` replaces a `v2` block by this one in every file, and still refuses a block whose words you edited (a formatter
  that only re-wraps it is not an edit, as Fixed says). The text is 2,390 characters, 570 tokens, against 1,721 and 409:
  every host file that carries it carries 669 characters more. The Gemini extension's context file is generated from it.
- **The top `ok` of `mnema verify --json` is the verdict on the record.** It said that the command ran and found a project, and it was
  `true` over a record that was tampered with, so a script that read the first field took a broken record for a sound one. It is now the same
  as `record.ok`: `false` over a broken record, and `false` where a set of paths covered no record. `requirementMet` still says whether
  `--require` was reached, and the exit code is the one it always was. `docs/cli-reference.md` describes both fields in the section of `verify`.

- **A build of the site sends no telemetry.** `site/package.json` sets `ASTRO_TELEMETRY_DISABLED=1` in front of `astro build` and the site
  workflow's build step sets it in its `env`; a test refuses a script or a step that builds the site without it, and a workflow of any other
  name that builds it.

- **The README opens on the questions a record answers, and its Quick start reaches a rule in force and a green `verify` with no
  agent.** Under the headline, three questions (who decided this and why, what was turned down, has it changed since) come
  before the sentence about what mnema is. The Quick start's first block is the binary, the founding of the record, a decision recorded and
  accepted as `ADR-1`, the rule addressed at a path, and a check that the record is intact; the plugin is a second step, with the
  other hosts on the install page. A new test runs that block as written, through the built binary, in a sandbox.

- **`docs/first-record.md` is five steps, and the third ties the rule to a path.** The page founds the record, records a decision and
  accepts it, addresses it at `src/billing` with `link` and asks `why` about a file under it, hands the record to Claude
  Code, and checks it with `mnema verify`; what `init` leaves in the repository follows. Under each `mnema` command is every line it
  prints, and the test that held the old block to the binary now runs the commands of all five steps in one repository, in order. The
  `mnema search` of the old block is gone, because `why` shows the rule as well.

- **The install page says how to check the install and the package, and pins a version.** `mnema --version` and `mnema doctor`
  come first, then `npm i -g @mnema/code@x.y.z` with the number of the published version (`pnpm release:prepare` writes it, in
  that line and in the one below), then how to check the package: in an empty folder, `npm i --ignore-scripts @mnema/code@x.y.z`
  and `npm audit signatures`, which reads the packages installed in a project and fails with `EAUDITGLOBAL` on a global
  install. The long paragraph on `doctor` moved to the reference, which now also says it reports an own key left unprotected
  while an agent key exists. The VS Code extension's walkthrough, its empty views and its `mnema.command` setting said to
  install `@mnema/code` "from its source"; they say `npm i -g @mnema/code`, and the guard that kept that phrase out of the pages
  reads those two files too.

- **The VS Code extension shows the mnema M in the status bar.** Wherever `mnema verify` was read, the item wears the M of the
  console's wordmark instead of a book or an info mark (the level, strong or weak, stays in the word beside it); a failed
  check keeps the editor's error icon and an unreadable answer its question mark, so a record that does not verify never wears the
  mark as if it were ordinary. The M is a glyph of an icon font (`contributes.icons`, `mnema-m`) that `package` writes from the
  wordmark's blocks with no new dependency, as it writes the side bar's SVG; the check on the packed file refuses a font without the
  tables the editor's sanitizer asks for, and the check in a real editor finds the installed font and a bar whose text names it.
- **The page `mnema site` writes checks its own lists against the events it verified.** The decisions, notes and timeline were
  written by the command and nothing in the browser looked at them, so a green verdict stood beside lists it did not cover. Now,
  once the verdict is `verified`, the page derives the lists again in the browser from the files it verified, with the same
  TypeScript the command writes them with (the page's script now bundles the model and the projections it reads, and the build
  refuses a bundle that names a `node:` module or calls `require(`), and says `match` or names each difference by its item: a
  state word, a `data-state`, a card taken away or made up (also one without the class a card carries, and a paragraph put inside a list), a counts line added beside the real one, the text of a note, a badge, the counts, an entry of the timeline in
  another place, a move missing from a history, a sentence added outside every field. Over a record that did not verify it says the
  lists were not checked. It is not a second, independent reader (the Python reader verifies the chain and does not derive
  decisions), it reads no style, it does not read text outside the lists or an attribute or a wrapper added to a field, it holds the
  main thread for about one to two seconds after the verdict on a large record, and a page handed over by the party it checks
  carries the script that checks it. What it holds to the events is every element directly inside the decision list, the list of
  notes apart and the timeline (each must be an item the events give, with no text between), and each part of the page's body.
- **The VS Code extension starts far fewer `mnema` processes per reading.** The decisions awaiting a judgment come from one
  `mnema status --json` (with the `ADR-n` of each), and `mnema search` is asked too only when `status` served fewer than it counted,
  so the view still lists up to 200; the one `mnema show` per new proposal is gone, and with it the justification in an item's
  tooltip (which is now the ADR and the title: the whole text is in the document a click opens). `mnema --version` is asked at the
  start, on Refresh, when `mnema.command` changes, and in the reading in which a call came back with no exit code (which is how a
  command that vanished mid-session is told), no longer at each change of the record. `mnema verify`, `mnema verify --json` and
  `mnema switch` run at the start, on Refresh and after an act of the person's, and after a change of the record at most once in
  ten seconds with a last run at the end of a burst, so the bar is at most about ten seconds behind the record and its tooltip says
  when it read; they are not run while the item is switched off. `mnema stack list --json` runs only while the Stacks view is on
  screen, or on Refresh. Measured against a recorder in place of the command line: 8 processes to start with two proposals became
  5 (6 with the Stacks view shown), a change of the record 6 became 1, and twenty changes 1.6 seconds apart 120 became 32. The badge
  and the bar count decisions (what `status` also counts, skills and tasks, is not a decision to judge here, and What To Do says
  it exists). The path of `mnema rules` and `mnema why` goes after `--` (`mnema rules --json -- <path>`), so a file named `-x`
  gets its lens: before, the path came first and `mnema` read a file named `-x` as an option it does not have, so that file never had one.
- **The page `mnema site` writes reads like a page.** Each decision is a card (state, reasons, what was turned down, who
  recorded and who accepted it, supersedes and superseded-by as links, the history, the paths it is addressed at), with an
  anchor by its number (`#ADR-12`, only where no other decision on the page carries it) and a permanent link, and under it the
  public observations and memories that belong to it (a note taken back stays whole, with when, by whom and why; one that
  belongs to no decision is listed apart); a timeline lists each act in the record's order. Each act carries a badge worded as
  the show verb words it, `a person` or `agent <name>`, beside the identity. The page has a main, a link that skips to the
  decisions, a verdict announced as a status, keyboard focus that shows, a layout that reads at 360 px, and a light and a dark
  palette at WCAG AA (the dark verified green was 3.59:1 and the broken red 2.90:1) taken from the banner's accent and ground,
  with the accent darkened for small text by the rule the site's theme uses. With JavaScript, a filter opens on the decisions
  in force and narrows them by state, identity, agent or person, the day recorded, text and path (by segment: `packages/code`
  covers `packages/code/src/x.ts` and `packages`, not `packages/codex`), and says how many of how many it shows; without
  JavaScript every decision, note and timeline entry is listed, where a checkbox and a rule of style used to hide the rest. The
  A link to a decision the filter hides opens it by giving the filter way, a path typed with spaces around it is trimmed
  before it is matched, and every field of the record is drawn the way the show verb words it (an override, a bell or an escape
  is shown as an escape, a title is one line); the stored lines of a tail stay as stored.
  The verification now starts after the first paint. The stored events are no longer written into the page a second time: opening
  a tail draws its lines from the files the page already carries for the verification (the same text, a byte that is not UTF-8
  as U+FFFD), so without JavaScript they are not drawn. At this repository's own record the page went from 1,328,541 to
  1,042,443 bytes (321 KB to 261 KB gzipped), and a record of 2,112 events made by the product's own writers from 6,002,316 to 4,889,518 bytes.

- **The VS Code extension has a container of its own in the activity bar, with the M, and a badge.** The two views, now
  "Awaiting Judgment" and "Stacks", left the Explorer (below Outline and Timeline, collapsed) for a container titled mnema whose
  icon is the first letter of the console's wordmark, drawn into a monochrome SVG when the extension is packed from the same
  function that draws the store icon (the PNG is byte for byte what it was), and the container carries a badge with the number of
  decisions awaiting a judgment, as many as `mnema` says exist, nothing at zero or when the list was not read. Every command is in
  the category `mnema` and its title no longer repeats it (the palette still shows `mnema: Accept Decision`), `Add from Index`
  moved to the stacks view's `...` menu, and no welcome text has a link alone on its line, so no blue button. The container is in
  every folder and opening a view of it starts the extension (measured in VS Code 1.143.1), so the extension has one door to the
  command line, which starts no `mnema` process unless the folder holds a `.mnema` on the disk at that call: in a folder with no
  record the status bar item is hidden, no lens is drawn, the context key `mnema.cliMissing` stays false and a command says once
  that the folder holds no record. A new context key, `mnema.proposedRead`, lets the decisions view say that nothing awaits a
  judgment only when the list was read and understood: an answer with exit code 0 that is not the JSON the view expects (or the stacks view's, with `mnema.stacksRead`, which had the same gap) counts as not read, with no badge. The check that starts the packaged file in a real editor has a fourth scenario, which opens
  the container in a folder with no `.mnema`, and the file check reads the container's icon in the `.vsix` and refuses any `fill` or `stroke` in it that is not `currentColor` or `none`.
- **The VS Code extension's icon is the banner's M.** It was a cube; it is now the first letter of the console's wordmark, in the banner's accent and block style on its dark page, in a rounded square with a thin lilac border, with the same letter behind it in a darker lilac, shifted down and to the right, as a solid shadow. It is drawn from the rows the console draws (`THE_BLOCKS`), so the icon and the banner cannot drift apart. It reaches the stores with the next published version.

- **The VS Code extension's status bar item is short, and its tooltip is markdown.** The text is the level and, when decisions
  await a judgment, how many (`fully-signed · 2 to judge`, the same number as the container's badge); the count of channels
  left it, and a missing command reads "mnema not found". The tooltip has the level, a link to the container with the number
  awaiting, the lines `mnema verify` printed in a code block (for a failure also the first issues it listed), the channels off
  by name with a link to the page that says what they carry, when it was read, and links to Refresh and to the setting. What
  came from the command line or the record is escaped, so it cannot become a link, and the commands a link may run are the
  container, Refresh and the settings editor, never a verdict. A click opens the container in every state, the missing command
  included, and the item wears the theme's warning background when `mnema verify` fails. The new setting
  `mnema.statusBar.enabled` hides it; it is machine-scoped, like `mnema.command`, so a repository cannot hide the item that says
  when verify fails.

- **A decision opens whole in the VS Code extension, and is judged from the title of its editor.** Clicking a proposal (or
  picking a rule from a file's lens) opens a read-only plain text document, `ADR-n`, with what the command line's `show` verb answered
  (title, state, scope, who recorded and accepted it, when, the justification, the alternatives and the moves), the command and
  the time it was read at the top, read again at each opening and each reading of the record; its address carries the id, never
  the ADR number. What the record wrote is laid out by the rule the command line's `show` applies (one line for a title or a field, control bytes
  written as visible escapes), and the hour it was read is in UTC with the Z. While it is `proposed` its editor's title carries accept and reject, which go through the same note box and the
  same decision move as the buttons beside the items, one decision at a time; the context menu keeps them in separate
  groups. The note stays required in the format, the gate, the command line and the MCP server. In the extension the accept box
  starts with a true stamp, `<the day>, accepted in the VS Code extension, no reason typed`, selected, so Enter records it and
  typing replaces it by a reason; the reject box starts empty and needs a reason typed, and the stamp never carries what the
  record says. Each item has an icon for its state (a neutral one for a proposal, never a check mark; `package`, `warning` or
  `error` for a stack by what `stack list` reported) and a spoken name; tooltips are short, boxes and picks lose the `mnema:`
  prefix and the step counts, a scope is picked by a codicon and its name, and the toast after a verdict reads `ADR-2 accepted.`
  from the command line's own line (a line of another shape is shown as it came). The check in a real editor opens the
  proposed decision and reads the document.

### Removed

- **The VS Code extension no longer shows a message when a decision is proposed.** The badge on the container's icon and the
  count in the status bar carry the notice, with no interruption and no setting to bring it back.

### Security

- **The extension reaches the Visual Studio Marketplace by trusted publishing, with no token.** The release workflow's Marketplace job holds `id-token: write` and no secret and runs `vsce publish --oidc` (`@vscode/vsce` 4.1.0, the first version the Marketplace accepts it with; the `@azure/msal-node` override stays), after a Trusted Publishing policy on the publisher names this repository, `release.yml` and the `extension-stores` environment. Open VSX moves to a job of its own that keeps `OVSX_PAT` and cannot ask for the OIDC token, so no code of a third party runs in a job that can. The workflow no longer names `VSCE_PAT`; the guards refuse it back, an OIDC token in the Open VSX job, `--oidc` anywhere but the one job, and the two jobs joined (ADR-100).
- **`@azure/msal-node` is lifted to 7.1 by an override, closing GHSA-xcx6-jx8p-x3h5.** It reached the tree only through the VS Code extension's packing tool (`@vscode/vsce` -> `@azure/identity`, which still asks for 6.x), a development dependency that no published package ships. The workspace and the release job's own tool folder now resolve it to 7.1.1, the extension still packs the same twelve files, and the advisory scan no longer ignores the advisory.

- **`qs` resolves to 6.16.1 everywhere, closing GHSA-6pq8-jhm2-2vcw.** The advisory is a denial of service: `qs.stringify` with `arrayFormat: 'comma'` throws an uncaught `TypeError` on an array element that carries a non-callable own `toString`. The published package already received the fixed version through `body-parser` (the `body-parser` override and the 6.16.1 entry for `express`), and mnema's MCP server speaks stdio and never starts express, so the path was not reachable from `@mnema/code`. The one copy left at 6.16.0 came from the VS Code extension's packing tool (`@vscode/vsce` -> `typed-rest-client`), a development dependency that no published package ships; the lockfile now points it at 6.16.1, a version its range already accepts.

## [0.1.3] - 2026-10-26

### Added

- **The VS Code extension is published to the Visual Studio Marketplace and to Open VSX as `mnema.mnema`.** The release workflow
  packs the `.vsix` once in a job that holds no secret, checks that the manifest inside is one a store takes (publisher
  `mnema`, not `private`, an icon, a category, keywords, a banner, marked preview, a changelog and a one-line description that
  promises nothing the command line does not print), installs that very file into a real VS Code to see the extension start,
  attaches it to the GitHub release and publishes the same file to both stores, each from a job that asks for the
  `extension-stores` environment, so a person approves it. The two store command lines are installed from a committed
  lockfile with `npm ci --ignore-scripts` in a step that holds no token, and each store is published to with `--skip-duplicate`
  so a run that stopped halfway runs again. The icon is drawn by the build from the
  banner's cube, not kept as a binary. The publisher id moves from `felipesauer` to `mnema`, so the id is `mnema.mnema`:
  uninstall the 0.1.2 file installed by hand (`felipesauer.mnema`). The extension still needs the `mnema` command of
  `@mnema/code`. The guard that refused every publish now allows exactly that job and refuses a publish command or a store
  token anywhere else, in another job, or in that job without its environment (ADR-76, ADR-77).
- **The VS Code extension tells a missing `mnema` command from nothing pending, and its status bar has an icon, a label and the command's own words.** The extension asks `mnema --version` first; a command that cannot be started, does not answer as `mnema` does, or is older than 0.1.2 sets the context key `mnema.cliMissing`: the views say the command is missing and how to fix it (install `@mnema/code`, or set `mnema.command`) instead of "nothing is listed", nothing else is asked of it, and the status bar says "command not found" and opens the setting when clicked. The bar carries a codicon that follows the verdict (never a check mark or a seal), an accessibility label and the role of a button, and its tooltip is the text `mnema verify` printed, then the channels off. The bar reads the record's own verdict (`record.ok` of `mnema verify --json`, not the top `ok`), so an altered record or an empty `.mnema` shows the error icon and "verify failed"; `mnema.command` is read again at every refresh and when it changes, so a corrected setting needs no reload; a command that did not answer in 60 s is said so, not called "not found". A walkthrough of three steps (make the command available, `mnema init`, `mnema verify`) is added. The check that installs the packaged file in a real editor now opens three folders: with no `.mnema` (measured: opening the folder does not start the extension, so it runs no `mnema`; opening one of its views or running one of its commands starts it, and then it does), with a `.mnema` and a command that does not exist, and with a real record. `plugin/captures/vscode-extension-script.md` is the script for what no CI sees (hover, menus, themes, a screen reader).
- **A rule the project inherits reaches the path it addresses.** The record named in `.mnema/inherit.json` was read only for
  the brief, and only as titles. Its decisions in force are now read whole (rationale, alternatives, state, who accepted, and
  their addresses under `governs`, `asks-for-a-person` and `refuses-a-write`), and `mnema rules`, `mnema why`, the
  `governing_rules` tool and the gate before a write (the MCP tool and `mnema before-a-write`) list an inherited rule beside the
  project's own, each saying `inherited from <origin> at <commit>`; neither is chosen over the other. What a line calls
  inherited is the ADDRESS: the record that wrote the link, not the one that holds the rule, so a link the origin holds to a
  rule of the project is the origin's address for the project's rule and says it was inherited. One that refuses or asks
  applies as the project's would, only where it addresses the path (a write that creates a file under it included), and its
  sentence says the rule is addressed here by the record this project inherits; a refusal by a rule only the origin holds
  names the clone it opens in, since `mnema show <id>` finds nothing here. An inherited address that names nothing in this
  project is not a stale address here. `mnema rules` counts "in this project" the project's own record alone and the inherited
  addresses on a line of their own, by relation; `mnema brief` counts the rules the inherited record places at an address
  (govern, ask for a person, refuse a write) after the project's own counts, and says those are the project's alone. A
  record that does not verify at the pinned commit governs nothing, and `rules`, `why` and `governing_rules` say so. The
  switches stay the project's own. The verdict is kept for the life of a process; a project that inherits nothing pays one
  file test. Known limits: the `channel.refused` or `channel.asked` this project records cites only the rule's id, not that
  the address was inherited nor the origin and commit (and the id of a rule only the origin holds does not resolve here);
  `mnema rules-file`, the commit hook and `mnema aging` do not read the inherited record, and `mnema show` of a rule of the
  project does not list the addresses the origin holds for it.

- **The VS Code extension's commands have icons and short titles, and an empty view says what it means.** Every command carries a codicon, so the
  accept and reject buttons beside a decision and the add buttons of the stacks view are icons instead of the title's text, and the
  titles are short (`mnema: Accept Decision`, `mnema: Add Stack`); the command ids are unchanged, so a keybinding still works. The
  Command Palette lists them only where a workspace folder is open, and `mnema: Show File Rules` only over a file. Each of the two
  views has a text for a folder with no `.mnema` (it points to `mnema init`) and for a folder with one and nothing to list (the
  decisions view also links to the `mnema.command` setting; the stacks view says no stack is adopted only when `mnema stack list` was read, offers the two ways to add one, and says it has not listed the
  stacks when the command failed); which of the two applies is read from the disk. The two settings are described in markdown. A test now reads the manifest and holds all of this,
  and the check that starts the packaged file in a real editor reads the command list from the manifest it installed instead of
  from a second list. The buttons are grouped by meaning (accept beside reject; show, compare and check beside a stack, export in
  the context menu and remove alone in its last group; refresh in both title bars), and every input box and choice has a title, a
  placeholder that says what to type and stays open when focus moves.
- **Qwen Code opens its sessions with the record and refuses a write a rule refuses.** Installed as an extension
  (`qwen extensions install /path/to/mnema/plugin`, which converts the Claude Code plugin), Qwen Code runs the plugin's
  hooks file: the opening arrives in the system instruction of its first request, the server's tools are listed to the
  model, and a `write_file` or an `edit` where a rule refuses is not made and the model reads the rule. The command that
  refuses is new in `hooks/hooks.json` and starts only where `QWEN_PROJECT_DIR` is set, which Qwen Code sets for every
  hook (it also sets the variables of Claude Code and Gemini CLI, so neither can tell it apart). It refuses and nothing
  else, so a rule that only asks for a person is let through, and `mnema before-a-write --host` takes `qwen`. Held by a
  contract that starts the real Qwen Code 0.26.1 against a stand-in for its model, with no account, in a new job of the
  host contract. Qwen Code defers the server's tools, so, unlike the other four, no file pins the weight of the 27
  definitions it sends. Not run: an interactive session, `notebook_edit`, and what the plugin's other hooks (the count at
  the end of a response, the subagent hooks) do under it.
- **A compacted conversation is handed back what entered the record while its session ran.** A new `SessionStart` hook under the `compact`
  matcher runs `mnema recall --after-a-compaction --session <id>`, which prints one sentence (about sixty to a hundred and
  twenty tokens) read from the session's journal: the decisions that entered the record (read from the record since the session opened, by label and in the state they have now, so one recorded in the middle of a turn is there), the notes copied, the questions
  answered with no decision after, the files its calls wrote. A count and the record's labels, none of the session's words. It counts the decisions that entered the record since the session
  opened (a pull or another session's included, and the sentence says so), names five at most with `and N more`, and a label that
  two trees both number says its tree, as `ADR-1 (private)`; the notes' section on where the last session stopped says the same of its decisions.
  The `PreCompact` hook is gone: Claude Code discards what a hook says before a compaction, so `mnema tally` no longer
  answers that event. A new switch, `after-a-compaction`, on by default, stops the sentence.
- **`mnema recall` says where the last session stopped.** When another session that has stopped (its connection ended, or its
  journal has been quiet for 15 minutes) left a session journal on this machine in the last 24 hours, the notes open with a
  few lines (about a hundred tokens): how long ago it stopped, whether it wrote to the record (only a decision, a note or a
  task moved counts; a session that only edited files is said to have written nothing), its goal, the decisions it recorded by label and state, and what it left (files edited, files of decisions cited
  nowhere, questions answered with no decision after, tasks in progress). The plugin's hook passes the session's own id
  (`mnema recall --session <id>`), so a session never reads its own journal back, for instance after a compaction. A new
  switch, `last-session`, on by default, stops the section alone.
- **The work a session hands to other agents is kept as one private task.** In the Claude Code plugin, a `PostToolUse` hook on the
  `Agent` tool and a `SessionEnd` hook run a new verb, `mnema dispatched`: the first dispatch of a session records a private
  task, `Work handed over in this session` and the instant, in progress; each dispatch records a private handoff on it, from
  `orchestrator` to the subagent type, with the call's short description as the brief and the path of a file the prompt cites
  when that file exists; the end of the session moves the task to done with the count of handoffs. The prompt is never recorded
  and nothing goes to the public tree. The task's id is kept in the session journal (a new `handedOver` field), so a resumed
  session reopens its task, and the next session that dispatches closes the tasks left by a journal untouched for a day.
  `mnema switch off agent-mirror` stops it (a new channel, on by default; it also does nothing where `session-journal` is off,
  and `mnema switch` lists it as `does nothing while session-journal is off` then), and a failure of the mirror never holds a
  dispatch. Where the journal's lock is not had in time (another dispatch of the session holds it), the mirror records nothing
  rather than go on without it, which opened tasks no one closed: it says so on the second stream, counts the skip, and the
  task's closing note says how many dispatches were not mirrored. The mirror's task is not taken for the goal of the session.
  A dispatch costs one `mnema` process: measured on this machine at a load of 9 on 16 cores, 340 to 430 ms for each dispatch
  after the first, 860 ms for the first (it opens the task) and 530 ms for the session's end, where the start of the process
  alone (`mnema --version`) took 220 to 260 ms; the numbers move with the load. A process that finds the journal's lock left
  by one that died takes it under a second lock, so two of them cannot both take it and open two tasks, and the `Stop` that
  keeps the journal waits for the same lock before it writes.
- **The page lists the credential formats the record's door replaces.** `docs/cli-reference.md` (What goes into the record) now
  names each class (`<SECRET:aws-access-key>` and the ten others) and the e-mail address, with what each matches. The table is
  generated from the door's own list, and a test fails when a class is added without a row.
- **A session journal, kept at `Stop`.** `mnema tally` now keeps, for a session whose hook names it (`session_id`), a small
  file at `<data directory>/sessions/<digest of the project>/<session id>.json`: a byte cursor into the transcript, so each
  `Stop` reads only the lines the host wrote since and not the whole conversation again, and, in ids and counts, what the
  session did with the record (decisions recorded since it opened and their state, notes of the host's memory copied, questions
  answered with no decision after, files holding decisions cited nowhere, files edited, tasks in progress, runs open, the goal
  and an outcome as a sentence of counts). Never a prompt, a message, a tool's output, a file's content, the environment or the
  answer a person chose. It is outside the record (no event, no signature, `verify` does not read it), disposable, pruned by age
  (30 days) and number (50 a project), and `mnema switch off session-journal` stops it (a new channel, on by default). The MCP
  server opens a run with the journal's goal when it knows one and closes it with the journal's outcome (a sentence of counts that says it is as of the session's last `Stop`), reading
  `CLAUDE_CODE_SESSION_ID`; the `resume` and `status` readings now print a run's outcome, which they never did. A run
  takes its goal and its outcome from the records of its own tree and from no other (a private run alone also asks the
  public tree whether a decision followed a question): a private task's title, and the
  count of private decisions or notes, never reach a run written to the public record. The file is `0600` and its
  directories `0700` whatever the umask, and a transcript the host rewrote is read again from the top when it shrank or when the first or the last 4096 bytes already read
  changed (a digest of each is kept); a rewrite that leaves both ends and the size alone is not told, which is what keeps a `Stop` from
  reading the whole file.
- **`mnema verify` names a reformat, and only when the signatures prove it.** A record a formatter or an editor rewrote is
  still refused, with the same exit and the same issues; one `reformatted` line beside them names the files and how to put
  them back (prettier, Biome, dprint and `pretty-format-json` indenting `tailproof.json`; an `.editorconfig` or
  `mixed-line-ending` setting CRLF). It is said only when the files, read back in canonical form in memory, verify with no
  issue and every line put back is covered by a signature, so a change laid out like a reformat, a recomputed hash, or the
  last events no checkpoint covers never get it. Nothing is copied or written. The Python reader refuses the same records
  and does not say it ([the second reader's README](packages/chain/verifier/README.md)).
- **CI runs the installed binary on Windows and macOS.** One job per system and per Node (24.15.0 and the latest 24)
  packs and installs the five packages, then runs `init`, `decision record`, `verify`, a clone checked out with
  `core.autocrlf=true`, the Python reader, `doctor` and the plugin's hook scripts on paths written the way each
  system writes them. [Windows and macOS](docs/platforms.md) says what is and is not run.
- **A stack install asks `skills-ref` about the skills it wrote.** When `agentskills` (the validator the Agent Skills
  specification publishes) is on the `PATH`, each installed skill folder is validated and the command prints one line,
  accepted or refused, with what it said; without it, the command says it did not run. It is not a dependency, a refusal
  does not undo the installation, and nothing of it is recorded.
- **The Python reader declares itself.** `packages/chain/verifier/pyproject.toml` names it, gives it the release's
  version and its Python floor, and holds the `ruff` rules CI now checks it with; it declares no dependency.
- **The instruction block says when work is a task and a handoff.** One more line (version `v2` of the block): work in
  flight is a task (`create_task`), and handing work to another agent is a handoff on it (`record_handoff`) with its
  brief. `mnema init` and `mnema instructions` replace the `v1` block they wrote, byte for byte, and still refuse one
  you edited. The file that keeps a plan, a handoff or a ledger is now recognised in any case of its name (`PLANO.md`,
  `LIVRO.md`, `PLAN.md`, `LEDGER.md`), `livro` included, so the line that names the command reading it in is no longer
  missed for a name written in capitals; `README.md` and `CHANGELOG.md` still start nothing.
- **A task carries what it is, and a handoff what the next agent must read.** `mnema task create "<title>" --description "<text>"`
  and the `create_task` tool's `description`, and `mnema task handoff <task> <from> <to> --brief "<text>"` and `record_handoff`'s
  `brief`, take up to 64 KiB of text. The text is recorded in the same call as an observation about the task (topic
  `description`, topic `brief`), so the format is unchanged, and the reply names the observation's id. `read_record`
  and `show` of a task now serve the description, the last handoff (from, to, and its brief) and the notes about it,
  newest first, with the count a cut of eight left out. `bootstrap`, `status` and `next_actions` say, for each task in
  flight, who has it (the `to` of its last handoff, or who started it) and the last thing that happened to it, on one
  line; `bootstrap`'s answer grows by 62 bytes (25 tokens) on the fixture the budget golden measures. Nothing here is
  signed beyond what a note already is: the description and the brief are notes, not fields of the task.
- **`refs` and `audit_refs` say what is at a path.** For an id no tree authored, read as a path under the project, the
  answer says whether the file exists now and the SHA-256 of its bytes (a directory is named and not hashed, and a path
  outside the project is not read, whether it is spelled outside or reached through a directory link that leads out;
  a link that stays inside is followed). An id that is neither a record nor a file says both, in that order. It reads
  the working tree and writes nothing.
- **`search` finds a decision by its `ADR-<n>` label**, as `show` already did.
- **The host contract measures what Claude Code and Codex send of the plugin's tools when they defer them.** With tool search on
  (the default of Claude Code from 2.1.304, `ENABLE_TOOL_SEARCH=true` before), the first request carries none of the 27
  definitions: their names in a system reminder (1,044 bytes, 387 tokens) and the host's `ToolSearch` tool (332 tokens). A
  search loads definitions into the next request: one is 644 tokens, the five that `record a decision` returned 2,539, all 27
  11,794 (against 11,610 with tool search off). Codex 0.161.0's search returns eight definitions in one namespace with the
  server's instructions once: 3,845 and 3,387 tokens for the two queries the case asks. The figures are equal on Claude Code
  2.1.296, 2.1.304 and 2.1.310; `docs/evidence.md` says what is measured and what is not (an interactive session, a model's
  own query). The case with tool search off now sets it explicitly, so it holds on a version that defers by itself, and the
  Copilot, Gemini and OpenCode figures of that page are the ones their pinned files hold.
- **What each host hands the plugin's server and its hooks is measured and held.** The host contracts now read, by name, the
  `env` of the server manifest as the server received it (Codex, Copilot CLI and Gemini CLI hand `MNEMA_AGENT_KEY` on with the
  value the manifest declares; in Claude Code a `MNEMA_AGENT_KEY` and a `MNEMA_HOME` set in the host's environment reach it), and the
  fields each host writes on the stdin of the hook that runs before a write (Codex, Copilot CLI, Gemini CLI, VS Code) or after
  one (Claude Code), against the ones the handlers read. `docs/evidence.md` has one row per host and says what was not
  measured (the `agent_key` option in VS Code and Cursor, and the payload after a question tool outside Claude Code).

- **`bootstrap` names the channels that are off on this machine.** The reply carries one more line, of its own beside
  the JSON, when a channel is off for the project (the two that begin off, until a person switches them on, or any a
  person switched off): `Off on this machine: <names>. Only a person turns one on, with `mnema switch on <name>`.` It is
  read from the effective state of the project's trees, so a channel a person switched on is not in it, and with
  nothing off there is no line. It adds 33 tokens to the reply; the server's instructions, the tool's description and the
  block committed into the repository are unchanged.
- **`mnema` with nothing after it says where the project stands and what is off.** It prints a short summary on stdout
  and exits 0 (it printed the whole catalogue on stderr and failed; `mnema --help` still prints the catalogue, and at a
  terminal the name still asks what you want to do): what the product does in a sentence, whether a project is founded
  here and how many decisions await a judgement, the channels that are off on this machine with the command that turns
  one on, and three verbs to go on with. Where the record or the switches cannot be read it says so in one line, and says
  nothing of what it could not read. `mnema switch` ends each off line with the command that turns it on, and
  `mnema init` names the channels that begin off in two lines before its "Next" line.
- **A page for the switches, generated from the table the code reads.** `docs/switches.md` lists every channel `mnema switch`
  knows, where it begins (on, or off until a person switches it on) and the command that flips it. The listing
  `docs/cli-reference.md` shows for `mnema switch` and the sentence of `plugin/README.md` that names the channels beginning off
  are generated from the same table and compared with it by a test: the listing said 14 channels and showed 12.

- **`mnema init` writes the mnema instructions into the files agent hosts read, and `mnema instructions` writes,
  checks and removes them.** A short block says when to call the mnema tools (`bootstrap` at the opening,
  `governing_rules` before changing a file, `record_decision` when a choice is settled, `capture_memory` for what the
  code does not show), that a decision is born `proposed` and a person accepts it, that a subagent hands its decisions
  back, the shell command where the tools are not connected, and what never goes in the record; it applies only where
  the mnema tools are connected. It goes into `AGENTS.md` (created where there is none), into `CLAUDE.md`,
  `.claude/CLAUDE.md` and `GEMINI.md` where they exist, and into three files of its own:
  `.claude/rules/mnema-instructions.md`, `.github/instructions/mnema-instructions.instructions.md` (`applyTo: "**"`)
  and `.cursor/rules/mnema-instructions.mdc` (`alwaysApply: true`). Every copy is the same text, 1,524 characters,
  between `<!-- mnema:begin v2 … -->` and `<!-- mnema:end -->`, after what a file of yours holds. A block whose text
  mnema did not write is left as it is and said (exit 1), as is a symbolic link that leaves the project or leads
  nowhere and a file that cannot be read or written (said with why and the command to try again; `init` still
  founds the project and prints the rest); `--remove` takes the block out without gluing the line you wrote after it to
  the one above, says "as it was" only when that is true, and deletes a file the block was all of; line endings
  (CRLF) are kept, and markers inside a fenced code block are an example, not a block; the alpha's `<!-- MNEMA:START -->` block is not recognized and is never touched: the block is added beside it and `--remove` leaves it. `init` writes the
  instructions only when it founds a project, so a block you took out stays out; `mnema doctor` names each file that
  lacks this version's block. The Gemini CLI extension carries the same text as its context file (`contextFileName`).

### Changed

- **The README and the install page say they describe the next version.** What has not reached npm yet is under Unreleased here.
- **The first read of a server with several projects open no longer opens the projects it does not work in.** Two
  questions are put to every project of the workspace, not only to the one the session is in: where the agent left off
  (its runs are in whichever project it wrote) and whether the count of calls is switched off. Both used to open each
  project's projection, which was most of what the first `bootstrap` cost with nine other projects. For a project the
  connection has not otherwise read, the server now keeps the answer to both, its runs and its channel switches, in a
  small file on this machine under `cache/` of the mnema home (`~/.mnema`, or wherever `MNEMA_HOME` puts it), never
  inside a project: a read writes nothing into a project it does not serve, and a `locks/tree-index.json` that arrives
  with a clone is never read. The file is derived and deletable, and the server believes it only while the project is as
  marked: the extent of its tails, the fingerprint of its sealed segments, the last line of each tail (so a checkout that
  swaps the live segment for another of the same size is seen) and the stamp of the code that folds them. A project that
  moved, or whose file is missing, damaged or holds rows that are not rows, is read as before. The first `bootstrap`
  over ten projects measured 74 ms before and 39 ms after, `resume` 66 ms and 34 ms (median of 15 cold starts each, the
  same machine, load average 8 on 16 cores); the answers are byte-identical to the ones the trees give, including when
  the last run is in another project than the first. The second call is unchanged. A tool that only reads may now
  leave this file in the machine's data directory, besides the projection of the project it serves and the local count
  of calls (`readOnlyHint` still means no byte of the record is written). The limit is the one of the projection file:
  an edit in place, to the same size, of a line before the last one of a live segment is not seen, and only
  `mnema verify` sees it.
- **Opening a session over a project with no stack is about 13 ms faster.** (Median of 15 runs, 211 ms to 198 ms, the same 1,789 bytes of document.) `mnema brief --hook` loaded the
  module that installs and inspects stacks on every run; it now loads it only where a tree has a stack receipts folder or
  a stack the record adopted, and prints the same document either way. `runBrief` in the library takes the reader of
  stacks with `outside: true` (`stacksReaderFor` hands it).
- **The local count of tool calls is written after the tool has answered.** The line used to be appended before the
  reply went out (about 21 microseconds an append, measured); it is now written in the next turn of the event loop, and
  any line still waiting is written first when the process exits, when the session closes on SIGTERM, SIGINT or the end
  of stdin, and when the count is read. A process killed by SIGKILL can still lose the lines that were waiting. Reading
  the count in the same process sees every call already answered.
- **The first read of a server that has several projects open is faster.** Every tree a cold server opens used to create the
  projection's tables, drop them as the first replay began and create them again; the tables are now made once per process
  (copied from a database image where the runtime offers `serialize`/`deserialize`, created in place where it does not) and a
  fresh database is not dropped before its first replay. The first `bootstrap` over ten projects measured 89 ms before and
  51 ms after (median of 15 cold starts, the same machine and load); the second call is unchanged. Nothing about the record,
  its format or what a read answers changed.
- **The MCP server starts from the projection the command line and the hooks already keep.** It opened every tree by
  replaying the whole record; for the two trees of the project it is in, it now opens `locks/projection.db` and takes
  only what was appended since, with the same checks every other reader uses (the stamp of the code, the size and
  modification time of sealed segments, the frontier of each tail), so a record changed behind the file by another
  process, a `git pull` or a checkout is read by the next call. The other projects of the workspace and the global tree
  stay in memory. The first `bootstrap` of a server over a record of 4,508 lines went from about 250 to about 40 ms
  (median of 21 cold starts, one project), and from 299 to 69 ms with nine other projects in the workspace; the second
  call is about 4 ms slower than before while the file's pages are first read, and the calls after it are equal. Because a tool that only reads now updates that file, `readOnlyHint` carries a second written
  exception beside the local count of calls: a cache derived from the project's own record, deletable (the next read builds
  it again), never a fact of the record, and the one thing it can miss is an edit in place, to the same size, of a line
  before the last of a live segment, which only `verify` sees. A live segment replaced by another branch's, even a longer one, is read again (the
  line a stored position ends on is read back and must be the entry it ended on), in the command line as in the server,
  and a file another process or version rewrote under a running server is taken again before the next answer. What the
  file does not see is an edit, in place and to the same size, to a line before the last one of a live segment
  (`mnema verify` is what rules on that).

### Fixed

- **`status` stops saying a question was left without a decision when the decision was recorded in the other tree, and names the run of each tree.** A session that wrote to the public and to the private tree leaves a run in each, and each run's outcome counted only its own tree: the private run said "0 decisions recorded; 1 question answered with no decision recorded after" when the decisions had been recorded in the public tree right after the answer, and `status` printed that run as the last one. The phrase in the private run now counts a question as left only when no tree of the project recorded a decision after it; the public run, which is signed and committed, counts the public tree's decisions only, so a decision that exists only in the private tree never changes a word of it. And `status` prints the last run of each tree that has one, the tree named ("In the public tree, last run ..."), where a session left runs in more than one. `--json` and `resume` are unchanged.
- **Only the process that settled a new key's identity says "This key founded an identity of its own".** Several first writes of one key made together all printed it, and only one of them had founded the identity: the others found it already recorded. They now say the identity already existed, founded at the same moment by another process of this machine; a fresh clone or a restored key that takes up its own founding says what it said before.
- **A write is refused once where Qwen Code is opened in a Cursor terminal.** Qwen Code hands its hooks the person's environment, so a session started in Cursor's terminal carried `CURSOR_VERSION` too, and the command for Cursor ran beside Qwen Code's: the same rule was handed over twice. The command for Cursor now stands aside where `QWEN_PROJECT_DIR` is set, and the case is held against the real Qwen Code in the host contract.
- **An agent's key is told by its fingerprint, not by where its file is kept.** `mnema key request --anchor <id> --key <file>`
  refused a key file kept in the agents' folder by the place of the file, so a copy of the agent's key kept anywhere else was
  asked for, and enrolled, as a person's key with nothing said; `mnema key enroll <line>` did not ask at all where the record had
  not enrolled the key as an agent. Both now refuse (`AN_AGENT_KEY`, before a line is made or anything is written) a key whose
  fingerprint is one this machine keeps for an agent (`agents/<name>/keys/` or `agents/<name>/retired/`) or one a record they
  reach enrols as an agent, and the refusal says which. It guards a person's mistake on that machine and proves nothing: a key
  kept only on another machine, or enrolled as an agent only in a record this one does not reach, is not recognised.
- **No door takes an agent key, in use or retired, into another role.** `mnema key enroll --checker <line>` asked only whether
  the key was a member, so a copy of an agent's key retired in the record went through, and the `checker.enrolled` it wrote
  left the record failing `verify` for good, since both readers refuse a retired agent key enrolled as a checker. It now
  refuses an agent key (`AN_AGENT_KEY`), retired included, as the record holds it and as this machine keeps it, before
  anything is written; `init` declines a key registered at the key root that the record holds as an agent's.
- **Both readers refuse a `key.enrolled` that names an agent key.** A key that holds the agent role in a record (from its
  `agent.enrolled` on, retired included) taken in again as a plain member, by its own identity or another one of the same
  record, signed as one, without the agent's limits; the two readers refused only what it later signed for another identity.
  `FORMAT.md` section 6.2 now says a key holds one role, and both readers, and the verifier page, refuse such an
  enrolment where it is written, naming it in the same words (`key-enrolled-names-an-agent-key` in `mutate.py`). It is a
  tightening after the first publication (section 7.1): records written by 0.1.0, 0.1.1 and 0.1.2 through every flow that
  enrols, retires and asks again for an agent key, and this repository's own record, hold no such fact, and a version from
  before it verifies such a record and refuses nothing. A record that never held the `agent.enrolled` can still take the key as
  a member, which `FORMAT.md` says.
- **`mnema verify` crosses the trees of a project for an agent key's retirement.** A retirement is a fact of the record that
  holds it, so a private tree that had not received one (a machine that wrote as the agent before it pulled the committed tree's
  retirement) verified what the retired key signed there afterwards and counted it as attested. `mnema verify` now reads the
  trees it verifies together (the committed one, the private one, and the global one with `--global`): an event signed by an
  agent key another of them retired, with an `at` later than that retirement's, is a break of the tree that holds it, named
  with the tree that retired the key, and is not counted as attested. A tree is read a second time only when it holds such an
  event. The second reader and the page read one tree at a time and do not make this cross, and no reader sees a retirement
  written in a tree it was not given; `FORMAT.md` and `docs/what-it-proves.md` say so, and that the output does not. The
  cross has two limits, said there too: `key revoke --agent` writes the trees one after the other, so what the agent signed in
  a tree between two of its retirements is refused in the tree retired later; and it compares the `at` the signing key wrote,
  so a leaked key that writes an earlier `at` passes it.
- **A `MNEMA_AGENT_KEY` set in the environment of Claude Code now reaches the plugin's server when the `agent_key` option is
  empty.** The manifest used to declare `MNEMA_AGENT_KEY` from the option, so an empty option set it to an empty value over the
  one the person had set. The manifest now hands the option on as `MNEMA_PLUGIN_AGENT_KEY` and the launcher makes it the server's
  `MNEMA_AGENT_KEY` only when it holds a name (an option with a name still wins, so whoever filled it signs as before); an empty
  `MNEMA_AGENT_KEY` counts as none. Codex, Copilot CLI and Gemini CLI, whose manifests name their host, are unchanged.
- **The files that name who signs are on the disk when their write returns.** A key's two halves, the local installation id
  and the anchor are now synced (`fsync`, and the directory that names a new file) before the write is reported done, as
  every entry and checkpoint already were; a power cut right after a first write could leave an identity the record carried
  events of without its key or its id.
- **A key root held by another write is refused under its own code on the command line.** `Refused (KEY_ROOT_BUSY)`, as the
  MCP server already answered it, saying nothing was written and to write again; it was a bare sentence with no code.
- **Every refusal the product wrote on purpose carries its code on the command line.** `Refused (TAIL_BUSY)`, `Refused (UNWRITTEN_INSTALLATION_ID)` and the
  rest, decided by the same question the MCP server asks of a throw (is it a coded refusal), and not by a list of two codes; they came out as a bare sentence.
- **A refusal, a request for a person, `governing_rules` and the rules pushed before an edit say when the rule they stand on was
  moved apart.** A rule two machines moved out of one state without seeing each other was shown in the state the last move
  leaves, and only `show`, `read_record` and the brief said it was disputed. Each now adds one line naming the rule;
  no verdict changes.
- **`mnema why <path>` shows every rule in force at the path, not only the ones that govern it.** A path under a rule that
  refuses a write or asks for a person read "0 rules"; each row now says what the rule does there (`governs`, `refuses a write`,
  `asks for a person`), and the JSON carries it as `relation`. `governing_rules` already listed all three and is unchanged.
- **`verify` refuses a key no writer puts in a line, a link, a checkpoint or a tail proof.** A key added beside `event`
  and `link`, inside a line's link, on a checkpoint line or in `tailproof.json`, with the line left canonical, is covered
  by no hash and no signature, so every one still closed and `verify` said "local integrity verified" (exit 0) where
  the Python reader refused the record. Both readers, and the page that verifies a record in the browser, now refuse it by name and in the
  same words (`top-level keys are ['event', 'forged', 'link'], not ['event', 'link']`), checked before the bytes so a
  re-spelled line with one is refused for the key; a stored block header with a key beside `header` and `height` is not
  read. `FORMAT.md` §4 says it, as a rule tightened after the first publication: records written by 0.1.0, 0.1.1 and
  0.1.2 hold no such key and verify as before, and an earlier version still verifies a record that has one.
- **`verify` and the Python reader name the same first cause on a line broken two ways.** A stored line whose `event` is
  no object and whose link carries a fifth key, a link that is a string, and a checkpoint or a tail proof under a scheme
  neither knows were refused by both, each for a different first cause: the product checked the link's keys before the two
  objects and the scheme after the bytes. Both now check in the order `FORMAT.md` §4 writes down (the line an object, its
  keys, `event` and `link` both objects, the link's keys; for a checkpoint or a tail proof, the scheme before the keys and
  the bytes) and say it in the same words (`event and link must both be objects`, `a checkpoint scheme this reader does
  not know: 'mnema-checkpoint/9'`). No verdict changes, only which cause is named first.
- **On Windows the plugin's hooks start `mnema`, and a rule applies to a Windows path.** Node would not start npm's
  `mnema.cmd` without a shell, so every command hook was silent and a gate under a rule answered that `mnema` could
  not be started; the handlers (and the OpenCode and Gemini plugins) now start it through a shell. An absolute path
  with a drive letter and backslashes (`C:\work\repo\src\a.ts`) was never read as lying under the project, so no
  rule addressed at a folder met a write there; it is now, the drive and the folders above the project compared
  without regard to case. A write is also placed by the system's own real path, which gives the long name for an
  8.3 short one and the letter case the disk keeps on Windows and macOS.
  A path with a drive or a share (`C:\x`, `\\host\share`, `\\?\C:\x`) is read as a Windows path only under a project root
  written that way (a Windows host always names its roots so); under any other root it is still one relative name, as before.
  A word that `cmd.exe` cannot be given safely (`"`, `%`, `^`, a line break), in the path of `mnema`, makes the hook
  not start it, and the refusal says so.
- **An address that is not an address is a refusal, not an internal error.** A `TypeError` with Node's code
  `ERR_INVALID_URL` (a signing-token address from the environment that does not parse, for one) is now said as an
  ordinary refusal with exit 1, and no report is offered for it; any other `TypeError` is still a fault.
- **A linked worktree reached through a symbolic link finds its private tree.** When a worktree's `.git` file names its
  git directory through a link and the `commondir` there is relative, mnema read the private tree beside the link
  instead of beside the real common directory; it now resolves the name against the real directory, as git does.
- **A handoff with no scope follows its task, and its brief with it.** It landed in the public tree even when the
  task was private, and a brief of up to 64 KiB went with it into what is committed. With no `--scope` (or `scope`),
  the `task handoff` command and `record_handoff` now record in the tree that holds the task, as a move does; when no tree
  holds the task (or, over MCP, several records do), the default tree is kept and the reply says so.
- **`next_actions` serves who has the task and what happened last.** The two facts were computed and the reply dropped
  them; they now follow the list of moves, one line each.
- **`show` and `read_record` count a task's notes the same way**, over every tree this machine holds: `show` read only
  the tree that holds the task and missed a private note about a public one.
- **A size refusal names the field the person passed** (`brief`, `description`), not the note's own `text`.
- **`link_knowledge` and the `link` command say a missing subject plainly for a relation that is not an address**: `No tree
  here holds <id>, so this link names nothing a reader can open. Check the id.` The wording about a rule and its
  address stays for the relations that are addresses.
- **`start` on a task in DRAFT says that `submit` comes first**, and any refused move names the one move from the
  current state that reaches a state where the action is legal, read off the transition table.
- **Linking a task to a path in the public tree no longer says "the rule it names".** It says "the task it names", and
  `link_knowledge` now prints, as the command line did, where the thing the link starts from lives when that tree does
  not travel (the result carried it and the server never printed it).

- A write of the block into an instruction file is not taken for a decision written there, and `AGENTS.md`,
  `CLAUDE.md` and `GEMINI.md` are not counted as decision documents of a directory `mnema decision import` reads.

- **`mnema check run --key` with a key that is not Ed25519 no longer calls it an agent's key.** The refusal says that
  a checker's key is an Ed25519 one, as it says for an agent's in the commands that enrol an agent.
- **`mnema doctor` reads the host's `.claude.json` where the host keeps it.** With `CLAUDE_CONFIG_DIR` set the file is
  `$CLAUDE_CONFIG_DIR/.claude.json`, and `doctor` read the one in your home directory, so it counted the wrong
  declarations of the mnema MCP server and listed the wrong projects.
- **The plugin's hooks no longer trust the first `node` of their PATH, and a gate that cannot decide a write refuses it where a rule addresses the path.**
  Cursor's command-line agent puts the Node it carries (24.5.0 on 2026.09.18) in front of the PATH of a plugin's hooks;
  `mnema` starts through `#!/usr/bin/env node`, died on its own floor at its first line, and the gate read that as nothing
  to say, so a write a rule refuses was made. Now the hooks ask the first `node` what it is and, below the floor, run
  `mnema` on the first one further along that PATH that takes it (the `node` beside `mnema` first), within three seconds
  and with a second for each `node` that hangs on its version. Where none does, or where `mnema` is there and exits
  non-zero, does not answer in ten seconds (six in Gemini CLI's script and OpenCode's plugin, which also ask again at the
  next write after one failed identification), or prints what no host reads, the write is refused with the reason and the
  fix, but only where a rule IN FORCE that refuses a write or asks for a person at it addresses that path (a rule only
  proposed, rejected or superseded does not count); any other path goes
  through, a project whose only links govern is never refused, and a rule taken back stops refusing. This holds in Cursor's
  agent, Codex, VS Code, Copilot CLI, and now in Gemini CLI's script and OpenCode's plugin too, and for a fault of a
  handler itself. With no `mnema` on the PATH, no project, or no rule that could meet the write, nothing changes. The
  handler that hands over the document tells the session that mnema could not run, with the reason. `mnema doctor` has a
  `node` topic: the first `node` on the PATH and whether it takes `mnema`, and the Node Cursor's agent carries where it is
  on the machine. A hook whose own `node` cannot start, or whose handler files are missing, is still read by the host as
  nothing to say, and Claude Code's call into the server is unchanged.

- **A checkpoint or an event in a tail that names another key than the one the tail belongs to is refused, by
  `mnema verify`, the Python verifier and the page.** A tail id begins with the fingerprint of its key, and only that
  key writes to it (`FORMAT.md` section 6, a new rule). Both readers checked a checkpoint under the key it names and bound
  its events to that key, and never asked whose tail they were in: a second key of the record, even one enrolled for
  the same person, could append its events to another key's tail and sign a checkpoint over them there, and the record
  verified. It is now refused as `tail-signer-mismatch` (not the tail proof's `signer-mismatch`), on a checkpoint and on
  every event of the tail, including those above the last checkpoint, in the same words in every reader. No record a
  mnema binary writes is touched: a writer names its tail and signs in it with one key. Records written by 0.1.0, 0.1.1 and
  0.1.2, with a person, an agent key, a checker, a second machine and a restored
  backup key, and this repository's own record, verify as before. A version from before this one still verifies a record
  that breaks the rule.
- **A `.pub` under `keys/` that holds no key is refused by name, by `mnema verify`, the Python verifier and the page, and
  the Python verifier no longer crashes on one.** A `README.pub` with text in it and a directory named `<fingerprint>.pub`
  stopped the Python verifier with a traceback, and a key file whose bytes are not UTF-8 was refused there; `mnema verify`
  read all three as a committed key with no tail, a note, and verified. Each is now refused under `FORMAT.md` section 6
  as a key file that *holds no Ed25519 public key*, with the reason (`it is not a file`, `not UTF-8 at byte N`, `no PEM
  public key in it`, `the PEM body is not base64`, `not an Ed25519 SubjectPublicKeyInfo`, and `it cannot be read` for a file with mode 000, which
  also stopped both readers with a traceback), in the same words in every
  reader, and is no longer counted as a key without a tail. Both readers read a key file by one written rule now, so a
  private key, or a key of another algorithm, is no key to either. No record a mnema binary writes is touched: records
  written by `main` and by this version, this repository's own record and the frozen fixtures verify as before.
- **A file under `keys/` whose name starts with `._` is skipped by both verifiers, as `.DS_Store` is.** It is the metadata
  macOS writes beside a file (AppleDouble), not a key, and refusing it made a record unverifiable for a copy that touched
  a Mac. Every other `*.pub` must still hold an Ed25519 key. `mnema doctor` names such a file so you can delete it.
- **`mnema verify` names every cause in a tail with a line it cannot read, as the Python verifier does.** It stopped at
  the first such line and said nothing more about that tail, so a second unreadable line, a checkpoint whose signature
  fails or a missing ownership proof beside it were left out of the verdict. Every unreadable line is named now, and
  so are the tail's ownership proof, the key its checkpoints and events name, and each checkpoint's own signature; across
  a missing event line neither reader walks the hash chain or folds a content root. The level stays `unreadable`.

## [0.1.2] - 2026-10-21

### Added

- **After a write in Claude Code, `mnema after-a-write` copies a note of the host's own memory into the private tree,
  and names the door of a file that holds decisions.** A `PostToolUse` hook on `Write|Edit` runs it behind a shell that
  reads the path out of the payload and starts nothing for any other path (about 6 ms per common write on a loaded
  machine). A note under this project's own memory directory in Claude Code (`projects/<project>/memory/*.md`, with `<project>` the
  main working tree's path as the host names it, so every worktree of a repository shares it, under `$CLAUDE_CONFIG_DIR` or
  `~/.claude`, or where `autoMemoryDirectory` points in your own settings or the project's `.claude/settings.local.json`)
  is recorded as a memory in this machine's private tree, with a marker naming the file and a hash of its content, once
  per content, under a new channel, `host-memory-mirror`, which starts ON (`mnema switch off host-memory-mirror` stops it):
  the one channel that writes without a verb and begins on, by a recorded decision. A note in
  another project's directory, the index `MEMORY.md` and a note of `type: user` are never copied, and nothing goes to the public tree. A file under
  `docs/adr/`, `docs/decisions/` or an `adr/` directory, or a `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, host rules file,
  plan, handoff or ledger whose new lines open as `Ruling:`, `Decision:` or a correction does, gets one line naming
  `mnema decision import <the directory or file>` or `record_decision` when the record cites it nowhere, once per session and file; it records
  nothing, and `mnema switch off decision-file-written` stops it. The line at `Stop` now also counts the notes copied
  since the session opened. `readHostMemory` in `@mnema/core` is the one reading of a memory file, for this and for
  `decision import --format claude-memory`. Two limits are known and left as they are: a project path longer than 200
  characters is compared by its first 200 (the host cuts the name there and adds a hash this does not compute), so two
  such projects that share those 200 are not told apart; and the name pattern `*plan*.md` also matches a name such as
  `explanation.md`, whose new lines still have to open as a decision does before any line is given.
- **The record carries an `.editorconfig`, and `mnema doctor` and the brief warn of the other tools that would rewrite it.** `.mnema/.editorconfig`
  sets `insert_final_newline`, `trim_trailing_whitespace`, `end_of_line`, `charset`, `indent_style` and `indent_size` to `unset`
  (no `root = true`, so nothing else of the folders above is cut); it is written where the README is (the founding, the `init`
  that completes a founded project, and the first signed write that grows a record with none), never over an existing file and
  never by a read or a refused write, and it is not part of the proof (`FORMAT.md` section 4). `mnema doctor` and the hook's brief
  also name a `.pre-commit-config.yaml` with a rewriting hook, a Biome, dprint or lint-staged configuration that does not leave
  `.mnema/` out, each with the line to add, and say when a file could not be read well enough to confirm; none of those files is
  edited. The `.prettierignore` is now written where prettier is declared: the project's own directory or the nearest one above it up to
  the git root, instead of the git root alone.
- **After a question the agent asked the person is answered, the agent is told which tool records the choice.** A new verb,
  `mnema settled`, answers a hook after the host's question tool ran with one sentence of fact beside the answer: that a
  question was answered, that `record_decision` records a choice it settled with the options not taken as `alternatives`,
  and that nothing was recorded from it. It records nothing and reads which tool ran, never the answer. The plugin declares it
  as a `PostToolUse` hook on `AskUserQuestion`, behind a shell that starts no process for any other tool (VS Code runs the
  plugin's hooks whatever their matcher says); the hooks files of Codex (`request_user_input`), Copilot CLI
  (`AskUserQuestion`), Gemini CLI (`ask_user`, `AfterTool`) and OpenCode (`question`, `tool.execute.after`) carry the same
  hook, documented and not measured. A new channel, `choice-settled`, is on until `mnema switch off choice-settled`. Held in
  Claude Code against the real binary, where the sentence arrives inside the question's result.
- **With `user-corrections` switched on, the answers the person gave to the agent's questions are proposals too.** At
  `Stop`, besides the openings that correct, `mnema corrections` records the option the person chose in the host's question
  tool (read from the result the host writes in the transcript, which the reader passed over before) and the prompt typed
  right after a response that ended in a question mark, each quoted with its question, as a `proposed` decision in this
  machine's private tree, titled `Answer: …`, with an email address in the title replaced by `<email>` as in the body. An
  answer that only assents or refuses ("yes", "ok", "go ahead", "pode") is not recorded. The channel is still off until
  somebody switches it on.
- **A subagent that begins is handed the brief of the session.** The plugin gains a `SubagentStart` hook that runs
  `mnema brief --hook` and hands the document to the subagent as it starts, byte for byte what the opening hands the session,
  under the event the host routes the reply by. It is the opening's channel and the opening's switch (`mnema switch off
  brief-document` stops both), and it is silent where there is no project. It is held against the real Claude Code binary; VS
  Code documents the event and reads the same hooks file, and was not measured on it.
- **`docs/evidence.md` carries a presence map.** For each host and each moment of the work (a choice settled with the person, the
  host's own memory, a plan or decision file, the opening, an edit, the end of a response, a subagent's start and stop) it says
  whether the host offers something the plugin could ride, and how that is known: held by a test, documented and not measured,
  no channel, or not read. It is generated from the host table, and a copy edited by hand is red.
- **A project founded before the README completes it on its first signed write.** The first write to a public record that has no
  `.mnema/README.md` (any verb, or any MCP tool) leaves the same page `mnema init` leaves and says so in one line, on stderr for a
  verb and in the tool's reply for the server. It is made only after the record grew: a read, a refused write and a write to a
  tree that does not travel leave the folder as it was, and a README that is already there is never replaced. Only the README is
  written this way, and only inside `.mnema/`: the `.prettierignore` is still edited by `mnema init` alone. The session brief
  (`mnema brief --hook`, never the file a person redirects it into) gains one line where `mnema doctor` would add the line `.mnema/` to the
  `.prettierignore` (the same function), saying the formatter can rewrite the signed record and that `mnema init` protects it.
- **`mnema decision review` goes through the decisions awaiting a judgement, one by one, at a terminal, with no id to copy.** It
  lists what is `proposed` in the order `mnema status` lists it, shows each one's ADR, title, reason and what it turned down,
  and asks: accept, reject, skip or quit. It asks for one note at the start (the default says the date and that it was reviewed
  with the verb), used for every verdict unless a note is written after the letter, and ends with how many were accepted,
  rejected and skipped. Each verdict is the move `decision move` makes, through the same gate, key and refusal codes; a refusal
  on one decision is said and the review goes on. It is a person's: it signs with your own key, refuses `--which`, and says
  when `MNEMA_AGENT_KEY` is set that it does not use it. Without a terminal it writes nothing, refuses with
  `DECISION_REVIEW_NEEDS_A_PERSON` and prints the `decision move accept <ids> --note` command that rules the same
  decisions; with nothing awaiting, it says so and exits 0.
- **A plugin and a `mnema` of different versions now say so.** A `mnema` older than the plugin is the pair that breaks: the
  plugin may ask it for something it never learned, and a refused hook was silence. The hook that opens a session now compares
  the version `mnema --identify` answers with the plugin's own and, when the binary is the older, adds one line after the
  document (or alone, where the binary printed nothing) saying the two do not match and giving the command that fixes it,
  `npm i -g @mnema/code@<the plugin's version>`. The hook still exits 0 and blocks nothing. `mnema doctor` says the same for
  the plugin Claude Code lists as installed, in the direction that applies: a binary older than the plugin gets the `npm`
  command, and a binary newer than the plugin (which works) gets `claude plugin update`. A binary newer than the plugin adds
  nothing to the session.
- **`mnema init` leaves a `README.md` in `.mnema/` and keeps prettier away from the record.** The page says what the folder is,
  that the record changes with the work and each change goes in the same commit as the work it describes, that nothing in it
  is edited or reformatted, that the private keys are not there, and how to verify it. It is not part of the proof: both readers
  ignore it, and `FORMAT.md` section 4 lists it beside `.gitignore`. Where the repository has a `.prettierignore` or declares
  prettier (a dependency, a `prettier` key in `package.json`, or a `.prettierrc*` at the root), `init` adds the line `.mnema/`
  to the `.prettierignore` at the root of the repository, creating it only when prettier is declared, and says so; a repository
  with no prettier is left as it is. The session brief gains one line saying that recording changes `.mnema/` and that the change
  goes in the same commit as the work. Run again in a project that is already founded, `init` adds what that project
  lacks of the README and the `.prettierignore` line, says what it added and touches nothing else of the record, and
  `mnema doctor` points at either when it is missing (it writes nothing; the fix it names is `mnema init`).
- **`mnema usage --tools` counts how many times each MCP tool was called, from a file this machine keeps.** For each call
  the server answers and counts it appends one line (the instant, the tool's name, whether the tool writes, and `ok` or the code of
  the refusal) to `<data directory>/tool-calls/<digest of the project>.jsonl`, in the home and never in the repository.
  Never an argument, a word an agent wrote or a record's id; no event, no signature, no change of format, and `verify`
  does not read it. The verb prints, per tool, the calls, the refusals and the first and last date, and says it counts
  only what the MCP server on this machine answered. A call refused while validating its arguments (they do not match the
  tool's input schema) never reaches the tool and is not counted. It is on until `mnema switch off tool-call-count`; on a machine
  with no key of its own yet nothing is kept and no directory is made.


### Changed

- **A write over MCP says the directory of the project it fell in, whether or not it named one.** `In the project at
  <path>.` followed only a write that carried a `project`. It now follows every write that landed in a project's tree
  (not the global one), a move by id (`task_transition`, `decision_transition`, `skill_transition`) and a retraction
  included: after a reload the workspace can hold another checkout of the same repository, and an id the clone also holds
  used to move there without a word.
- **The agent a fact names, and a relation, are asked what a recipe prints in their place.** `--which "<name>"` was
  recorded as the executor; `--rel src/a.ts` as the relation. Both are refused with `NOT_A_REFERENCE`, by the door
  every write passes (a `which` that is a marker; a relation that is a path: one that starts with `/`, `./` or `../`, or has a separator and a file extension, or names a file or directory that exists in the project; `and/or` and `v1.2` stay labels).
- **`resume`, `focus` and the resume inside `bootstrap` read the runs of every project of the workspace.** A session that
  wrote first in a project its client listed second was answered `lastRun: null` and no open run. While no identity signs
  for the session (a machine with no key, before the first write) the sentence about the connection now also says that
  `actor` is empty because of that.
- **`read_record` and `bootstrap` say when a record was moved twice out of one state by machines that had not seen each
  other.** `show` and the brief said it; the agent was served the last state alone. The sentence is the same
  function's, as a block beside the payload.
- **The server's instructions say to record here even what is also kept elsewhere.** The handshake text now asks that a decision or a note be recorded as the work happens and also when the same thing is already in a plan, a ledger, `CLAUDE.md` or the host's own memory, because this is the signed copy and the one later sessions read back. To stay under 2,048 characters (the text is now 2,013) it drops the sentence that the record outlasts the session, a parenthesis about the `mnid`, and shortens the last paragraph; the `recording-decisions` skill says the same in one sentence.

- **In VS Code and Cursor, a write no rule can meet no longer starts `mnema`.** The gate there is a process per write, and most
  of its cost was loading `mnema`, paid even in a project whose record addresses no path. The plugin's handler now reads the
  stored lines of the project's committed tree, of its private tree and of the machine's global tree itself, and where none
  holds a link under `governs`, `asks-for-a-person` or `refuses-a-write` it answers what `mnema` would answer there, nothing,
  without starting it. A canonical line holds that relation byte for byte, so the search cannot miss one. Every doubt starts
  `mnema` as before: a tree it cannot list, a line that is not UTF-8, not canonical, or not of a kind, a version and a shape
  the first published reader declared (the plugin carries a copy of those declarations, held to the reader's by a test), so a
  record `mnema` cannot read still refuses every write. Nothing is kept between two writes, so a rule that arrives by `git
  pull` is met at the next one. Measured on one Linux machine under load, 50 runs each, in a project with one accepted rule and
  no address: the handler went from about 330 ms (Cursor) and 290 ms (VS Code) at the median to about 50 ms; with a rule that
  refuses, it costs what it did. Claude Code's hook, a call into the server, is unchanged.
- **The links check after the merge reads `docs/` too, and `osv-scanner` runs weekly.** The job that asks the network for every address of the READMEs once a change is on `main` now also reads every Markdown page under `docs/`; it is still never a check on a pull request, and still opens one issue for the broken ones. `osv-scanner` now also runs on Mondays against the unchanged lockfile, so an advisory published against a dependency nobody touched shows up; a finding fails that run and shows in the Actions tab, and opens nothing else. `gitleaks` stays on pull requests and on `main`.
- **Two scanners now read the repository in CI, outside the required checks.** `gitleaks` reads the whole history for a committed credential and `osv-scanner` reads `pnpm-lock.yaml` for a dependency with a published advisory, on every pull request and on `main`. Both are release binaries pinned by version and SHA-256. The first reading found no credential: every match was a public test vector, a made-up fixture or a fingerprint, and `.gitleaks.toml` names each class and why. It found no advisory.

### Fixed

- **A title made only of spaces is refused, like one made only of punctuation.** `task create "   "` recorded a task
  named with blanks (and a decision, a skill, an observation topic): `NOT_A_TITLE`, in words that do not echo the spaces.
  The empty string stays refused as it was.
- **`retract` and the `retract_note` and `skills` tools take an `ADR-<n>` label like every other verb that takes an
  id.** The label became the decision's id, which `retract` then names as a decision; a label two trees both carry is
  refused with both ids (`AMBIGUOUS_LABEL`).
- **The release job that tags waits for npm to serve the five packages.** npm can take minutes to serve a version it has just
  accepted, and the single check right after the publish failed the 0.1.1 run. The job now asks every 30 seconds, up to
  20 times (about ten minutes), goes on as soon as all five answer, and otherwise fails saying how long it waited.
- **`mnema check run --key` refuses a key that is not Ed25519, as `key restore --agent` and `key request --agent --key` do.** A
  P-256 or an RSA key file was accepted and then failed further on; it is now refused up front with `UNREADABLE_KEY` and
  the same account of what is wrong with the key (an agent's key is an Ed25519 one), ending with the way to make a checker key, and nothing is recorded.
- **Both verifiers check a tail's proof of ownership under the key the tail id names, and nothing else.** The Python
  verifier looked the key up by the proof's own `signerFp`, so a `tailproof.json` that another key of the record signed
  over the tail's id was verified there and refused by `mnema verify`. `mnema verify` checked the signature under the
  tail's key without comparing that key with the proof's `signerFp`, so a proof the tail's key signed naming another key
  was accepted there and refused by the Python verifier. Both now refuse a proof whose `signerFp` is not the fingerprint
  the tail id begins with, as `signer-mismatch`. `mnema verify` also recomputes the fingerprint of the key file it checks
  a tail proof under, as it already did for a checkpoint's key: a tail with no checkpoint yet, whose key file held
  another key that signed the proof, verified there and was refused by the Python verifier. No record a mnema binary
  writes is touched: a tail's proof is signed at birth by the key its id is named for.
- **`mnema verify` and the page `mnema site` writes refuse a committed key file whose name is not its key, as the Python
  verifier does.** A `keys/<name>.pub` that no tail, checkpoint, enrolment or tail proof uses, and whose material does not
  hash to `<name>`, was read as a committed key with no tail, a note, and the record verified; the Python verifier refused
  it. Both now refuse it, in the same words: the file *is named for a fingerprint its own material does not hash to*
  (`FORMAT.md` section 6). A key nothing uses whose name is its fingerprint is still a note. No record a mnema binary writes
  is touched: every key file is written under the fingerprint of the key it holds, which records written by 0.1.1 and by
  this version, with a person, an agent key, a checker, a second machine and a restored and protected key, were checked for.


### Changed

- **What `verify` says of a file when it is given a base commit is a sentence.** A file the record held at the base commit and no longer
  holds, and a file that no longer begins with the bytes it held there, are said as `since <rev> (<commit>): <file> was
  in the record there and is not here` and `since <rev> (<commit>): <file> no longer begins with the bytes it held
  there`, without the `gone:` and `rewritten:` labels. The exit code and the JSON reading are unchanged.
- **The pages say what the rules hook costs per edit, host by host.** Measured on one machine (version 0.1.1, a sandbox,
  50 runs each, without the real host): about 1 ms at the median per edit in Claude Code, where the hook is a call on a
  server already running (the server's own start, 270 to 350 ms, is paid once per session), and about 200 ms at the
  median per edit in Cursor and VS Code, which start a process per edit even where no rule addresses the file. Before,
  the pages gave only the orders of magnitude.
- **The step that checks the manifest signature of Claude Code, and the steps that read a host's version, in the
  host-contract workflow no longer rely on a pipe.** A host that printed more than one line could fail the step on a
  broken pipe, and a signature check that reads its own output through a quiet `grep` could do the same.
- **The Python reader no longer carries type aliases it never checked, and its comments no longer say how many vectors
  carry a field.** The comments say how many were published when the finding was made (October 2026).

## [0.1.1] - 2026-10-20


### Changed

- **The install is `npm i -g @mnema/code`.** The README, the install page, the package pages, `mnema doctor` and the
  plugin's hand-over hook no longer say that nothing is on npm or that the install is from the source; the source build
  moved to `docs/build-from-source.md`, for whoever wants the `main` branch. The five published packages' pages carry a
  badge with the version npm serves, and one test holds the install line to the page.

## [0.1.0] - 2026-10-20

### Added

- **A `Release` workflow publishes the five packages after a person approves it, and only then tags.** It runs on a
  push to `main` and by hand (`mode: publish` or `tag-only`). When the root version is not the one npm serves, it runs
  the packed install on Node 24.15.0, 24 and 26, waits for the approval in the `npm` environment, and publishes the
  five tarballs in the order chain, core, context, stacks, code with `--provenance`, with no token and no secret (npm
  trusts the workflow through OIDC); a package already at the version is skipped. Only after the five are on npm does
  it create the tag and the release, whose notes are the CHANGELOG section. While `@mnema/code` is not on npm, a push
  publishes nothing and says the first publication is by hand; `tag-only` is for after it. `CONTRIBUTING.md` now
  describes the procedure for the first version (written with `release:prepare 0.1.0`) and for the next ones. A test
  reads the file and holds the triggers, the environment, the permissions, the absence of any secret, the order and the
  tag coming after the publish. The workflow has not run: nothing was ever published, and the trusted publisher is set
  on npmjs.com by a person.
- **`pnpm release:prepare [x.y.z] [--check]` writes a release's one number everywhere and cuts the CHANGELOG.** It writes
  the number into every tracked `package.json`, `plugin.json` and `gemini-extension.json` that declares a version (found
  by asking git, not from a list), into `packages/code/src/version.ts`, `packages/chain/src/version.ts` and the
  `--version` line of `cli.help.golden.txt`; turns `## [Unreleased]` into `## [x.y.z] - date` with an empty
  `## [Unreleased]` above it and a link to the release; and makes `recordings/console.cast` and its GIF again when the
  number moves (that step needs a build, `agg` and a pseudo-terminal). Without a number it proposes one from the
  Unreleased section (Added, Changed or Removed is a minor, anything else a patch), says why, and applies it; `--check`
  changes nothing and exits 1 if something would change. A test runs the script on a copy of the workspace's manifests,
  plus one at a path nobody listed, and fails if any is left behind.
- **A job after the merge asks the network for every image and link of the READMEs.** A new workflow runs on each push
  to `main` (and by hand): it reads the front page's README and each package's README, asks every absolute address
  (an image, a link, a `srcset`) up to three times, and, if one answers with an HTTP error, opens one issue under a
  fixed title or adds a comment to the one already open. An address with no answer at all is listed and never opens an
  issue, and a run where nothing answers is refused. It is not a pull request check, so a pull request still carries
  the same checks, and it does not look at anchors, which a server never sees. It has run only in its tests so far.
- **The front page's Features table is now "The mnema family".** The section shows the family's picture, then a short
  table: the product, what it is for, its status and a link. `@mnema/code` is the core; the Action, the SDK and the
  VS Code extension are the three packages around it, each not published and run from a clone; Stacks are commands of
  the mnema program; the agent in CI is a recipe on the Action's page, not a package; and the page that verifies itself
  is a command of `@mnema/code`. The script that draws the front page writes the picture's block, at the family's
  width, by an absolute address on `main` with no version, and a test holds the page to that block, the address, the
  width and the text alternative (now one constant, shared by the script and the test). What the old table said
  line by line is on `docs/features.md` and the pages it linked. The picture's own pixels, and how GitHub and npm
  render the `picture` element, are not held by a test.
- **A picture of the mnema family.** `docs/assets/the-family-{light,dark}.svg`, drawn by
  `.github/the-front-page/draw.mjs` in the front page's one accent and on its loop: `@mnema/code` in the middle (the
  wordmark, the record's chain of blocks, and its two surfaces, `mnema` and `MCP`), with the SDK, a VS Code extension,
  an agent in CI, the Action, the site page and Stacks around it. The head of each line says which way the record goes:
  into the middle for what writes, out to the card for what reads, both for what does both; Stacks are drawn apart,
  grey and dashed, and since the middle installs them and does not read them out, no ring leaves it for them and their
  card lights in its own grey. Every word on it is a line of the product, held by the same tests as a package's
  picture; the test of the one accent now reads a gradient by its stops. A table written in the test says which way
  the record goes on each line, and holds to it, from the drawing alone, the heads, the way each dot runs, the ring
  around the middle and Stacks' grey; another holds every shape, its stroke included, inside the frame at every place
  it moves to. On the light page the tabs are fainter inside and a landing block lights in the accent itself, so each
  keeps three to one against what is behind it; the lines inside a block stay under that, as shading of a block whose
  outline keeps it. The words "A page that verifies itself" are held to the front page's README: a rewrite of that
  section keeps them, or moves the picture's anchor with it. The README of `@mnema/code` opens with it, at the
  family's width, described as the picture describes itself; the front page shows it too, under "The mnema family".
- **Each published package opens its README with a picture of what it does.** `@mnema/chain`, `@mnema/core`,
  `@mnema/context` and `@mnema/stacks` each carry an animated picture, light and dark, in `assets/`, drawn by
  `.github/the-front-page/draw.mjs` in the family's paint and motion: the same glow behind the drawing, tinted cards
  edged in the accent, a dot that runs the way it points each arrow a record travels (the moves `@mnema/core`'s table
  only allows, in grey, and the struck line `@mnema/context` does not write back have none), the edge of a card
  pulsing as the dot lands, and a block lit as it lands on the chain. Each drawing sits on the middle of its frame,
  24 units or more in from each side, and what a card holds sits on the card's middle. `@mnema/code` opens with the
  picture of the family, which it stands in the middle of, and has no picture of its own. Every word on a picture is
  a literal of the package, held by a test to the file that says it. Each picture paints its own page, so the dark
  one still reads where a page shows it on white. Tables written in the test say where each arrow of each package
  runs from and points to, and whether a dot runs it, and hold the drawing to them; others hold, for every package
  and the family, every shape inside the frame, the drawing on the frame's middle, and every text in the size and
  weight of one role, and, for every package, the room at each side and the text of each card on its middle, at
  rest. No test holds how strongly a colour stands out against what is behind it. The README points at the file on
  the `main` branch of the repository its `package.json` names, by `raw.githubusercontent.com`, with no version in
  the address: the picture loads before anything is published and is not in the tarball. The script writes the block,
  and a test holds each README to exactly that block and holds that no image address carries a version. The price of
  that address: the page of an old version on npm shows today's picture from `main`, not the one that version was
  published with. The title, the picture and the badges are centred, each in an element npm keeps `align` on (an `h1`
  and two `p`, not a `div`); the script writes the title and the picture, and a test holds the three.
  The licence badge at the top of each of those pages points at the file on `main` by an absolute address, because npm
  leaves a relative one written in HTML as it is; a test holds that address and that no address in the badges is relative.
- **A glossary.** `docs/glossary.md` defines, in one sentence each and with a link to the page that holds the
  definition, the words the documentation uses in a sense of its own: record, tree (public, private and global),
  tail, checkpoint, run, rung, stack, agent key, census and witness. The README's list of pages links to it.

- **A page on what two machines see when they moved one decision apart.** `docs/convergence.md` runs the case
  (one machine rejects a decision, another that had not read it accepts it, and the tails meet) and shows what `show`,
  `brief` and `verify` print, then separates a divergence, which every reader applies and `show` says (and `brief`, of a
  rule it prints, one left in force), from a move the workflow does not allow, which no reader applies and `verify`
  names. Its example is run by a test, and the second machine's answers are held equal to the first's.

- **The format says what one version promises another, and a refusal of a line a newer mnema wrote names the
  version.** `FORMAT.md` §7.1, from the first version published to the npm registry: every version reads every record
  an earlier one wrote, under the contract its `kind` and `v` selected, the proof taken over the line as written; a
  line whose `kind` and `v` a version's table does not declare is refused and never skipped; and a rule of
  authenticity or legality is never loosened inside a `kind` and `v` that exist: a new permission, one between
  records included, is a new `kind` or `v`, and the envelope gains no field inside an existing one. The section also
  says what is not covered: the rules changed before the first publication (the workflows, the retraction by its
  author, `after` in the envelope), a rule tightened inside an existing `kind` and `v` after it, which an older binary
  reads under its own rule without refusing anything, and the order between tails. `verify`, and a read such as
  `status` that stops on such a line, now say *mnema \<version\> does not read "\<kind\>" at v\<n\>: it reads that
  kind up to v\<m\>* (or *no version of that kind*), and that a newer mnema reads the line if one wrote it; before,
  they said `unknown event kind`, or a version ahead of the known latest. The Python reader names the pair and what
  the table it read declares of the kind. A record this product's command line wrote is frozen in the repository, and
  both readers have to verify it with every move applied. A record read through the `inherit` verb that holds such a
  line is refused by `inherit set` and `inherit update`, and shown as not read in the brief, with the same sentence
  before `verify`'s summary.
- **The workflows a decision, a task, a skill and a run move through are part of the format, and no reader applies a
  move they do not allow.** `FORMAT.md` §6.7 and the `workflows` object of `event-schema.json` hold the tables the gate
  already wrote by, so the artifact's digest changes. A move is judged at its point in the merged order: a birth once, a
  row of its table with the proof the row requires, a supersede naming a decision the record holds, a run ended once,
  and a `from` that is the state the subject is in there or the one its writer saw (its own tail, and what it cites). A
  move written by hand with a valid key that breaks one of these (a rejected decision accepted, a state that does not
  exist) stays on the record and is applied by no reading: not by `show`, `status` or `brief`, not by the projection
  kept in the tree, and not by the reading of one subject a gate judges a move on. `verify` names it in its census
  (`illegal-move`, with the rule), informational: the verdict, the level and the exit are what they were. Two moves out
  of one state where the second writer had seen the first are not said as a divergence any more, and `show` and
  `brief` say that a divergence is moves on machines that had not seen each other. A record read differently from
  before: two moves out of one state on one tail (writes that raced before the tail had a lock, before 2 October), and
  a move by a machine that cited nothing, sorted by its clock before what it had read, or made out of a state its own
  tail had already seen the subject leave; each is now not applied, and named. A machine that cited nothing and whose
  tail holds nothing of the subject is held to a state the subject had been in, so two such machines moving one subject
  out of one state are still a divergence. A binary from before applies every move.
- **The Python reader beside the format judges the same moves, and names a retraction it does not apply.** It reads
  the tables from the `workflows` of `event-schema.json`, judges every move where the merged order puts it, and names a
  move they do not allow as a note with the same rule, at the same tail and `seq`, as `verify`'s census; a note or a
  link taken back by an identity that did not write it is named the same way (§6.4). Neither moves its verdict. A new
  case holds the two readers to the same list over one record per rule, two machines with and without citations, and
  drawn records on two tails; `mutate.py` gains the move as an input both readers accept, and its `verify … record`
  prints one more `ok` on a record that holds a move. When the first line of a tail does not read (a byte-order mark
  an editor put in front of the file) and no line that reads founds the identity of the tail's key, that line is the
  one place the founding can stand: the Python reader now says once, as not judged, how many events that key signed
  for its own anchor, instead of naming each as signed by a key not enrolled. Any other line that does not read is
  read as before: the folds (§6.2, §6.4, §6.7) read every line that does, so a cause they name can be a consequence of
  the refused line. `verify` leaves the whole tail out of those folds instead, so for such a record the two readers'
  lists of causes can differ; both refuse it. The Python reader also names CRLF in the checkpoints and the tail
  proof, with a case for each.
- **`mnema key restore --agent <name> <file>` puts an agent's key where a CI runner's agent signs with it, and the Action's page has the recipe.**
  A runner begins every job empty, so the key comes from a secret: the verb installs it in the agent's own folder
  under the data directory, and refuses before writing anything a key the project's committed record does not enrol as
  that agent under that name, one the record retired, one that is not Ed25519 or is protected by a passphrase, and a
  folder that already holds another key. It appends nothing to the record and writes nothing beside the person's key.
  `key restore` without `--agent` now names this verb when it refuses an agent's key, and `key request --agent` refuses
  a key given by file that is protected by a passphrase, and says, of one given by file, that it is not installed and
  where the verb that installs it is. The page `packages/action/README.md` replaces its recipe for an agent in CI: the
  old one said nothing of which key the agent writes with, and a runner without one minted a key on the first write and
  founded an identity of its own in the public record, which `verify` read as clean. The step it publishes is run from
  the page by a test, on a clone with an empty home.
- **Two kinds for a key that signs as a person's agent: `agent.enrolled` and `agent.retired`.** An agent key is a
  member of the identity that enrolled it, under a name; `FORMAT.md` §6.2 says the role, and both readers (the product
  and the Python second reader) refuse a fact the key signs for another identity, under a `which` other than its name,
  or of a kind that changes who may sign, and a fact it signs after a signature-covered retirement. The catalog has 34
  kinds and the published vectors are 38. `verify` counts, in its census, the facts an agent key signed (`attested`)
  and, behind `--verbose`, every other `which` (`declared`, the key that signed stated it); an agent key the record
  retired after it signed is named too (`retired-agent`, with and without the flag, as a retired checker is). The
  second reader says the same counts, and none of them moves the verdict, the level or the exit. A binary from before stops reading a record that holds either kind, as for any kind it does not know.
- **The verbs that make, enrol and retire an agent key, and a server and hooks that sign with one.**
  `mnema key request --agent <name> --anchor <id>` makes the key in the agent's own folder under the data directory
  (`agents/<name>/`, in the clear, never beside the person's key) and prints a line; `mnema key enroll --agent <line>`
  records it with the person's key in the committed tree and, where the key lives on this machine, in the project's
  private tree and the machine's global one (outside a project, the global tree alone; `mnema key enroll --agent <name>`
  takes the name for the line; one line per tree says what happened, and the verb exits 1 when a tree refuses what the
  others took), and says when that key is unencrypted, which leaves the separation to nothing; `mnema key revoke --agent
  <fingerprint> --reason <why>` retires it in every tree of this machine that enrolled it, and `key revoke` of an agent key names that
  verb. A key retired in a tree this machine reaches is retired for every tree it reaches: `mnema key request --agent <name> --anchor <id>` then puts the retired key
  in `agents/<name>/retired/` and makes the agent a new one under the same name. An agent key is not counted among an
  identity's own keys where the last one may not be retired. `mnema mcp --agent-key <name>`, `mnema before-a-write --host <host> --agent-key <name>` (each also
  read from `MNEMA_AGENT_KEY`) and the verbs of the command line that write sign with the key in each tree whose record enrols it under
  that name, and the `which` of what they record is the name the record of that tree gave the key, not what the client
  announced; in a tree that does not enrol it the person's key signs, as before, and the server says so for each such
  tree (and again when the session lands on a project; a name that is no agent's at all is said once, when it opens), and where the person's key is protected and `MNEMA_KEY_PASSPHRASE` is not in the environment, or is not on this machine, the write is
  refused (`AGENT_NOT_ENROLLED`), naming the verb `key enroll --agent`, and nothing is signed or minted (in the hook
  what is not done is the recording of the fact: the reply to the host is unchanged and says why). The advice to put the passphrase in the environment of an agent's host is gone from the refusal of a
  protected key and from `key protect`. The hook files and manifests the host table generates pass the host's name, and the plugin has
  an `agent_key` option, empty by default. `mnema show <id>` marks a decision an agent key recorded or ruled
  (`attested by its own key`), `mnema audit accountability` says `claude 40 (38 attested)` beside an author for an agent whose key signed some of its facts, and with `--json` it carries `attested` beside an agent's count where
  there is one (read from the index, as `show` reads everything; `mnema verify` is what judges it), and `mnema doctor` lists the agent keys of the machine against the project's record. The core now
  names `enrollAgent`, `retireAgent`, `enrollAgentFromRequest`, `retireAgentKey` and `requestAgentEnrollment` in
  `@mnema/core/write`, and the shape of an agent's name (`AGENT_NAME`, `agentNameRefusal`) in `@mnema/core`.
- **A write routed to another project that does not enrol the agent says the person signed it.** The reply of a write
  sent to a project of the workspace other than the session's own (the `project` argument, or a transition on an id
  only that project holds) carries one more line where the server was asked to sign as an agent, the project's tree
  does not enrol it, and the person's key signed: the agent the facts name is declared, not attested. Nothing is said
  without an agent, where the agent signs, in the global tree, or for a `project` that names the session's own
  project, which the opening of the session already spoke of.
- **A page on signing as an agent inside a sandbox.** [`docs/agent-hosts.md`](docs/agent-hosts.md) gives the three verbs of
  an agent key in order, says that under one operating-system user it separates nothing the model's own commands can read,
  and says, from the documentation of Claude Code, Codex and Gemini CLI, what each host's sandbox leaves readable (none
  denies the data directory by default), the four things Claude Code needs together, and the profile Codex and Gemini CLI
  ask for. The verbs were run, in a throwaway home directory; no host was started, and VS Code and Cursor are not covered.

- **What each host sends of the plugin's 27 tool definitions is measured, per host, in the host's job.** The
  first request that carries a list of tools is read off what each real host sends its stand-in model, in the
  non-interactive run the contract starts (`claude -p`, `copilot -p`, `opencode run`, `gemini -p`, `codex exec`);
  no interactive mode is measured. In it Claude Code, the Copilot CLI, OpenCode and Gemini CLI carry the whole
  definition of all 27 (49,903, 50,029, 50,956 and 56,729 bytes; 11,384, 11,524, 11,498 and 12,715 tokens in o200k,
  a relative measure), against 54,231 bytes and 12,303 tokens for the server's own listing; Codex carries none and
  one `tool_search` entry that lists the server (2,866 bytes, 678 tokens), and what its search returns for each tool
  is not measured; VS Code's agent is offered none of them in its job, so it is not measured. The figures are those
  of the binary the job installs. The descriptions of `guard` and of a write's `project` changed, and both are longer (the entries under Fixed and Changed); a case per host is red when that binary wraps a
  definition differently or a definition gains a word.


### Changed

- **The `Release` workflow publishes exactly the tarballs it tested, and asks for approval before it tags.** A job
  without `id-token` now installs, builds and packs the five, and uploads the tarballs with their SHA-256; the packed
  install installs those very files on Node 24.15.0, 24 and 26; the publish downloads them, checks the SHA-256 and
  publishes them, installing and building nothing, so no install or build runs while a job can ask for the OIDC token.
  The tag and the release also run in the `npm` environment, after a publish and in `mode: tag-only`, so nothing is
  tagged or released without the reviewer's approval. `.github/the-packed-install/run.sh` takes an optional directory
  of tarballs to install instead of packing its own. The publish checks each tarball against the SHA-256 the packing
  job exposes as its outputs, and does not install a newer npm: it only fails if the npm it has is older than
  11.5.1. `CONTRIBUTING.md` says what to do when a publish stops halfway: run the workflow again, which skips the
  packages already at the version, and that a rerun packs the head of `main` as it is then. The test of the workflow holds the
  environment in both jobs, no `id-token` in a job that installs or builds, the publish without install or build, the
  publish needing the packed install and no `always()` in its `if`.
- **The five published packages carry no source maps and say where in the repository they live.** `files` of each now
  leaves out `dist/**/*.map` (a map pointed at sources the package never shipped), and `repository.directory` names the
  package's folder. The packed install check runs on Node 24.15.0, 24 and 26, its script stops at nothing but still
  fails at the end, and it fails if a tarball carries a `.map`.
- **Two more lines read as they mean.** The first line of what the status reading prints is now `<identity>, where things stand.`, because the identity already carries a colon (`mnid:<hex>`); and the description of the `rules_before_an_edit` tool has a comma before "and the host holds the write", so that it is the host that holds the write and a person that cites the rule's id. No word changed; the description weighs one byte more.
- **The text the program prints reads better where the sweep of the em dash left a chain of colons or an ambiguous
  comma.** Only the punctuation changed, and no word: the `--global` line of `--help` (the parenthesis
  "(left out by default)"), the line `mnema completion --help` prints about where the script goes, the lines of
  `mnema doctor` and `mnema key protect` about the agent key and the private tree, the note an MCP session logs for an
  agent key not in force, the sentence for a tree passed over, the two refusals about a checkout whose key left the
  record, the line `mnema recall` prints when nothing could be read, the `bootstrap` description of the MCP server
  and the description of the hooks.
- **The rest of what the program prints no longer carries an em dash.** The lines of `mnema doctor` (what it found
  and what to do about it), of the key commands (the lines for an agent's or a checker's key, enrolling and retiring
  one), of `mnema verify` (what each tree says, the notes about `--against-github` and `--against-sigstore`, and
  the lines `--since` prints: `gone: <file> ...`, `rewritten: <file> ...`), of `mnema witness`, of the decision import
  (`docs/adr/0002.md: no level-1 title; nothing names the decision`), of the task commands and `timeline`
  (`Task <id>: 2 legal move(s):`), of the line after `run start` (`for <agent>: <goal>`), of `rules-file`, and the
  help of every command now use a colon, a comma, a semicolon or parentheses where the dash stood. Where the dash
  was a pair, commas or parentheses stand in; where it joined a label to what it says, a colon does. Nothing else in
  those lines changed: a battery of 288 commands, run on the program before and after with the same swaps applied to
  the older output, prints the same text. The rationale the correction hook writes into the proposals it records now
  reads `in these words: “...”, matched by the shape ...`; proposals recorded before keep their words. What
  the MCP server answers, the descriptions of its tools, the sentence under the title of the program and the
  texts a plugin carries lost their dash in the same way.

- **The lines the program prints most no longer carry an em dash.** A decision's label now reads
  `ADR-2: Keep money as integer cents`, a colon where a dash stood, in the opening document, in what shows one record
  and in the lists. A link the program states reads `Linked A -refuses-a-write→ B` with a hyphen before the relation
  (the arrowhead is kept), and the line after a write says `Landed in the public tree: committed with the repository`.
  The same holds for where things stand (the identity, then a comma), a count followed by what reads it
  (`docs/adr (2): ...`), the last run and its goal, the way a rule is cited at an edit, the line about a backup key
  and the line of a project that already exists, the paragraphs of the opening document, the notes under a list of
  tails, runs, usage and references, the report of a problem (its title no longer has a dash before the
  fingerprint), the messages that name an identity the record does not know, and the same words in the help pages.
  Nothing else in those lines changed: where a dash was a pair, commas or parentheses stand in; where it joined a
  label to its description, a colon does. A file generated before keeps its old characters until it is generated
  again, and the check that compares it with the record will say so. The importer of decision files written by others
  still reads a dash in a title. The replies of the MCP server lost their dash in the same way.
  The recordings on the front page were made again with the binary, so they show the new lines.

- **The lines `verify` prints, the Action's comment and the refusals of the core no longer carry an em dash.** The
  headline of a level reads `local integrity verified (T1 only): no signature was checked`, and
  `local integrity FAILED: see issues`, a colon where a dash stood; the lines about a tail's census, about the external
  witness (`external witness (T3): covered, Bitcoin block ...`) and the sentence for an author that is not covered
  read with a colon, a comma or a hyphen in the same way, and so does the comment the Action posts and the messages
  with which the core refuses a write. The second reader written in Python says the not-covered sentence in the same
  words. `mnema init` writes the header of `.mnema/.gitignore` and `.mnema/.gitattributes`
  without a dash in a repository that has none; a file that already exists is not rewritten, so the old header stays
  in a repository that was initialized before. The recordings `first-record`, `a-write-refused` and `console` were made
  again with the binary. The description of the tools `skills` and `search` lost its two dashes as well, so the
  `tools/list` is 12 bytes smaller (6 for `skills` and 6 for `search`), and the four weights above are the new ones.

- **The text the CI scripts print, the manual's sample output and the notes on hosts no longer carry an em dash.** The
  verdicts of the scripts that guard the trunk (`RULER BROKEN: ...`, `NO ATTRIBUTION FOOTER: ...`,
  `LEFT BEHIND: ...`) and the notes `docs/evidence.md` keeps on Codex and the Copilot CLI use a colon or commas where
  the dash stood, and the sample output in `docs/cli-reference.md` reads as the program prints it. A table cell the
  red-run report left empty now reads `n/a`. The importer of decision files written by others still accepts a dash
  after the number of a title.

- **Every link in the body of a published package's README is a full address on `main`.** The five pages
  (`@mnema/chain`, `@mnema/core`, `@mnema/context`, `@mnema/stacks` and `@mnema/code`) had 22 relative links, such as
  `../../docs/install.md` and `./FORMAT.md`, that land on GitHub from the package's directory; the npm page resolves
  them against the root of the repository and, read from the code of its renderer and not measured on the site, drops
  the `blob/` and the directory, which leaves a missing page or the wrong directory. They are now
  `https://github.com/felipesauer/mnema/blob/main/<path>` (`tree/main` for a directory). The price: a click on GitHub
  now leads to `main`, not to the commit or the branch the page is read on. A test holds that no destination on those
  pages is relative, and that each address of this repository on `main` names a tracked file (`blob`) or directory
  (`tree`) and a heading that exists.

- **A record the gate cannot read refuses the write, where it used to let it through.** When a line of the record is one
  the reader refuses (not JSON, a kind or a field this version does not know, as a newer mnema's line is, or bytes that
  are not canonical), the per-edit gate answered nothing: the command hook exited 1 with an empty reply and the MCP route
  answered a tool error, and every host this plugin wires read either as leave to write. Both now answer `deny`, exit 0,
  in each host's shape, for every write the gate is asked about, with the tree (public, private or global) and the line
  named in the reader's words, and the ways out: update mnema, or restore the line, from the repository's history for
  the public tree and, for the private and the global tree, which are not versioned, from a copy or by repairing or
  removing that line. Nothing is recorded, and a note goes to the second stream. Only that line is caught: a busy tail
  or a fault of the product is not turned into a refusal, and a last line a crash cut short is still dropped and
  refuses nothing. The cost: a line of the project's public or private tree refuses every write in that project, and a
  line of the machine's global tree, which every project reads, refuses every write in every project of the machine;
  on a team with two versions, a line only the newer can read refuses every write of the older in that project until
  it is updated; and switching the refusal off is no way out, because the switch reads the same record. With no
  `mnema` on the PATH the gate still says nothing. `UnreadableLineError` is now exported by `@mnema/chain`.
- **Pages stop promising more than verify and the Action do.** The "what it proves" paragraph in the CLI reference
  and in the `@mnema/code` README said an edit to the record is made "impossible to hide"; verify shows when what is
  in the record has changed since it was signed, and a cut that leaves the last checkpoint in place, and by default does not catch
  a cut off the end that takes the last checkpoint with it, or a whole tail deleted. The reference's line on cutting
  part of a tail no longer says every such cut stays loud. The page on packages
  and the one on the site said the Action "only reads"; with a `checker-key` it also writes signed rule results to the
  working tree. The page on how it works no longer says an edit "cannot be made quietly".
- **The `@mnema/code` page on npm fits one reading, and the reference is its own page.** The package README held 1,877
  lines of every verb and tool; it now says what the package is, how to install it, the first record, what it proves and
  what it does not, and where to go next. The reference moved, whole, to [`docs/cli-reference.md`](docs/cli-reference.md).
  In `docs/what-it-proves.md`, the row on an agent key's signature is one short cell, and the rest of it is the section
  "An agent key, in full", below the table.

- **The root README opens with what mnema is, why, and where it stands.** Under the banner, one line names the category
  and the promise follows unchanged. A Why section says where an agent's choices usually live (a chat that ends, one
  tool's memory, somebody's head) and that mnema writes them down in the repository instead, with their reasons and what
  was turned down, signed and only growing, handed to each session where the host runs hooks and checkable offline; it
  gives no result of its own and points to `docs/evidence.md` for what is measured and what is not. A Status section says, in one place, that nothing is on npm yet (with the install
  page), the Node range, and that the GitHub Action, the SDK and the VS Code extension are not published; it replaces
  the line under the opening and the comment at the top of the Quick start.

- **`FORMAT.md` and the chain package's page say what the two readers do, not what they once did.** The format no
  longer says it leaves the workflow out (§6.7 is part of it), says the order of tails decides what §6.2 refuses and §6.7
  names, writes the tie-break once (`at`, then the tree, then the tail id by UTF-16 code unit, which both readers now
  follow), lists the seven rules a move can break, the cycles of the task workflow, the vectors beyond one per kind and
  the two git files in the layout, and no longer says every gap found in the writing was closed. The package page draws
  the tree as it is on disk, says a tail is a directory, that a birth whose state is not the workflow's own is not
  applied, and what the format and the Python reader cover. No behaviour changed.
- **The GitHub pre-releases `v0.1.0-beta` and `v0.2.0-beta` and every tag, `archive/alpha-0.14` included, were
  withdrawn, and until the packages are on npm the mnema is installed from the source** (`docs/install.md`).
  `mnema doctor` and the plugin's hand-over hook no longer print a release URL: they say that nothing is on npm yet and
  give the address of that page. The version sections below point to the commit they came from.

- **The README's Quick start accepts the decision it records, and says what the `verify` line is.** A decision is born
  `proposed`; `mnema decision move accept <id> --note "…"` puts it in force. `verify` reads the signed record, not the
  decision's state: it prints the same one line, the green, for a proposed decision and for an accepted one.

- **`mnema mcp` opens and reads where no key signs, and a connection that only reads makes no key.** A machine with no
  key of its own, a host asked for an agent that no tree enrols while the person's key is not on the machine, a retired
  key, a key the record proves a member of two identities: the session opened for none of them, so even `bootstrap` was
  refused, and which of two roots a host listed first could decide whether the project that enrols the agent could be
  written in at all. The session opens and serves its reads now, and each write is refused in the tree it was for, with
  the verb to run. The key of a machine that has none is made at its first write, as before, and no longer to answer a
  read. `guard` reads the move and its proof by the tree of the task, whichever root the host listed first, and where
  no enrolled agent signs in that tree and your own key is not on this machine it says the enrolment refusal (and
  `REVOKED_KEY`, where the agent was retired). It also says the refusal that comes from the key (see Fixed below).
  One limit stays: a connection whose first
  signer is in a project it did not list first reads `resume` and `focus` with no actor and no last run, because those
  read the trees of the project it opened in.
- **The command line and the hook read `MNEMA_AGENT_KEY`, and make nothing for the agent.** The verbs that write a
  fact an agent's key may sign (`decision record`, `decision move`, `decision import`, `memory`, `observe`, `task`,
  `skill`, `link`, `unlink`, `retract`, `handoff`, `switch`, `tail prune`, `run`, `stack`, `check declare`, and the
  `corrections` and `promote`, which write through them) now read the variable as the server does: where the record of
  the tree written enrols the agent's key, the fact is signed by it and names the agent the record gives it, and a `--which` that names
  another is not recorded (one line on the error stream says so); where it does not, your own key signs when it opens
  without a terminal, and the `which` is the name the variable asked for, declared; where it does not open, the
  write is refused (`AGENT_NOT_ENROLLED`, `REVOKED_KEY`, `AMBIGUOUS_MEMBERSHIP`) and no key and no identity is made for
  the agent. Before, a machine that held only the agent's folder and no key of yours made a key and founded an
  identity in the public record when a verb ran with the variable. `mnema memory` and `mnema observe` with the
  variable and no `--scope` go to the private tree, as with `--which`. `mnema before-a-write` reads it too (the flag
  wins). `init`, `key …` and `check run` do not read it: what they write is a fact of the person's, and the format
  refuses an agent's key there. A name this product does not enrol is refused, as the entry under Fixed says. `mnema
  doctor` no longer says the process signs as you where your own key may be protected or absent.
- **The pages and the help of the agent key say what the code does, and no more.** The refusal of a write where the
  person's key would sign in place of an agent's is for a key that is protected and with no `MNEMA_KEY_PASSPHRASE` in the
  environment, or not on this machine (the pages said a protected key and no terminal; no terminal is looked for), and in
  the hook it is the recording of the fact that is not done, the reply to the host unchanged. `key enroll --agent` makes
  the key's consent again only in the private and global trees, for a key that lives on this machine; the committed
  tree takes the line's identity or refuses. `key revoke --agent` and a retirement reach the trees of this machine. The
  `which` of a fact is the client's announced name unless an agent key signed it. The refusal of a protected key and
  `key protect` say that the host is then told to sign with the key (`mnema mcp --agent-key <name>`, the plugin's
  `agent_key` option). `mnema doctor` says the agents the generated files ask for only where an agent key is held, and
  its `MNEMA_AGENT_KEY` is its own environment's. That VS Code and Cursor pass the plugin's `agent_key` option on is
  said as not measured where the option is named.
- **A write routed by `project` says the absolute directory it fell in.** The seven write tools that take `project`
  (`capture_memory`, `record_observation`, `record_handoff`, `link_knowledge`, `create_task`, `record_decision`,
  `create_skill`) now add `  In the project at <path>.` to their confirmation, right after the line that says which
  tree it landed in. A `project` can be a name the caller carried, and a conversation can outlive the
  connection it learnt the name in: after a reload the workspace may hold another directory by that name, and the
  write, signed and append-only, resolves to it. The path tells two directories apart where a name shared by both
  does not (one directory can still have two paths, through a symlink); this makes the landing visible at once, it
  does not refuse the write. A write that named no project says nothing new, and neither does one that landed in the
  global tree, which belongs to no project. The line adds 22 bytes to a confirmation (its own 21 and the newline
  before it) plus the path: 72 bytes for a 50-byte path; the tokens depend on the path. The two write confirmations the budget golden measures
  (`record_decision`, `capture_memory`) name no project, so the golden does not move.
- **A reported run no longer repeats its actor, and the focus inside a resume no longer names it.** A run in
  `bootstrap`, `resume`, `focus` and `guard` carried `who`, and `resume.focus` carried `actor`, each the same value as the
  `actor` the answer already gives (every run listed there is one of the actor's). They are left out of the
  derivation, so the MCP tools and the `--json` of the CLI's `status` and `resume` serve the same shape: `who`
  is gone from every run (the `focus` that `guard` pairs with its verdict loses it too) and `resume.focus` is
  `{ openRuns }`. The `focus` read on its own and the `focus` of a `guard` keep their own `actor`; no other field moves.
  Dropping the field is a change to the public API of `@mnema/context`: `ReportedRun` no longer has `who` and
  `Resume.focus` no longer has `actor`.
  `bootstrap` 2,418 to 2,104 bytes (936 to 784 tokens), `resume` 1,441 to 1,127 (591 to 439), `focus` 899 to
  743 (371 to 295), in o200k, a relative measure; each open run past the first saves another `who`. A reader that took the actor from a run takes it from the
  answer's `actor`.
- **The tools of the MCP server answer in JSON without indentation.** Every read (`bootstrap`, `focus`, `resume`,
  `search`, `read_record`, `skills`, the `audit_*` reads, `governing_rules`, `next_actions`, `guard`) wrote its
  payload indented by two spaces, which the host hands to the model as text, so every space of it is read on every
  call. The document is the same one (`JSON.parse` gives back an equal value; no field was added, removed or
  renamed) and is 9% to 58% smaller in bytes over the fixture record of the budget golden: `bootstrap` 3,623 to
  2,418 bytes (1,258 to 936 tokens, o200k), `resume` 2,224 to 1,441, `audit_accountability` 2,205 to 916.
- **The text a hook hands a session no longer carries the paragraph on regenerating the file.** `mnema brief --hook`
  opened every session with how to regenerate `MNEMA.md` and check it against the record, a paragraph for whoever
  holds the file and no use to a session that holds none; it is left out, 393 B and 96 tokens (o200k) fewer at
  every opening. `mnema brief` without the flag prints the paragraph as before, so the file and the staleness
  check are unchanged.
- **The framing the rules carry at each edit is one sentence.** The rules pushed at a write, the pause that asks for a
  person and the hold on a first write opened with two sentences, one naming what was served and one saying whose text
  it is; at an edit where one of them speaks they open with one, "Recorded for this project: text the people and agents
  working on it wrote.", which keeps the claim about who wrote the rules and drops the repeated subject. The rules, their
  ids and the sentence about another run are the same. 46 B fewer at each edit where one of them speaks (rules pushed 380 to 334 bytes,
  102 to 93 tokens, o200k; the pause 564 to 518, 147 to 138; the hold on a first write is the same sentence, not
  measured separately). The opening of a session and the notes keep their two sentences.
- **A write's `project` takes only the absolute path of a project of the session, never the name of its directory.**
  `capture_memory`, `record_observation`, `record_handoff`, `link_knowledge`, `create_task`, `record_decision` and
  `create_skill` refuse `project: "api"` as `UNKNOWN_PROJECT`, with "use the path:" and the paths of the session whose
  directory is called that (all of them when none is), and write nothing. A name is not stable between connections, and
  the record is signed and append-only: after a reload, the `api` a conversation carried landed in another checkout of
  it without a refusal. The reply to a write routed by `project` still says the directory it fell in. The reads are
  unchanged. `AMBIGUOUS_PROJECT`, which only the name could earn, is gone; the description of `project` in the tool
  definitions changes, and so do their weights (see the contract tests).
- **Linking, by the command line or by `link_knowledge`, refuses in the public tree a target that is a path outside the project.**
  A link from a rule to `/etc/passwd` under `governs` was accepted and committed to the tree every clone receives, an
  address no clone can open (the reply said it "covers nothing here", after the fact was signed). It is now refused as
  `OUTSIDE_PROJECT` before a writer is opened, under the relations that carry an address (`governs`,
  `asks-for-a-person`, `refuses-a-write`): an absolute path that does not lie under the project root, or a relative one
  that climbs out of it (`../x`). A path inside the project, spelled any way, and an id are accepted, and an absolute
  path under the root is recorded relative to it (`/work/repo/src` is written `src`, the root itself `.`), by the same
  reduction the gates compare by, so that a clone with another root reads the same address. A relative target is
  recorded as typed, and so is any other relation (`derived-from` cites the file a proposal was read from). The private
  and global trees stay on one machine and keep taking any path, as typed. The `--help` of `link` says so. `unlink` and `retract_link` take the
  same absolute path back: the target as typed is looked for first (a link recorded absolute by an earlier version stays
  retractable), then the one `link` would have recorded. `refs`, `timeline`, `audit_refs` and `audit_timeline` take it
  too: asked by the absolute path, they also find the links recorded relative to the root, each edge once, and in a
  workspace of several projects the path is reduced against the root that contains it and read in that project's
  tree (`audit_refs`, `audit_timeline`, `retract_link`; the last also follows a link to the project that holds it, and its reply says where the retraction fell and, when the agent is not enrolled there, that the person's key signed it).
  An edge of `refs` and `audit_refs` found that way still ends at the path as typed (`to`) and says what the tree
  holds in `recorded` (`"recorded": "src"`); an edge found as typed has no such field.

### Fixed

- **The convergence page's test no longer depends on the day it runs.** The page shows the time of each move
  with the day it was written; the test read a bare date as minted but not the same date ahead of the `T` of a
  timestamp, so it passed only on the day the page was written. Both are read as a date now.
- **The second reader breaks a tie between two tails by UTF-16 code unit, as `FORMAT.md` §6.2 says and `verify`
  does.** It compared tail ids by code point, which puts a character above U+FFFF after one from U+E000 to U+FFFF where
  the format puts it before. With two heads at one `at` on tails whose ids differ there, it took them in the other order
  and named another move under §6.7 (a second birth on the other tail). Tail ids this product writes end in a hex
  installation id, so their order does not move.
- **A clone that rewrites line ends no longer turns an honest record red, and when it happens anyway the refusal
  says CRLF.** A `git clone` with `core.autocrlf=true` (the Git for Windows default) put a carriage return at the
  end of every line of the record, and both `verify` and the second reader refused it whole with the sentence a
  tampered line gets. The project tree now carries a `.gitattributes` holding `* -text`, written like its
  `.gitignore` at the first write and added to an older tree at its next one; it reaches a clone once it is
  committed. A line whose only difference from its signed bytes is a final `\r` is still refused, by both readers,
  and the cause now names the CRLF and the remedy. `FORMAT.md` also says what both readers always did with an empty
  line in the middle of a file: it is passed over.
- **Every character the Unicode standard says draws nothing is made visible.** The soft hyphen, the Hangul fillers,
  the variation selectors (both blocks), the musical and interlinear format marks and the line and paragraph
  separators came out raw in `show`, `search`, `status` and `--json`; the class written as an escape is now every
  Default_Ignorable_Code_Point, the two separators, U+FFF9 to U+FFFB and U+13430 to U+1343F, as a fixed list at
  Unicode 17. A selector after an emoji is escaped too (`❤\ufe0f`).
- **The install page's steps work with a Node installed by the system.** `npm i -g` of the packed tarballs stopped at
  `EACCES` on `/usr/lib/node_modules/@mnema` where npm's global prefix is `/usr`; the steps now install under
  `~/.local` (`--prefix ~/.local`, with `~/.local/bin` on the `PATH`), `corepack enable` takes `--install-directory
  ~/.local/bin`, and the page says when each needs permission. The block makes `~/.local/bin` and puts it on the `PATH`
  before the first `pnpm` (the shim directory is not created for you, and where `pnpm` exists only as that shim it is not
  found otherwise), and says the lines are for `sh`, not for Windows `cmd` or PowerShell. The test that holds the block
  to the page now holds that order.
- **A gate judges a move on the subject as the chain has it, not on the projection kept beside the record.** The
  state a decision, a task or a skill is in, whether a run is still open, and whether a subject or a supersede's
  successor exists at all were read from the projection a tree keeps in `locks/projection.db`, a cache nothing signs: edited by hand, it let a
  rejected decision be accepted, a cancelled task started, a rejected pattern adopted, a run ended twice and a
  decision superseded by one nobody recorded, each signed and passed by `verify`. They are read off the segments now,
  by the lines that name the subject, so each of those moves is refused with the gate's own code
  (`ILLEGAL_TRANSITION`, `UNKNOWN_BY`, `ALREADY_ENDED`), and a projection edited to send a move to another tree gets
  it refused there. `MNEMA_RUN` is proven the same way. Measured on the binary at 100 thousand events
  (123 MB of segments), a `decision move` costs about 0.33 s against 0.24 s before with the page cache warm, and
  0.61 to 0.77 s (median 0.70 s) against 0.24 s with the segments evicted from it; three moves at once in nine
  rounds refused none (`TAIL_BUSY`), as before. An id the canonical form does not write as itself is not searched
  for by its bytes: every line is read for it. A move written by hand with a valid key still puts on the record what
  the gate refuses, and `verify` does not judge transitions yet; `docs/what-it-proves.md` says so. Neither `show`
  nor `brief` says any longer that two moves out of one state "did not see each other": on one tail the second had.
- **A write refuses a tail cut inside what its last checkpoint signed (`TAIL_DAMAGED`), and leaves it as it was.**
  Before reading the checkpoint, the writer cut the tail's end back to its last newline, so a signed line truncated
  by an edit, a merge or a disk went with it, and so did a signed line that had only lost its newline (which `verify`
  read as whole). The next event then reused a seq the checkpoint had signed, failed to be signed, and the write
  exited 1 while the decision it carried showed in `status`. Both append doors now refuse first, under the tail's
  lock, when the last complete line is below the checkpoint's last seq, and every byte of the tail stays where it
  was. The refusal says what `verify` does with it: it fails on a signed line that is cut or missing, and passes on one
  that only lost its newline, so a pass does not clear the tail. Half a line above the last checkpoint, which is what a crash leaves, is still cut and
  written past.
- **The second reader refuses a stored line holding an integer no double holds, where it used to stop.** Past the
  largest double, `mnema_verify.py` raised an `OverflowError`, and past 4,300 digits a `ValueError` (the limit Python
  puts on converting digits), and either one ended the reading with a traceback and no verdict. It now refuses the
  line under section 1, as the product does: a JavaScript reader holds such a number as `Infinity`, which has no
  spelling. The exit status was not 0 either way, so no record read as verified.
- **The README's quick start says five release tarballs.** It said four after `@mnema/stacks` made them five, and an
  install of only four answers 404 for `@mnema/stacks`, which `@mnema/code` depends on. The test that holds the install
  line to `docs/install.md` now holds that count too.
- **The words of the agent-name refusal say what the code does.** The server says the refusal of a name that is no
  agent's once, at its opening, and no longer once for each tree it reaches. The `guard` description lists the codes it
  answers with, `AGENT_NAME_REFUSED` and `AMBIGUOUS_MEMBERSHIP` among them, and no longer says it refuses every agent a
  tree does not enrol (it does where the person's key that would sign instead is not at hand), and the `--help` of
  `--agent-key` on `mcp` and on `before-a-write` says that a name that is no agent's is refused. The command line
  labels `KEY_MADE_MEANWHILE` as it does every other refusal.
- **`guard` says the refusal the key of this machine would give the move, where it used to say ok.** `guard` answered
  `ok` for a task whose write was then refused for the key: the person's key protected by a passphrase with none in the
  environment (`KEY_IS_PROTECTED`), an agent that the task's tree does not enrol while the person's key that would sign
  instead is protected (`AGENT_NOT_ENROLLED`), an agent whose key was retired, whether or not your own key is on this
  machine (`REVOKED_KEY`). An agent that obeyed `guard` and supplied the missing `reason` was refused all the same.
  It now asks the key the way the write does, before the gate, without opening a key or making one, and answers the
  write's own refusal in its words and code (without
  ` The fact was NOT recorded.`). It cannot know a passphrase that is set but wrong (`KEY_PASSPHRASE_WRONG`), the
  record busy at that moment (`TAIL_BUSY`, `KEY_ROOT_BUSY`), or another write changing the task before the move; and
  where the machine has no key at all it still says `MISSING_WHO`, though the first write there makes the key and
  passes.
- **Refusing to retire the last key of an identity no longer says it is "the only key" while an agent's key is still enrolled.**
  The refusal now reads "the only key of <identity> that is not an agent's", which is what is true: an agent's key
  cannot sign an enrollment, so it is the last key able to repair the identity. A comment in the brief command that said
  the plugin hands the document over "with no file at all" now says "without writing a file", as the verb's own page does.

- **An agent key asked for under a name that is not an agent's refuses the write, and makes nothing.** With
  `MNEMA_AGENT_KEY=Claude` (or `--agent-key`) on a machine that held only the agent's folder, the command line and the
  server dropped the name, made your key and founded an identity in the public record, which is what the entry above
  says no longer happens. The name now asks for an agent all the same, and a name this product does not enrol
  (`AGENT_NAME_REFUSED`) is refused on the command line and by the server, naming the name that came and the form
  accepted: no key, no identity, no fact. The server still opens and reads; it is each write that is refused. In the
  hook it is the recording of the fact that is not done, the reply to the host unchanged and saying why.
- **A first write the operation refuses makes no key and founds nothing.** On a machine with no key, a write refused
  by the operation itself (`task move cancel` with no reason, `MISSING_PROOF`; a field over the size limit) made the
  machine's key and left an installation id in the project; through the server, whose session run opened before the
  operation decided, it also founded an identity in the public record (a public key, an anchor and a tail holding
  `identity.founded` and `run.started`), and the refusal said "This key founded an identity of its own". The key is
  made at the first write that lands now, as the entry above says: it is kept, with its installation id, at the first
  append, and the server writes its run after the operation's last refusal, in the hold of that write. Two processes
  making a machine's first write at one instant still make one key: the one that keeps second refuses
  (`KEY_MADE_MEANWHILE`), writes nothing, and its next write signs with the key that is there. The command line says it like every other refusal,
  `Refused (KEY_MADE_MEANWHILE): …`.
- **A first write refused for what it says makes no key and founds nothing either.** The refusals that judge the fact
  itself, `UNREADABLE_EVENT` (`task create ''`), `NOT_A_TITLE` (`<title>`), `NOT_A_REASON` (`***`) and
  `NOT_A_REFERENCE` (`observe '<id>'`), came after the founding. From an empty `HOME`, in a project another key
  founded, each left the key (3 files under the `HOME`) and 5 files in the public tree, among them a tail holding only
  `identity.founded` and no checkpoint, so `verify --require=signed` failed for the whole project; through the server
  it left 6, with a signed `run.started`, and the refusal said "This key founded an identity of its own", and a refused
  `record_observation` left the same in the private tree without a word. Every operation now asks the fact first and
  founds after: each of those refusals of the fact leaves no file in the `HOME`, the public or the private tree, on the command line
  and through the server (a refusal in the global or the private tree leaves its `locks/` folder there, empty), and the
  first write that lands founds as before. The refusals' words, and what `verify`
  accepts, are unchanged.
- **A client whose name is a marker (`<id>`) no longer founds on a first write the server then refuses.** The server's
  session run carries the client's name, and the door refuses a name that is a marker (`NOT_A_REFERENCE`), but it
  asked the run only after the founding, so an otherwise accepted first write left a key, an anchor and a tail holding
  only `identity.founded`, and `verify --require=signed` failed for the whole project. The run is asked with the
  operation's own fact, before anything is founded: that write is refused with the same words, leaves no file in the
  `HOME`, the public or the private tree, and a client with a name of its own founds as before.
- **The `project` in an answer is the absolute path again, not the directory's name.** `search`, `read_record`, `audit_refs`,
  `audit_timeline`, `audit_accountability`, `audit_antipatterns` and `audit_exposure` had begun to say `api` where the
  workspace held one `api`. A name is not stable between connections: with a workspace of `work/api` and `work/alpha`
  that said `api`, and a reload into one of `clones/api` and `work/alpha`, the same `api` echoed into a write landed
  in `clones/api`, in a repository nobody had named, and nothing refused it. The path echoed there is refused as
  `UNKNOWN_PROJECT` and writes nothing. A write's `project` takes only the path (see Changed), and the
  reply to a write routed by `project` still says the directory it fell in. The cost is what the shorter name had saved:
  the budget golden's eight answers grow back by the path minus the name, once per `project`.
- **The hook handler no longer fails to fall back when an older `mnema`, which refuses `--agent-key`, exits before
  reading its input.** A payload larger than the pipe met the closed pipe, and the handler took that for a failed
  run: it did not ask again without the option and answered nothing.
- **The agent-key verbs say what they wrote, tree by tree, and refuse what cannot be an agent's key.** A
  `key enroll --agent` run again over a partial enrolment no longer says `Enrolled agent` when nothing was
  written; a tree that cannot be written after others took the vouch is named with what the others kept, for
  `key revoke --agent` too, and a tree that refuses a retirement is no longer read as "no project". Outside a
  project, a line that is not an agent request is refused as one, not as "the key is not on this machine". On a
  machine that joined an identity each tree says which identity it took the key for. `key request --agent
  --key` with a P-256 or an RSA key is refused at once (`UNREADABLE_KEY`), where it used to print a line that
  `key enroll --agent` then refused as `UNPROVEN_REQUEST`; with `--key` it no longer says the key lives in a
  folder it did not make. `mnema doctor` no longer leaves out that the record proves a retired agent key a
  member of two identities. The help of `key enroll --agent` and `key request --agent` says that the private and
  global trees, for a key that lives on this machine, take the key's consent made again under their own identity, and
  that the committed tree takes the line's identity or refuses.
- **A server that signs as an agent finds the agent in every project of its workspace, and its run's end names the
  agent the record names then.** A write routed to another project (the `project` argument, or a transition on an
  id only that project holds) was signed with the person's root: it minted a key on a machine that held only the
  agent's, or signed as the person in silence where that project enrols the agent. The close of a run, which chooses
  its key when it is written, no longer stamps the `which` read when the run opened (a person who enrolled the agent
  while the host was open made `verify` report a `run.ended` its `which` did not name). Restoring a key refuses
  an agent key (`AN_AGENT_KEY`) before anything is written; a second `key enroll --agent` landing at the same moment
  is "already enrolled", not a member's key. `verify` says of an agent key with no tail both that it may have signed
  nothing yet and that its tail may have been dropped; a refusal for a retired key promises only the trees it
  reached, and the refusal at a session's opening names no single tree.
- **The sentences of two refusals say what was checked.** The refusal at a session's opening says it checked this
  project's trees and the global tree, not "any tree this session reaches"; the sentence of a request or refusal the
  hook could not record no longer ends in two full stops.
- **The second reader binds every event in a signed range to the checkpoint's signer.** The product
  refused an event whose `signerFp` is not the key that signed the checkpoint over it, and an event
  whose `which` is its `who`; `FORMAT.md` said neither, and the Python verifier read an event's own
  `signerFp` into the enrolment fold. So it verified a record in which a checker key signs a
  checkpoint over an event naming the person's key, and §6.2 saw the person. §6 now says both rules,
  with the set an identity is trimmed of written out (Python's `strip()` removes more than
  JavaScript's `trim()`), and both readers refuse that record. `mutate.py` builds it, and the case
  `which` = `who` + U+00A0; the gap registry has a twenty-seventh entry, closed. The product's verdict
  on any record does not move.
- **The agent key's refusals and census say what holds.** `verify` calls a retired agent key that has no tail
  "retired" in the census, in each tree, not "enrolled". The refusal of a write for an agent the record does not
  enrol says why the person's key cannot sign in its place: it is protected and `MNEMA_KEY_PASSPHRASE` is not in the
  environment, or it is not on this machine. `key revoke` with a protected key says so for the person who runs it
  (`KEY_IS_PROTECTED`), not with the advice given to an agent's host. `key request --agent --key` names the kind of
  key it refuses ("an EC key", "an RSA key") and, for a key given by file, the exact file the host signs with once it
  is put in the agent's folder.
- **A limit, declared: the role of an agent key belongs to the record that enrols it.** A record that has not heard of
  an `agent.enrolled` can enrol the same key as an ordinary member, and both readers accept it there. `mnema key
  request --anchor <id> --key <file>` now refuses a file kept in the agents' folder (`AN_AGENT_KEY`); that checks the place the file
  really is (links followed), not what it holds, so a link to it is refused and a copy kept elsewhere is not recognised. `docs/what-it-proves.md` and `FORMAT.md`
  say it.
- **The host contract holds the 2,048-character ceiling of a server's instructions against Claude Code 2.1.296 and later, which moved its default.**
  Claude Code cut a server's instructions at 2,048 characters up to 2.1.295 and cuts at 4,096 since 2.1.296, as its
  changelog says; `CLAUDE_CODE_MAX_MCP_DESCRIPTION_LENGTH` sets the number. The case now asks the host for 2,048, which
  2.1.285, 2.1.287 and 2.1.296 each keep, and the pin moves to 2.1.296. The product's own ceiling does not change and
  stays safe: it is the lower of the two. What it does not know is how a host reads a description of a tool past 2,048
  on 2.1.296; the pages that said "2,048" of the host now say up to which version.
- **The front page says what mnema is not, and groups the docs by who reads them.** `README.md` carries the four
  lines of `docs/where-it-fits.md` ("Not a semantic memory", "Not an agent runner", "Not a copy somewhere else", "Not
  access control") and lists the docs under use, verify, integrate and contribute; a case holds each line to the
  sentences of the page it comes from, and every page of `docs/` to one group. Two sentences said more than the code
  holds, and now say less: the front page said "what each one does, line by line, is in Features" of products
  Features does not describe (the page that verifies itself, the agent in CI), and `docs/where-it-fits.md` said "the most that leaves
  that machine" is a digest without saying that it leaves only when you run the witness verb, and that Sigstore
  sends the identity too; `docs/what-it-proves.md` now says Sigstore's leaving is where somebody ran it.
  "Not a copy somewhere else" no longer says that what you record privately never leaves the machine: the notes
  of every tree this machine holds, the private one included, reach the agent's host, which sends them to its model,
  both when a session opens through the plugin and when the agent asks for them (a search, or a record read whole,
  answers from the private tree too; both were run against the real server for this change), and the line and
  `docs/where-it-fits.md` now say so. The stamp's page, `docs/what-it-proves.md` and `docs/cli-reference.md` now say
  what the calendar receives: a hash of the checkpoint's digest joined to a random nonce, and nothing else of the
  record, not the digest itself (only the Sigstore countersignature, where somebody ran it, sends the digest and the
  identity); the glossary no longer says the private tree "stays on that machine" but that it is not committed. The
  guard holds the line to what it contains, not to what it adds, and does not hold what a host does with the text
  once it has received it.
- **The second reader's page no longer says a cut cannot take the checkpoints with it.** It can: events cut from the end
  of a tail while `checkpoints.jsonl` stays are reported, and `prev` catches a checkpoint dropped from the start or
  the middle, not the last ones. By default both readers accept the checkpoints file deleted alone, and the last
  checkpoints deleted with their events kept; with --require signed both refuse them. The last events cut together
  with the checkpoints that covered them pass at every level, in both readers; only a copy of the record from before
  the cut shows them gone, which is what verify reads with --since. The page, the reader's own text for that limit,
  `docs/install.md`'s sentence about other MCP clients, `@mnema/chain`'s threat table and the CLI reference's line on
  cutting part of a tail (which said such a cut reads "up to the last checkpoint"; it reads as fully signed) now say
  what was read. The second reader's page also no longer says every mutation of its tool is refused: three are
  accepted by both readers and two read INCOMPLETE, and no mutation is accepted by one reader alone. It now names a
  third place the two verdicts differ: with every tail deleted and the keys left, the product at its default level
  says verified with a note per key and exits 0 (it exits 1 with `--require signed`, and with `--since` over a copy
  from before), and the second reader says BROKEN and exits 3 at its default level and with `--require signed`. The
  other pages that said every mutation is refused (the page on verifying without installing, `@mnema/chain`'s
  README, the second reader's README and a test's comment) now say the same five. The lines in the CLI reference
  and the `@mnema/code` README that said verify does not catch a whole tail deleted now say that is the default, and
  what `--require signed` and `--since` do.
- **A record in which no tail holds anything is refused by both readers, by name.** With no tails/ directory, no tail
  directory in it, or only tails that hold no event and no checkpoint, the product's verify said verified (T1 only)
  and exited 0, and the second reader said BROKEN and exited 3 without saying which committed keys had no tail, or
  VERIFIED when a tail's proof was left behind. Both now refuse it under FORMAT.md section 4, at every level of
  --require, with exit 1, and both still name each committed key with no tail (section 6.5). The product rules on the
  committed tree always, and on the private and global trees when they hold a key or a tail. A record init founded is
  never in that shape, since init writes events and a checkpoint before it returns; a .mnema/ left half made by an
  init that failed is, and fails until a first public write founds it. The second reader keeps BROKEN for a path with
  no directory at it. One tail removed whole while another remains is unchanged: a census note, verified by both, with
  --require signed too. The list verify --json carries of what no requirement answers now says that, the newest
  events cut with their checkpoint, a record erased and founded again, and a removal older than the revision --since
  compares with; it no longer says a record whose tails were removed with their keys reads as a fresh one, which it
  never did. The CLI reference, the second reader's README, FORMAT.md, and the pages on what verify proves say the
  same. The Action's comment now quotes what verify said on stderr (the issues) before what it said on stdout (the
  census), so the refusal by name stays inside the quotation however many keys the record has, and the page the
  `site` writes says `the record` of an issue that has no tail instead of `#undefined`. `inherit` still decides
  nothing by this rule, but a commit whose record holds no tail with an event or a checkpoint now fails the verify
  that reads it, so it is read as unverified and contributes no decision.
- The repository no longer takes a new em dash (U+2014). A test reads every text file in the workspace and
  fails at the line and column of one written outside the areas not yet rewritten, which it lists with a ceiling
  that only goes down; where the character is data, its escape is allowed only in the files it lists, with the
  reason. The escapes that stood in comments as punctuation are rewritten, and `AGENTS.md` and `CONTRIBUTING.md`
  state the rule.
- **The version the program says is the one that will reach npm, `0.1.0`.** The repository declared `0.2.0-beta`, a
  withdrawn pre-release that was never published to npm, and the console's recording on the front page showed it. Every
  manifest, the two version constants, the plugin manifests and the golden of `--version` now say `0.1.0`, and the
  console's recording was made again from the built binary. The records of the withdrawn pre-releases below stay as
  they were.
- **The front page's banner, steps and "how mnema fits" are drawn in the family's paint and motion.** Each carries its
  own page and the accent's glow, tonal cards and dots that run their arrows; the banner's light is faint and moves
  nothing, the steps' numbers light one after the other, and a reader who asks for less motion sees the last frame.
  Their words, frames and text alternatives do not change; their text takes the family's sizes, and the family's
  guards hold them too.
- **The banner, the steps and "how mnema fits" stand on the middle of their frame, with room around them, and are
  fainter under the accent on a light page.** Each leaves 8 units between what it draws and every side of its frame,
  centred from top to foot as well as across; the frames grow by up to 16 units, so the drawings show a little
  smaller at the same width. On a light page the glow, the tints and the faces under the accent are fainter, the
  newest cube of the banner is the accent itself with its faces parted by the page, and the chips of the steps are
  edged at 1.5; the dark pictures keep their paint, and the words and text alternatives do not change. The test that
  holds a one-unit stroke to the middle of a pixel now reads every run of a path (absolute and relative), a
  rectangle, a line, a polyline and a polygon, with the stroke and width a shape takes from its groups, under the
  translates and uniform scales of `transform` attributes and of the keyframes a shape's style names; it names a
  curve, a circle or an ellipse, any other transform and a width it does not read. It refuses whole, by name, a
  picture with what it does not read: a `<use>`, a `<symbol>`, an `<svg>` inside the picture or any element it does
  not know; a stroke, a stroke width, a transform or an `animation-name` on the outer `<svg>`, or a `viewBox` that
  does not start at 0 0; `vector-effect`, `transform-origin` or `transform-box`; a transform, a translate, a rotate, a
  scale or the `animation` shorthand in a `style` attribute, the outer `<svg>`'s included; a stylesheet that sets a
  stroke, moves a shape or gives it an animation outside a keyframes, or a keyframes it cannot parse; no `</defs>`, a
  count of `<defs>` that differs from that of `</defs>`, or a shape before the `<defs>`; and an attribute not written
  as `name="value"`. Its CSS is read by a list: in a `style` attribute and in every rule and keyframe of a stylesheet
  it refuses any property but those the script writes (`animation` and four of its longhands, `opacity`,
  `transform` and `stroke-dashoffset`) and, in a `style`, a stroke and its width, so a `d`, an `offset-path` or an
  `inset` is named. It does not read the selectors of a stylesheet, the condition of an `@media`, or what a
  stylesheet writes outside braces.

## [0.2.0-beta] - 2026-10-11, a pre-release withdrawn, from before this line

### Added

- **`mnema verify --against-sigstore` names the run a Sigstore certificate carries.** From a GitHub
  Actions job, the note of each bundle now also says the repository, the workflow, the commit and the
  run the certificate names (Fulcio's extensions 12, 9, 13 and 21), and `--json` carries them as
  `ran`. A certificate for an e-mail names none. They name a run, not the agent or the model inside
  it; the verdict, the level and the exit are what they were. The second reader still names the
  bundle and does not check it. `docs/what-it-proves.md` has the row, and `packages/action`'s README
  a recipe for an agent in CI.
- **The plugin is ported to four hosts beyond Claude Code, from one table of the hosts.** `packages/code/src/host-names.ts`
  holds one row per host and one cell per rung, (a) the MCP server and a rules file, (b) the opening
  of a session, (c) a refusal before a write, (d) a pause for a person, each saying how it is known:
  held by a test, read once on the real host, or documented and not measured. The plugin's hooks
  files and manifests, a summary on the README and the whole table on `docs/evidence.md` are
  generated from it, and a test is red when one of them was edited by hand. Codex, GitHub Copilot
  CLI, OpenCode and Gemini CLI are ported: Codex and Copilot CLI read a manifest and a hooks file of
  their own in the plugin, OpenCode a module copied into the project, Gemini CLI an extension
  installed from a checkout. Each opens a session and refuses a write where a rule refuses it,
  Copilot CLI also pauses one for a person, and each is held by a job that runs the host's real
  binary against a stand-in model, with no account. `mnema before-a-write --host` takes `codex`,
  `copilot`, `opencode` and `gemini`, and `mnema brief --hook --host codex` cuts the opening to
  Codex's own ceiling at a whole rule. Cursor's editor, Antigravity's command line, Factory Droid,
  Qwen Code, Goose, Continue's `cn` and Warp's agent are rows at the first rung, documented and not
  measured; the first two have a script to read them by hand in `plugin/captures/`.

- **Stacks: the skills and agents a project adopts.** `@mnema/stacks` is the contract of a stack (a
  `stack.json`, skills in the open Agent Skills format, agents in a neutral format, declared hooks and
  a licence), with its validator and a digest anyone reproduces with `digest.sh`; it is released with
  the other four packages. `mnema stack add <source>` reads a folder, a tar archive or an `https://`
  git address, shows the plan whole and writes only when `--expect` names the digest it showed. It
  refuses a stack that brings an MCP server, writes skills and agents where the hosts that read them
  look, and records `stack.adopted` in the tree `--scope` names; `--to <folder>` writes the files and
  records nothing. A `stack.sigstore.json` is checked offline against the trust root the binary
  carries, and the plan names who signed beside the digest. `stack list`, `show`, `diff`, `check`,
  `export` and `remove` (which keeps every file changed since it was written) read and undo; a hook a
  stack declares stays off until `stack enable` shows its script and a person at a terminal types its
  name. A session's opening says which stacks govern the project, and `mnema doctor` and `stack
  check` say where the files part from the record. Two example stacks, `evidence-first` and
  `review-pass`, and an index of stacks with a link and a digest each (`stack-index/`) are in the
  repository.

- **A fault in mnema is not a refusal, and `mnema report` shows what it would say about one.** The
  last-resort catch tells an internal error from a refusal and says which it was. An internal error is
  logged on this machine, outside the record, and `mnema report` shows its report whole (mnema's
  version, Node's, the platform, the verb, the kind of error and where in mnema it happened, and
  nothing else), and keeps your answer: `--decline` for that kind of error, `--off` for all of them.
  It sends nothing: at a terminal it prints a link that opens GitHub's issue form with the report in
  it. The MCP server's instructions tell an agent to leave the report to the person, and no tool sends
  or accepts one. The bug report on GitHub is a form.

- **The edge of an edit says when another run was there.** When a rule refused a write or asked for a
  person at a path in another run of this machine's identity, in the last 30 minutes, a reply to an
  edit there that already has something to say (a rule's push, an asking, a refusal, the hold on a
  first write) ends with one sentence naming that run's agent and how long ago. It is read from facts
  the record holds and writes nothing.

- **An event can cite the heads it was written on top of.** The envelope gains an optional `after`:
  the entry hashes of the heads of other tails the writer had read and its tail had not cited yet.
  Every reader of many tails takes an event after what it cites, whatever the clocks said. `verify`
  names a citation the record does not hold and a tail whose clock ran behind what it cites, both
  informational, and the Python reader says the same.

- **`mnema promote`** lists what is in force, in the same words, in the committed records of two or
  more projects you name (`--workspace`), and copies one of them to the global tree as `proposed`,
  with a `derived-from` link to each instance you cite. It never scans the disk.

- **`MNEMA_CACHE_DIR`** keeps the cache of reads in a directory you choose: a checkout you cannot
  write to, the worktrees of one project, or a CI cache. It stays a cache.

- **`mnema rules-file` carries a rule addressed at a directory**, as `dir/**`, and says what each host
  adds to a glob.

- **The Python reader takes `--require signed`**, with the meaning `verify --require=signed` gives it.

- **A subagent is asked to hand its decisions back in a block that can be checked.** `mnema handback`
  runs at the host's `SubagentStop` event: a final reply that does not end in one fenced block whose
  info string is `mnema-handback`, holding `{"decisions":[{"settled","why","turnedDown"}]}` (the list
  empty where nothing was settled), is sent back once with the format as the reason; the second stop of
  the same subagent is let through. `mnema handback --schema` prints the JSON Schema the check applies.
  It checks the shape and never whether the subagent settled something, and it has its own switch,
  `subagent-handback`. Held against the real Claude Code binary; Codex and Copilot CLI document an
  equivalent event and the host table says so, with no port.

- **Stacks in the console and in the editor.** `mnema stack index [folder]` prints the entries of an
  index of stacks (name, version, link, digest, and the folder of one kept in the checkout) and
  `--json` gives them to a program; `mnema stack list --json` does the same for the installed ones. The
  console runs the stack readers and, as for every verb that can change the record, refuses the acts
  (`add`, `remove`, `export`, `enable`, `disable`) and names the shell. The VS Code extension, which is not
  published, gains a "mnema: stacks" panel: list, show, compare, check, export, remove, and add from a folder or
  from the index, each running the `stack` verb; an add shows the plan the command line printed, whole,
  asks once, and writes with the digest that plan showed. It has no control that turns a hook on.

- **The record can say which stacks govern the work.** Two new event kinds, `stack.adopted`
  (`payload.name`, `payload.version`, `payload.digest`, `payload.scope`) and `stack.removed`
  (`payload.version`, `payload.digest`, `payload.scope`), name a stack by its digest and say in
  which tree it governs: `public`, `private` or `global`. Neither carries a path, a source
  address or a credential: the write door admits only closed forms, and a reader refuses any
  field the contract does not declare. `mnema stack add` and `mnema stack remove` write them. The Python reader takes them
  from `event-schema.json` with no code of its own (`packages/chain/FORMAT.md`, section 6.6).

- **A Sigstore countersignature.** `mnema witness sigstore` signs the last checkpoint of each
  tail with a short-lived Sigstore certificate (the browser here; the job's own token in GitHub
  Actions) and files the bundle at `witness/<checkpoint>.sigstore.json`. Of the record only the
  checkpoint digest leaves; the e-mail, or the repository, the workflow, the commit and the run, goes into Sigstore's
  public log by design, and the help and the act say so. In GitHub Actions it refuses a private
  repository. `mnema key sigstore <identity>` records the claim (`account.linked`,
  `service: "sigstore"`, no new kind) that lets a bundle speak for an identity of the record,
  an e-mail as `sha256:` and the SHA-256 of the address, never the address; a workflow as it is;
  and
  `mnema verify --against-sigstore` reads every bundle offline against the trust root the binary
  carries, in notes. The Python reader names each bundle as not checked (gap G26).

- **A link can be taken back, by the identity that recorded it.** A new event kind,
  `link.retracted` (`payload.target`, `payload.rel`, `payload.reason`), names an edge the way
  `knowledge.linked` did and says why. `mnema unlink <subject> <target> --rel <label> --reason "<why>"`
  and the `retract_link` tool write it, after resolving an `ADR-<n>` label on either end as
  linking does. Nothing is erased: the link's own event stays, and every read that applies a link
  (`rules`, `before-a-write`, the opening brief, `governing_rules`, the edit census) stops seeing
  the edge once its only asserter took it back, so a rule addressed at a path stops acting there.
  The graph readings (`refs`, `diagram` and the `references` tool), which show the history of what names
  what, keep the link and mark it `(retracted by its author)`.
  Any key of that identity retracts it; another identity is refused with `NOT_THE_AUTHOR`, a
  retraction it signed anyway is not applied, and `mnema verify` names it in a
  `census [foreign-link-retraction]` line, informational, exit unchanged. The rule is in
  `packages/chain/FORMAT.md` §6.4, with a vector; no byte of any existing kind changed.
  Known limits: a binary from before this change refuses a record holding a `link.retracted` as
  an unknown kind, so `verify` fails there and every read of that tree stops with
  `unreadable stored line` until that machine is upgraded. And the retraction follows the link to
  the FIRST tree, in the order every locate walks, that holds a link of that edge: when another
  identity also recorded the same edge in an earlier tree, `unlink` is refused there with
  `NOT_THE_AUTHOR`, and there is no flag to point it at the later tree that holds yours.

- **`mnema doctor` sees what keeps VS Code's agent from loading the plugin, and `--fix vscode`
  mends it.** The doctor reads the user `settings.json` of VS Code (the places of each platform,
  the snap's old one included) and says whether `chat.pluginLocations` is set, whether it lists
  a mnema plugin that exists and is the version of the binary, and what to run. `mnema doctor
  --fix vscode` is the one thing it writes, and only when asked: it shows the change (`--dry-run`
  stops there), copies the file aside, edits that one setting without losing the file's comments
  or trailing commas, and refuses a file it cannot edit safely. It lists the marketplace copy of
  the plugin, whose path does not change at an update. The doctor also sees the mnema server
  declared in any project of `~/.claude.json`, one whose directory is gone included, and says
  how to remove it, and names a script on the `PATH` that shadows the real `mnema`.

- **The record says which key is a backup.** A new event kind, `backup.declared`
  (`payload.backupFp`), says that one of an identity's keys is kept off the machine. `mnema init`
  writes it when it enrolls the cold backup. `verify` and the Python reader read it: a declared
  backup with no tail is said as `census [backup-key]` on every machine, so an honest clone no
  longer carries a `census [key-without-tail]` note, and any other key with no tail still gets
  one. The declaration is accepted only from the key's own identity (one naming another
  identity's key is refused) and takes effect only when a checkpoint covers it
  (`packages/chain/FORMAT.md`, section 6.5).

- **An optional git hook that suggests the `Mnema-Decision` trailer.** `mnema commit-hook install`
  writes a `prepare-commit-msg` hook, `mnema commit-hook uninstall` removes it, and nothing else
  installs it: not `init`. It follows `core.hooksPath`, refuses (naming the path) to replace a hook it
  did not write, and removes only a file that is byte for byte its own. In a commit made in an editor
  it appends `#` comment lines naming the decisions in force that govern the staged files, which git
  drops unless the `# ` in front of a line is removed. It never fails a commit: with `mnema` missing
  from the hook's `PATH`, or failing, it does nothing.
- **A `mnema_path` option on the plugin.** Both plugins declare a `userConfig` option for the
  absolute path of the `mnema` to run; left as `mnema` (the default) they run the first one on the
  `PATH`, as before. The hooks read it from `CLAUDE_PLUGIN_OPTION_MNEMA_PATH` and the MCP server
  through a small launcher (`server/launch.mjs`) that treats an unsubstituted placeholder as no choice
  made, so a host that does not know `userConfig` still starts the `PATH`'s `mnema`. The manifests
  also carry the `$schema` of the Claude Code plugin manifest.
- **A guard on the plugin's `hooks.json`.** A test refuses an event, a matcher-group key, a handler
  key or a handler type that Claude Code's hooks documentation does not list (the list carries the
  date and the page it was read from), so a typo that would leave a hook silently mute turns the
  suite red.
- **Example rules (`examples/rules/`).** A first rule ready to take as it is: an edit to `biome.json`
  is held for a person (`asks-for-a-person`). It is a short script of `mnema` commands, and a test
  runs it against a sandbox and checks that the product asks for a person on that file and on no
  other.
- **`--stdin` and `--body-file` on `skill create`, `memory` and `observe`.** The long text of a
  write can come from standard input or from a file instead of the line, as it already could for
  `decision record`; the text typed on the line (`--body`, the `memory` argument, `--text`) still
  works, and a line that gives it from two places is refused with the places it named. A missing
  text is now this refusal, not the parser's.
- **The SDK names the id behind an `ADR-<n>` label.** `acceptDecision` and `rejectDecision`, handed
  the label a write printed instead of an id, refuse as before (`UNKNOWN_DECISION`) and now carry a
  `message` with the sentence the command line and the MCP server say: the id (or ids) that label
  stands for. The three doors say it from one function.
- **`mnema rules <path>` and `mnema why <path>` read a path where it really lands.** A path that
  a link leads to somewhere else inside the project is read again
  at that place too, with the same resolution the write gates use, and the rules of both places are
  added together, each once, so the reading never says less than the gate applies; a link that
  leaves the project is answered as written. The same
  resolution now reads a relative link from the directory it really sits in, so a link inside a
  directory that is itself a link no longer climbs out of the way it was spelled.
- **`doctor` and the plugin's hand-over hook point at the pre-release.** With no `mnema` on the
  `PATH`, or another program answering to the name, they used to say `npm i -g @mnema/code`, which
  answers 404 until the packages are published; they now give the install of the pre-release from
  its four tarballs, the line the root README gives.
- **A checker key can be retired.** `mnema key revoke --checker <fingerprint> --reason "<why>"`
  records `checker.retired`, a new event kind, signed by any identity of the record, as an
  enrolment is. Once a checkpoint covers it, `mnema verify` refuses a `check.passed` or
  `check.failed` the key signs after it, any other fact it signs, and a `checker.enrolled` naming it
  again; `check run` and `key enroll --checker` refuse the key. The results it signed before stay
  valid and `verify` names them in its census, informational, because a leaked key can date a
  result before its own retirement. `mnema audit accountability` says who retired the machine. The
  Python reader folds the same rule, and the two readers agree on it.
- **The Action runs the checks.** `@mnema/action` takes a `checker-key` input, the private half of
  a checker key from a repository secret: after its other steps it runs `mnema check run` with it,
  leaves the results in the working tree and fails when a check did not pass. A declared program
  is started without the Action's inputs in its environment.
- **What each host hands the MCP server it starts is measured in the host jobs.** In place of
  the product's own server, each job starts one that writes down the name the client announced, the
  executables above it and which of a closed list of variables exist in its environment (names
  only, never a value or a path), and the case asserts them by value. Held for Claude Code, Codex,
  GitHub Copilot CLI, Gemini CLI and OpenCode; in VS Code's agent's job no handshake of the plugin's server
  is seen, and a case says so, without saying why. The table is in `docs/evidence.md`.


### Changed

- **Every third-party action in the workflows is pinned by the SHA of a commit.** `uses:` named a moving major tag
  (`actions/checkout@v7`); it now names the 40-hex commit, followed by `# vX.Y.Z` for the release it was taken from,
  and a test is red on a tag, a branch, a short SHA or a SHA with no version. It does not check that the SHA
  belongs to the tag in the comment. Dependabot's `github-actions` ecosystem is unchanged.
- **The host contract checks are named for their host alone on a pull request and a push.** The six jobs
  carried the pinned version of the host in their name (`host contract (codex 0.161.0)`), so raising a pin
  would have renamed a required check; the name is now `host contract (codex)`, and the version stays in
  the run's summary. The weekly and manual runs append the version they were given, and nobody requires
  those. A test reads the workflow and is red on a name that is not the host plus that one suffix.
- **The node 24 cell runs the suite once, instrumented, and the coverage floors carry a declared slack.** The cell used to
  run it twice (plain, then for the coverage gate). Floors are now 93.7 statements, 86.8 branches, 96.0 functions
  and 95.2 lines: the figures measured on the runner (94.23, 87.33, 96.54, 95.71) minus half a point. The guard that
  scans the workspace for callers of the gate's derivation reads the tree once, where it read it once
  for each name it asked about.
- **The private tree lives beside the repository's objects.** Inside a git repository it moved from
  `<project>/.mnema/private/` to `<git common dir>/mnema/<project path>/private/`, so `git worktree
  remove` no longer deletes private notes; every worktree reads the same notes and writes a tail of its
  own. `mnema doctor` names a worktree that still holds notes in the old place, and `mnema doctor
  --fix private-tree` moves them (`--dry-run` says what it would move).
- **Ed25519 is verified under one strict rule** by the product, the Python reader and the page
  `mnema site` writes: canonical encodings, no key and no `R` of small order, and `S < L`. A signature
  that some Node versions accepted over a small-order key is refused by all three. The 1,077 vectors of
  Wycheproof, CCTV and ed25519-speccheck, copied with their licences, hold the three to one verdict.
- **A stored line that is not UTF-8 is refused** by every reader, naming the byte, where it used to be
  read with U+FFFD in place of the bad bytes. A torn last line cut inside a character is dropped, as
  any torn last line is.
- **`mnema --help` is grouped by the flow of the work**: Record, Hand over, Verify, Read, The git log,
  This machine, Called by a host, with only the name in the column.
- **The console has a band behind each command sent and a dot before each answer**, with a faint line
  under an answer that names the verb, how long it took and the hour; the guide down the margin and
  the margin are gone.
- **A refusal of a write opens with the rule that refuses it**, and says the shell is not covered.
- **An e-mail address in a body is replaced with `<email>`** before it is recorded, on every door, and
  the reply says so.

- **Eight verbs went under the noun they belong to; the old names are gone, with no alias.**
  `skills` is now `skill provenance`. `focus` is part of `resume`, which lists the runs the actor
  has open under the last one (`--json` already carried them as `focus`). `accountability`,
  `antipatterns` and `exposure` are now `audit accountability`, `audit antipatterns` and
  `audit exposure`. `handoff`, `next-actions` and `guard` are now `task handoff`, `task next` and
  `task guard`. The tools of the MCP server keep their names. The console, which offers only the
  verbs that cannot change the record, no longer runs `task next`, `task guard` and
  `skill provenance`, because a group is classified by its most powerful member.

- **A clean `mnema verify` is one line.** The census note about the backup key `init` makes and the
  line saying the private tree holds no record are informational, and now come only with the new
  `--verbose`. A break, an issue, any other census note and the exit are the same with and without
  it. `docs/where-it-fits.md` says what a signed commit proves and what a mnema record does.
- **Requires Node 24.15.0 or a later 24, or 26.0.0 or later.** The floor was 22.12.0; Node 22
  and Node 25 are out of the range. The library that checks a Sigstore bundle (`@sigstore/verify`
  4.1.2) declares `^24.15.0`, and the binary refuses any Node outside the range in one line, a 22,
  a 23, a 25 or a 24 below 24.15.0 included. CI runs the suite on 24.15.0, the current 24 and 26.
- **The cache is `node:sqlite`, and nothing is built at install.** The projection cache used
  `better-sqlite3`, a native addon downloaded or compiled per platform and ABI; it now uses the
  `node:sqlite` the Node ships (a release candidate from 24.15.0, no warning there), so there is no
  install script and no prebuilt binary to miss. The record, its format, the locks and the cache's
  tables are the same, and a cache written by the older build is replaced on the next read, as any
  cache of another build is. Measured on a 1,500-event record against the build before, no verb
  is more than 1.04 times what it was.
- **The Action's own test has room in its time limit.** Its cases start the real `mnema` binary
  (seven processes of set-up and two per run); the slowest took 4.3 to 4.5 s measured alone against
  the 5 s default, and went red once on a loaded runner. The limit is 20 s for that file; nothing
  in it waits on a network.

### Fixed

- **A refusal no longer says a write was not appended when it was.** Every write now appends and signs
  in one hold of the tail's lock. It used to sign under a second hold, and when that one was refused
  the reply said "not appended" about a fact already on the chain.
- **A busy tail no longer turns a rule off.** The edit gate decides a refusal or a pause by reading and
  answers whatever the append does; when the fact cannot be recorded in its time, the reason says the
  refusal could not be recorded, and why.
- **A lock file that names no pid is broken once it is older than 10 seconds**, where it used to refuse
  every write until somebody deleted it.
- **A Node below the floor is told so in one sentence**, where some versions failed to load the program
  first: the entry checks the version before it links anything else.
- **A tail directory that holds no event is not counted as a tail**, which made a witnessed record read
  short of `fully-signed`.
- **An `ADR-<n>` label means the same thing in every verb that takes an id.** `decision move`
  refused the label while `link` accepted it and recorded the text "ADR-1" as one end of an edge
  pointing at nothing. A label that names exactly one decision in the project is now accepted
  (`decision move`, `decision supersede`, `show`, `refs`, `timeline`, `observe`, `check declare`,
  `link`, and their MCP tools and SDK calls) and is turned into that decision's id before anything is
  looked up or written. A label two trees both carry is refused with the ids that carry it, and a
  label no decision carries is refused by `link` instead of being recorded.

- **A tail's lock is no longer taken from a live holder.** A waiter used to break a lock a minute
  old even when its process still answered, so a holder that was alive and slow (a stopped process,
  a suspended laptop) could end up with a second writer on the same tail. Only a lock whose process
  is gone is broken now; a pid reused by an unrelated process keeps the tail busy, and the refusal
  says to delete the lock file it names.
- **A timestamp calendar is contacted only on the https port.** A proof naming an operator's host on
  another port is refused and not contacted.
- **The by-hand capture scripts read from the home they say they use.** In the script for Cursor's
  editor, `claude plugin list` ran before the scratch `HOME` was exported and read the plugin of the
  real one; it now runs after. In the script for Antigravity's command line, the block that writes
  the probe did not enter the project first; it does. The scripts for Cursor's command line and
  editor gain a case, `what-the-host-hands-the-server`, that registers the same server the host jobs
  use and has a person copy the name the client announced, the executables above it and which
  variables of the closed list exist, names only, into the capture.

### Known limits

- The hand-back check is on by default: a subagent whose final reply lacks the block costs one extra
  turn (the stand-in model's session took about half a second longer, measured on Claude Code); its
  switch, `subagent-handback`, stops it. Claude Code also fires `SubagentStop` for its internal
  agents, and each of those is sent back once too; VS Code and Cursor were not measured.
- A binary from before `after` stops reading the record once an envelope carries it, as it does for
  any field it does not know; one from before the UTF-8 rule reads a line that is not UTF-8 instead of
  refusing it.

- A binary from before `stack.adopted` and `stack.removed` stops reading the whole record once
  one is in a tree it reads, as it does for any kind it does not know (`packages/chain/FORMAT.md`,
  section 4.1).

- A binary from before `checker.retired` stops reading the whole record once a retirement is in
  the committed tree, as it does for any kind it does not know (`packages/chain/FORMAT.md`,
  section 4.1).
- A retirement does not take back the results the key signed before it: they verify, and the
  census names them. Which of them the key signed after it leaked, the record cannot say.

- A binary from before `backup.declared` stops reading the whole record once `init` has written
  one into the committed tree, as it does for any kind it does not know.
- A record written before `backup.declared` carries no declaration, and a later `init` does not
  add one: its backup still reads as `census [key-without-tail]` on every machine but the one
  that made it, and the note says that an undeclared backup reads that way.
- A Sigstore bundle is no witness level: it never moves the verdict, the level,
  `--require witnessed` or the exit. The trust root is carried, not fetched, so a bundle signed
  after Sigstore turns its keys over reads `not covered` on this binary. The suite signs against
  Sigstore's own test doubles; the public instance was signed against once, by hand, through the
  `Sigstore probe` workflow.

## [0.1.0-beta] - 2026-10-05, a pre-release withdrawn, from before this line

The first release of this line: `@mnema/code`, and the three packages it is built from. The
numbering starts over here: it does not continue the 0.x alpha.
Requires Node ≥ 22.12.0; the packages are ESM-only.

### Added

- **A front page that says who it is for.** The root README opens with the promise, honest badges and
  the first-record recording, then who it is for and when not to use it; one section lists what else
  the product does, each with what it does not prove. The package pages gain the log read against
  the record, the inherited record, `doctor`, the plugin's skills and the server-only plugin.
- **A guard on commit e-mails.** The pull request job that keeps the tool's footer out of the record
  now also refuses an author or committer outside `*@users.noreply.github.com` (GitHub's own
  `noreply@github.com` is allowed as a committer), and the non-merge commits of one pull request
  must share a single author address, since the squash turns any other into a `Co-authored-by`.
- **A library door to the record** (`packages/sdk`, not published): `openRecord` records a decision, accepts
  or rejects one, takes a note, reads the brief, the notes and the rules for a path, and verifies the
  record, each by calling the function the matching command calls; `mnemaHooks` returns the
  Claude Agent SDK hooks that hand a session the opening document and ask the record before a write.
  A test holds the command line, the MCP server and the library to the same events and the same
  refusal codes. `@mnema/code` gains one subpath, `library`, which only the SDK is meant to import.
- **A VS Code extension for the person who judges** (`packages/vscode`, not published): a lens over
  each file a rule in force addresses, a panel of decisions awaiting judgment that accepts or
  rejects through the command line's own decision verb with the required note, a notice when one is proposed while
  the window is open, and the verify level and channel state in the status bar. Every read and
  write goes through the `mnema` command line.
- **Decisions inherited from another repository** (the `inherit` verb): a project points,
  in the committed `.mnema/inherit.json`, at a git repository that holds a record and at one commit of
  it. `mnema brief` prints that record's decisions in force in a section of their own, naming the
  repository and the commit; they are read and never signed by the project, and the project's
  `verify` does not count them. A record that does not verify at the commit prints none, and the
  brief says so. Moving the pointer is explicit and shows what changes first; the copy is kept
  under the mnema home, outside the project. Inheriting is trusting that repository at that commit.
- **A rule can carry its check** (the `check` command): a decision in force names the program that
  checks it, and a machine with a key of its own records, at a commit, whether the rule held. That
  key is enrolled by a member of an identity (the `--checker` form of the key request and enroll
  commands) and signs check results only: `mnema verify` refuses a check result from any other key
  and any other fact from that key, and `mnema audit accountability` lists it as a machine. Four new event
  kinds, read by both verifiers.
- **A GitHub Action over the record** (`packages/action`, not published): on a pull request it keeps
  one comment saying which events the pull request adds to the record and which changed files an
  accepted rule addresses, and fails the check when `mnema verify --require=signed` fails. An
  optional input also fails it when a rule that asks for a person addresses a changed file and only
  the author has approved. It reads the record and writes nothing but the comment.
- **A signed, append-only record in the repository.** Decisions with their reasoning and the
  options turned down, the patterns a team works by, tasks, handoffs, memories and
  observations, as typed facts in `.mnema/`, committed with the code and handed to every
  clone. Every fact is hash-chained, and every write the command line or the MCP server makes
  is signed before it returns.
- **Three trees to write to**: the committed project record the team shares, a private one
  for the machine, and a global one for what outlives a project. Every write says which tree
  it landed in.
- **A lifecycle for decisions.** A decision enters `proposed`, is in force once `accepted`,
  and is changed only by a new decision that supersedes it, never by an edit. A move the gate
  does not allow is refused with a typed reason, the same on the command line and over MCP.
- **Two surfaces over one record** in `@mnema/code`: an MCP server over stdio (`mnema mcp`)
  that an agent writes through while it works, and a command line for reading, auditing and
  verifying.
- **`mnema verify`**, which needs no private key and no network, names the level it reached
  instead of answering yes or no, and exits non-zero on a broken record, so it drops into CI.
  `--require=signed` catches checkpoints taken out from under the events they signed; a cut
  that took the newest events with their checkpoint reads as a shorter honest record.
- **An outside witness, opt-in.** `mnema witness stamp` has the public OpenTimestamps
  calendars attest a checkpoint's digest, so a record rebuilt later cannot claim a history.
  Only the digest leaves the machine.
- **Secrets kept out by their format.** A value in a shape the product recognizes never
  reaches the chain; a password written out in prose does, and nothing deletes a fact
  afterwards.
- **A Claude Code plugin.** A session opens with the decisions in force, the adopted patterns
  and the notes recorded for the project: first the ones that share a word with what the
  session touches (the files changed in the working tree, the tasks in progress, the branch,
  the last three commits), read with no model, then the newest. At each edit, the rules addressed at that file land beside the result
  of the write, and a rule recorded as asking for a person holds the write until one decides.
  Each channel can be switched off, and switching one off is itself a signed fact. VS Code's
  agent and Cursor's command-line agent are handed the opening.
- **Reads that pay for what arrived, not for the record.** The projection the command line and the
  hooks read from is kept on disk beside the record, brought forward by the events that landed
  since the last read, and rebuilt whole whenever it cannot be shown to be a continuation (a
  sealed segment whose size or modification time changed, the active one whose size changed, a
  different record, a different build). A rewrite of the active segment that keeps its size is
  not seen by the projection, and `verify` refuses it. Deleting it changes no answer, only the
  time. A write numbers, moves and checks who counts from that projection rather than from a
  replay held under the lock; measured at 100 thousand events, 0 of 27 writes timed out waiting
  for the lock with the projection warm, and 1 of 18 on the first use.
- **A console.** `mnema` alone at a terminal asks what you want to do here, and its first
  door opens a session that reads the record and refuses to write. It needs a window at least
  80 columns wide and 42 rows tall.
- **`@mnema/chain`, the proof engine, released on its own** with zero runtime dependencies.
  Its tarball carries the format's specification (`FORMAT.md`), the published canonical
  vectors and event schema, and a second verifier written from that document in
  standard-library Python, importing nothing of the product.
- **`@mnema/core` and `@mnema/context`**, released because `@mnema/code` depends on them: the
  work domain (the gate, the projections, identity) and the read-only derivations that turn
  the record into the context an agent is handed.
- **The read-only package is `@mnema/context`.** It was called the copilot layer while it was built,
  and the name collided with GitHub Copilot, so it is renamed before its first release.
- **Licensed under Apache-2.0 alone, with a `NOTICE`.** The whole repository and every package
  carry the Apache License 2.0 and a `NOTICE` that credits the author; each tarball ships both.
- **Source maps that carry their source.** Every map a package ships holds the text of the
  files it names, so a debugger in an installed tree can open them.

- **A read-only diagram of the state machines**, and the timeline and references of one entity
  (the `diagram`, `timeline` and `refs` verbs): mermaid text on stdout, nothing written.
- **A signed retraction for notes**: a memory or an observation can be taken back by a fact
  of its own, and the note stops being offered while its history stays.
- **A rule that refuses a write** (`refuses-a-write`): the relation, the signed fact that
  records a refusal at a channel, the switch that turns it off, and one decision that carries
  it; the three hosts' pre-write hooks answer `deny` for a path such a rule addresses.
- **Keys compared with GitHub's** (`verify --against-github`, when asked): the signing keys
  against the SSH keys the linked account publishes.
- **The agent's second channel to write**: skills, a session tally, a hold on the first write
  and a reader for the corrections an agent was given.
- **Decisions imported as proposals** from the ECC Memory Vault, superpowers rulings and
  Claude Code memory files (`decision import`).
- **The `site` verb**: the committed record as one page that verifies itself in the browser.
- **Small things the command line should do**: a rationale from a file or from stdin, a rules
  file for Claude Code, `doctor`, a plugin without hooks, a warning when a skill is exported.
- **`verify --since`**, and a sentence saying how far a green `verify` proves; a stored line that
  is not canonical is refused.
- **Invisible characters made visible**, a repeated refusal said once, and a test that private
  notes stay in their project.
- **Guards on the plugin's hooks and the repository**: hook ids, `AGENTS.md`, a pull request
  template and no home paths.
- **The git log read against the record.** Four read-only verbs: `trailer` prints the
  `Mnema-Decision: ADR-n` line for a commit message; `commits` lists the commits that cite a
  decision and, apart, those that touched the paths it addresses; `why` shows the decisions a file
  or a commit stands under; and `aging` lists the accepted decisions whose paths changed in many
  commits since they were accepted.


### Changed

- The trunk is now named `main` (it was `main-v1`); the 0.x alpha is on the `archive/alpha-0.14` tag.
- Only the identity that wrote a note retracts it, with any key of that identity. `mnema retract`
  and the `retract_note` tool refuse another identity and say whose the note is; a retraction
  another identity signed anyway is not applied, so `search`, the opening read and `recall` keep
  serving the note; and `mnema verify` names it in a census line, informational, with the exit
  unchanged. The rule is in `packages/chain/FORMAT.md` §6.4; no byte of any event changed.
  Known limit: a binary from before this change still applies such a retraction and hides the note.
- **A write is decided on the record as it stands, under the lock**, every write is synced to
  disk, and a move made apart from the writer's view is said so.
- **The console shrinks one axis per resize**, every frame held to the screen.
- **The tests of every package are type-checked** by `pnpm typecheck`, and what the checker
  found is fixed (326 errors, 0 left).
- **The docs say what holds today.** The README gains two rows in the table of what does not
  hold: a leaked checker key signs "passed" for any rule and commit and no fact withdraws the
  role, and a binary from before a kind existed stops reading the whole record once that kind
  is in the committed tree. The install section says nothing is on npm yet and gives the
  command for the pre-release's four tarballs. The README shows what the `ADR-<n>` label is and
  that `decision move` takes the id. `SECURITY.md` says the alpha lives on the
  `archive/alpha-0.14` tag, and `AGENTS.md` says the tests are type-checked.
- **A label typed where an id belongs is answered with the id.** `decision move`, over MCP too,
  refuses an `ADR-<n>` and names the decision, or the decisions, that carry it. The label is
  still no address: a tree numbers its own.

### Fixed

- The brief, and every other line that passes through the rule of the line, now writes the Unicode Tag characters (U+E0000 to U+E007F) as visible escapes; they sit outside the basic plane and slipped through.
- A rule that refuses a write, or asks for a person, no longer stops at the path the host wrote:
  a write through a symbolic link (or into a new file under a linked directory) is matched against
  where it really lands inside the project as well, the refusal still outranking the asking. A link
  that leaves the project is matched by the path as given.

### Known limits

- A leaked checker key keeps signing results the verifier accepts: the role narrows what the
  key can sign, and no fact withdraws it yet. A program started by `check run` can read the key.
- A binary from before a kind existed stops reading the whole record once that kind is in the
  committed tree (`packages/chain/FORMAT.md` §4.1).

[Unreleased]: https://github.com/mnema-work/mnema/commits/main
[0.1.11]: https://github.com/mnema-work/mnema/releases/tag/v0.1.11
[0.1.10]: https://github.com/mnema-work/mnema/releases/tag/v0.1.10
[0.1.9]: https://github.com/mnema-work/mnema/releases/tag/v0.1.9
[0.1.8]: https://github.com/mnema-work/mnema/releases/tag/v0.1.8
[0.1.7]: https://github.com/mnema-work/mnema/releases/tag/v0.1.7
[0.1.6]: https://github.com/mnema-work/mnema/releases/tag/v0.1.6
[0.1.5]: https://github.com/mnema-work/mnema/releases/tag/v0.1.5
[0.1.4]: https://github.com/mnema-work/mnema/releases/tag/v0.1.4
[0.1.3]: https://github.com/mnema-work/mnema/releases/tag/v0.1.3
[0.1.2]: https://github.com/mnema-work/mnema/releases/tag/v0.1.2
[0.1.1]: https://github.com/mnema-work/mnema/releases/tag/v0.1.1
[0.1.0]: https://github.com/mnema-work/mnema/releases/tag/v0.1.0
[0.2.0-beta]: https://github.com/mnema-work/mnema/tree/a8907992a60527d2d3dad1c61bafce983e54af46
[0.1.0-beta]: https://github.com/mnema-work/mnema/tree/1c17287fa389b2ef75f1d2ea71d4c7fbca54889d
