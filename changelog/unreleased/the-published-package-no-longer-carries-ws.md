Security

- **The published package no longer carries ws, so the advisory GHSA-37g9-w4hg-h9qr no longer reaches it.** The console bundled `ws` through ink, the library behind the console; ink 8 uses Node's own WebSocket, and the third-party notices no longer name `ws`.
