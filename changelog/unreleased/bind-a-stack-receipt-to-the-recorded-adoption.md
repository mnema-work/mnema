Fixed

- **A stack receipt's file and hook lists are bound to the recorded adoption.** The receipt now keeps the stack's listing
  and the text of `stack.json`, and a receipt whose files or hooks are not the ones of the adopted digest is refused.
  `stack enable` reads a hook from the source, `stack disable` takes back what was approved even when the receipt is
  refused or gone, and an approval of another file than the hook's is `stale`. On an installation made by 0.1.10 or
  earlier, whose receipt has no listing, `stack remove` records the removal, deletes no file and names each one for you
  to delete, and `stack export` asks for the stack to be added again after that.
