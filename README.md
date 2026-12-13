<h1 align="center">Session Usage for Orca</h1>

<p align="center"><sub><strong>English</strong> · <a href="docs/readme/README.zh-CN.md">中文</a></sub></p>

![Seven-day overview of AI session usage in Orca](images/cover.png)

Inspect local AI sessions from Orca’s right sidebar. Supported sources are Codex, DSH, Antigravity, Claude, Pi and OpenCode. **All screenshots use synthetic data.**

## Install and update

Requires Orca 1.4.306 or later. Read the migration and permissions sections first. Run `orca plugin install ConfusedDays/orca-token-usage@v1.3.0`. Review the source, permissions and fingerprint before running the approval command printed by Orca. Once listed, you can also install by key and update with `orca plugin update confuseddays.session-usage`. For a pinned Git tag, reinstall with the new tag.

[Installation guide](INSTALL.md) · [Download ZIP and SHA256SUMS](https://github.com/ConfusedDays/orca-token-usage/releases/tag/v1.3.0) · [Changes in Chinese](CHANGES-1.3.md)

## Local migration

Folder installs of 1.2.0 use `local.session-usage`. Local 1.3.0 builds may share this key. The public publisher is `confuseddays`, so the new key is `confuseddays.session-usage`. **Do not run both installations together.** Record your preferences or export them if available. Manually disable or uninstall the local copy before installing the public build. Settings and storage do not transfer across keys. Reconfigure the plugin or import a compatible configuration.

## Using the panel

Select the gauge icon in the right sidebar. Mod+Alt+Shift+U toggles the sidebar. Wait for the first indexing pass to finish before reading totals.

- **Overview** starts with seven days. Pick today, 30 days or an inclusive custom range and combine source, model and session filters. Switch the dot heatmap between tokens and requests. Hollow dots indicate zero and dashed outlines indicate missing data. Select a day to inspect requests. The chart draws up to 366 days.
- **Requests** provides sortable, paginated details for input, output, cache reads and writes, duration, time to first token (TTFT), throughput and estimated cost.
- **Live** follows the workspace or a pinned session. Context usage and breakdown, compactions, cache hits, throughput and recorded Codex quota snapshots refresh about every ten seconds. Quota data can be stale.
- **Sessions** lets you select up to 12 sessions. Grant consent and click Read to search text, export Markdown or copy a branch through a selected reply. Review exports before sharing because redaction can miss secrets.
- **Settings** offers automatic language selection, Chinese or English, compact mode and a relative cache hit drop threshold (30% by default). Set the USD/CNY rate and USD prices per million tokens for input, output, cache reads and writes. JSON export and import exclude session IDs, consent and message text.

Costs use offline reference prices. Only priced requests with sufficient usage data contribute to estimates. Consult your bill for actual charges. Missing TTFT or context categories appear as —. Damaged, oversized or undated records can leave gaps in date totals.

[Heatmap](images/overview.png) · [Requests](images/requests.png) · [Live](images/live.png) · [Settings](images/settings.png)

## Permissions and privacy

Review the code before approving a `trusted-worker`. It runs in a separate Node.js process with your operating system privileges. The plugin reads local logs and databases in read-only mode. It makes no network requests, accesses no credential stores and skips message bodies during background statistics. Authorized text searches process only selected sessions locally. Revoking consent or switching tabs clears the results. Keep exported files private.

| Permission | Purpose |
| --- | --- |
| `storage:own` | Store preferences and pricing |
| `workspace:read` | Identify the workspace and its agents |
| `agent:read` | React to agent status changes |
| `settings:own` | Read and update this plugin’s settings |

## Development and tests

From the repository root run `orca plugin test .`, `orca plugin check .` and `orca plugin validate .`. Use `orca plugin dev watch .` in a separate development environment to load the plugin and watch for changes. [Verification](VERIFICATION.md) · [MIT license](LICENSE) · [Credits](NOTICE)
