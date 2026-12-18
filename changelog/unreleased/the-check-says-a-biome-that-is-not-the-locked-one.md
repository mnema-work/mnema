Changed

- **`pnpm check:contribution` says when the installed Biome is not the locked one.** A clone whose `node_modules`
  came from another lockfile ran another Biome, whose rules can differ from the one CI runs. Before its first step
  the check now prints one line on stderr with both versions and `pnpm install --frozen-lockfile`. It only warns:
  every step still runs, and `--plan` prints what it printed before.
