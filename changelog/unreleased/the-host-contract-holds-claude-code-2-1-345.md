Changed

- **The host contract holds Claude Code 2.1.345.** The hook that runs after a write now also receives `context_window`
  and `model`, which the handler does not read, and the host's own `ToolSearch` entry weighs 1,436 bytes, 329 tokens
  (1,450 and 332 on 2.1.311). The weekly run against `stable` and `latest` was red on both since 2.1.345.
