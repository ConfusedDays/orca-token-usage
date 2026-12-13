# Verification · 1.3.0

Run from the root of a clean checkout with Orca 1.4.306 and Node.js 24.

- `orca plugin validate .` checks the manifest, plugin key and access declarations.
- `orca plugin test .` runs 16 tests covering synthetic session files, duplicate records, missing values, filtering, pricing, cache comparisons, consent, timing and UI helpers.
- `orca plugin check .` validates the package. This DOM-based panel has no components panels or custom editors for the CLI to render.
- `orca plugin release-entry . --json` reads the committed files from Git.

The screenshots use the published panel in an offline browser with simulated host APIs and generated requests. No live session data was used. The release archive contains the committed files at its root.
