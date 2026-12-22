Fixed

- **`mnema site` works from an installed package.** The package on npm did not carry `dist/site-verifier.js`, the script the page verifies the record with, so the command failed on every install.
