Changed

- **The session journal page says what the project digest is.** The folder a session's journal is kept in,
  `sessions/<project digest>/`, is named by the first 16 hexadecimal characters of the SHA-256 of the path of the project's
  private tree, under the common git directory in a repository and `.mnema/private` outside one; the page now says so, and that
  `tool-calls/<project digest>.jsonl` uses the same digest. A test writes a journal both ways and checks the folder by that rule.
