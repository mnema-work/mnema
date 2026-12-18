Changed

- **The host contract holds Codex 0.178.0.** The hook before a patch now also receives `tool_target_is_remote`, which
  the gate does not read; what Codex sends of the plugin's tools is unchanged. The case that reads the hook's payload
  now puts a rule at an address in its record, so the gate starts `mnema` whatever else the machine holds.
