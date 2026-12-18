Changed

- **The CLI bundle step says it when it removes the built-in stack index.** Run alone after a build,
  `node packages/code/build/the-cli-bundle.mjs` empties `dist/bundle/` and with it `dist/bundle/stack-index/`; it now
  prints one line on stderr naming the step that puts the index back, `node packages/code/build/the-stack-index.mjs`. A
  second `pnpm build` prints it too, and puts the index back in its next step; a fresh build prints nothing.
