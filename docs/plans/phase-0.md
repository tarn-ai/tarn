# Phase 0 plan: Foundations

As of 2026-12-10. Status: **Done** (R1–R5 and R7 met; R6 dropped). Parent: [`architecture.md`, Phase 0](../architecture.md#phase-0-foundations).

> **Superseded approach.** After this gate Tarn became a hard fork with no plugin layer and no `tarn/` folder ([ADR 0002](../adr/0002-hard-fork.md), [`clean-fork.md`](clean-fork.md)). This plan is kept as the record of Phase 0; its paths (`tarn/…`, hook points, `upstream-sync.md`) describe the repository at [`v0.0.1`](https://github.com/tarn-ai/tarn/tree/v0.0.1).

## Purpose

Prove we can build Tarn on a forked ADE without fighting it. Forking alone adds nothing; the deliverable is a Tarn plugin that adds data-specific state and a view to the fork and keeps Orca's code untouched outside listed hook points.

**Gate:** the Tarn plugin (thread metadata + stub Data panel) works in the rebranded fork, with every change to Orca's code a listed hook point.

## Decisions

| Topic                 | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base                  | [Orca](https://github.com/stablyai/orca) (MIT, © Lovecast Inc.). T3 Code only if Orca fails a fallback criterion.                                                                                                                                                                                                                                                                                                                                                             |
| Fallback criteria     | Fall back if any holds: a workspace can't carry Tarn metadata via the plugin plus at most a couple of hook points; a plugin can't add a panel; the plugin worker can't make outbound HTTP calls.                                                                                                                                                                                                                                                                              |
| Approach              | Fork for brand and distribution. All Tarn code is one bundled Orca plugin. Plugin API gaps become hook points in our fork **and** are proposed upstream as plugin API changes (issue first, small PR, per Orca's `.github/CONTRIBUTING.md`).                                                                                                                                                                                                                                  |
| Upstream tracking     | Fork from the latest stable release tag; merge release tags, never `main`. Each tag we take lands as one squashed commit on `vendor/orca`, which `main` merges ([procedure](../upstream-sync.md)).                                                                                                                                                                                                                                                                            |
| Repo                  | This repo (`tarn-ai` org) imports Orca's release trees, not its per-commit history (about 4.6 GB, over GitHub's 2 GB push limit). Not a GitHub fork, so it stays private until the gate.                                                                                                                                                                                                                                                                                      |
| Layout                | Everything Tarn-owned under top-level `tarn/`: `tarn/plugin/` (build-less; copied into the app's bundled plugins at package time, not in the pnpm workspace), `tarn/docs/` (plans, reports, research notes, ADRs), `tarn/architecture.md`. `CLAUDE.md` at root. Orca's `AGENTS.md`, `.claude/` and `docs/` untouched.                                                                                                                                                         |
| Terminology           | Tarn UI and docs say **thread**; underneath it is an Orca workspace. "Workspace" is reserved for Databricks workspaces. Orca's own UI strings are not renamed in Phase 0.                                                                                                                                                                                                                                                                                                     |
| Metadata store        | Plugin key-value storage (`storage:own`), keyed by workspace ID. Orphans removed at startup by diffing against `workspace.list` (folder workspaces have no delete event).                                                                                                                                                                                                                                                                                                     |
| Server                | No Tarn code in Orca's server. The plugin worker is the seam; in Phase 2 it calls our own control-plane API.                                                                                                                                                                                                                                                                                                                                                                  |
| Rebrand               | Applied through overlays (a Tarn electron-builder config that imports Orca's and overrides fields, plus a packaging script), not edits to `package.json` or Orca's builder config. User-facing only: app name, icons, app ID, CLI command, data folder (Tarn and Orca installable side by side), window titles, installer names, links to orca.dev. Internal names (`@orca/*`, `orca-plugin.json`, `orca-plugin-frame://`) stay. App ID placeholder `io.github.tarn-ai.tarn`. |
| Disabled, not deleted | PostHog telemetry, `electron-updater`, crash reporting, Orca Bots, cloud/VM features, accounts, relay, official and community plugin catalogs. Via flags or hook points. Only the bundled Tarn plugin and locally added plugins load.                                                                                                                                                                                                                                         |
| Mobile                | Out. `mobile/` untouched, not built, not published.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| CI                    | Keep Orca's PR checks (lint, typecheck, unit, e2e) on macOS, Linux, Windows. Disable release, deploy, mirror, Homebrew, docs-site and mobile workflows with `gh workflow disable` (repo state, no file edits). Add one Tarn release workflow for unsigned dev builds.                                                                                                                                                                                                         |
| Agent instructions    | Upstream code follows Orca's `AGENTS.md`. `tarn/` follows `CLAUDE.md`, including its test policy.                                                                                                                                                                                                                                                                                                                                                                             |
| Agents                | Orca's agent integrations used as shipped. No AI or agent work in Phase 0.                                                                                                                                                                                                                                                                                                                                                                                                    |

Out of scope (Phase 1+): our agent harness, real notebook/SQL/results views, Jupyter, control-plane server, Python worker, Postgres, adapters, guardrails, MCP tools.

## Exit requirements

Each item links its evidence when checked.

- [x] **R1. Base confirmed.** Orca `v1.4.299`; evidence: [ADR 0001](../adr/0001-ade-base.md).
- [x] **R2. Plugin isolation.** Evidence: every change is listed in [`upstream-sync.md`](../upstream-sync.md) and checked in CI (`tarn/scripts/check-hook-points.mjs`); the generic ones link their filed upstream issues ([orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501)), the rest are marked Tarn-specific. All Tarn code is under `tarn/`. Every change outside `tarn/` is a hook point listed in `tarn/docs/upstream-sync.md` with its upstream issue/PR link, or a Tarn-owned file under `src/shared/tarn/` that upstream never touches.
- [x] **R3. Thread metadata.** Evidence: `tarn/e2e/run-thread-metadata.mjs` (save, restart, delete), `tarn/tests/plugin/`. Each thread has `dataBranchId` (placeholder string) and `budget` (amount + unit) in plugin storage, keyed by workspace ID. Survives app restart. Orphans are removed at startup.
- [x] **R4. Stub Data panel.** Evidence: same e2e; `plugin check` renders it. Bundled plugin adds a right-sidebar "Data" panel showing and editing the focused thread's R3 fields. No data connections.
- [x] **R5. Worker seam.** Evidence: same e2e (stub server); [ADR 0001, worker seam](../adr/0001-ade-base.md#the-worker-seam-in-phase-2). The plugin worker makes an outbound HTTP call to a local test endpoint. One-paragraph note in ADR 0001 on how Phase 2 uses this seam.
- **R6. Upstream merge.** Dropped 2026-12-10: taking Orca releases is routine fork maintenance ([`upstream-sync.md`](../upstream-sync.md)), not a phase gate. R2's hook-point list and CI check keep syncs contained.
- [x] **R7. Housekeeping.** Evidence: [`v0.0.1`](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1), a pre-release with unsigned builds for macOS (arm64, x64), Linux (AppImage, deb, rpm) and Windows from `.github/workflows/tarn-release.yml`; repo public since 2026-12-10; name check and app ID below; licence decisions in `tarn/license-review.json` (Claude Agent SDK accepted under Anthropic's published terms; sign-in follow-up in the [handoff](../handoff.md)).
  - Rebrand per Decisions; rebrand check in CI passes; README says unofficial fork of Orca.
  - Name check for "Tarn" (npm, GitHub, app stores, trademark search) recorded; final app ID set before `v0.0.1`.
  - Apache 2.0 `LICENSE`; `NOTICE` keeps Orca's MIT notice (© 2026 Lovecast Inc.); license scan in CI passes, including subfolder licenses.
  - `CONTRIBUTING.md` (DCO) with the no-relicense pledge.
  - Everything in "Disabled, not deleted" is off.
  - Tag `v0.0.1` with unsigned dev builds for macOS, Linux, Windows; repo made public.

## Name check (R7)

Done 2026-12-09. "Tarn" is usable but crowded; no blocker was found.

- **Trademarks:** no live US registration for TARN covering software turned up in third-party databases. The closest are [TARN for clothing](https://trademarks.justia.com/859/44/tarn-85944484.html) (cancelled 2021), a [TARN application for topical analgesics](https://trademarks.justia.com/501/11/tarn-50111973.html), and [TARNOVER](https://www.trademarkia.com/tarnover-87532894) (software services, live). _Unverified on USPTO's own search, and EUIPO and other offices weren't checked._
- **npm:** `tarn` is taken by [tarn.js](https://github.com/Vincit/tarn.js), Knex's widely used connection pool, so Tarn's packages use the `@tarn-ai/` scope (free).
- **GitHub:** the `tarn-ai` org is ours. [Quavon-dev/tarn-browser](https://github.com/Quavon-dev/tarn-browser) is an active open-source desktop browser (GPL-3.0, since November 2026); different category, but the closest product clash.
- **App stores:** the App Store already lists apps named "Tarn" (an e-book reader, a focus app on iOS and Mac, an app blocker), none for data work. Store listings need a distinguishing subtitle, e.g. "Tarn: agentic data control plane".
- **App ID:** `io.github.tarn-ai.tarn`, final for `v0.0.1`. Changing it later moves the data folder and breaks updates, so switch to a domain we own before 1.0 if we get one.

## Implementation steps

1. **Spike Orca.** Build and run it. Build a throwaway plugin covering R3–R5, and answer:
   - Can a plugin be bundled/preinstalled? If not, where is the one hook point?
   - Does the worker get outbound network access?
   - Where is plugin storage on disk, and does it survive restart and upgrades?
   - What does each item in "Disabled, not deleted" need to be switched off (flag, env, hook point)?
   - Which CI workflows need Orca secrets?
   - Upstream churn in the files we'd hook (`git log` on those paths).
     If a fallback criterion fails, repeat on T3 Code.
2. **ADR 0001** (R1). Update `architecture.md`.
3. **Import upstream.** Done: `orca` remote, `vendor/orca` branch with the squashed `v1.4.299` tree, merged into the Tarn branch; `architecture.md` and `docs/` moved to `tarn/`; [`upstream-sync.md`](../upstream-sync.md) started.
4. **CI.** Done: 52 of 58 Orca workflows disabled through the API; only `pr.yml` and its 5 callees run (listed in [`upstream-sync.md`](../upstream-sync.md)). The full PR gate gets confirmed on the first code PR, since docs-only PRs skip most jobs.
5. **Disable phone-home.** Done. Telemetry, crash uploads and diagnostics were already off in non-official builds (ADR 0001). Hook points 2–4, 6 and 7 turn off the updater, Orca Cloud defaults (accounts and everything behind them: bots, relay, sharing, push), Orca's plugin catalogs with their safety list and install counts, and in-app feedback to orca.dev. Hosted-feature UI stays visible but reports that Orca Cloud isn't configured; hiding it waits for an upstream build switch.
6. **Rebrand.** Done. App name, app ID (`io.github.tarn-ai.tarn`, final for `v0.0.1`), icons (placeholder), window title, installer and package names, separate data folder and README go through the builder overlay, `tarn-identity.ts` and hook points 8–9. The rebrand check is `tarn/tests/rebrand.test.ts`, which Orca's unit shards run in CI. Not rebranded yet, each needing more hook points than it's worth before the merge drill shows how upstream churns:
   - CLI command: still installs as `orca` (Linux `orca-ide`), so installing Tarn's CLI replaces Orca's.
   - `orca://` URL scheme, and the Windows `Orca.exe` and Linux `orca-ide` executable names (Orca's installer scripts and launchers name them).
   - In-app copy that says "Orca" (about 1,800 mentions in the English strings) and about 60 links to orca.dev docs, which still describe the features accurately.
   - The Windows uninstaller deletes `%LOCALAPPDATA%\Orca\daemon-host`, which belongs to Orca when both are installed.
   - Bundle-ID lookups for macOS managed preferences, permission prompts and notification settings still use `com.stablyai.orca`.
7. **Licensing and governance.** Done. `LICENSE` is Apache 2.0 (hook point 10); `NOTICE` keeps Orca's MIT text, and both ship in packaged builds. `.github/CONTRIBUTING.md` (DCO, no-relicense pledge) and `.github/SECURITY.md` are Tarn's (hook points 11–12). `.github/workflows/tarn.yml` checks DCO sign-off and runs `tarn/scripts/license-scan.mjs`. The scan covers about 1,000 packages: no GPL, AGPL or other strong copyleft. Reviewed exceptions are in `tarn/license-review.json`: two LGPL runtime modules (accepted), MPL build tools and Orca's test tooling (accepted). `@anthropic-ai/claude-agent-sdk`, a proprietary runtime dependency of Orca's Claude integration, is accepted under Anthropic's published terms and named in `NOTICE`.
8. **Tarn plugin.** Done. `tarn/plugin/` (`tarn-ai.tarn`, `trusted-worker`, `storage:own` + `workspace:read`). `node tarn/scripts/bundle-plugin.mjs` copies it into Orca's bundled-plugin folder (hook point 13), and hook point A lets the `tarn-ai` publisher ship bundled. Orca still asks the user to approve its access once, like any trusted-worker plugin; we kept that gate rather than hook around a security check.
9. **Thread metadata** (R3). Done. Keyed by the workspace ID that `workspace.list`, `readContext` and `workspace.removed` share (`identity:<key>` for worktrees). Validated on write; deleted on `workspace.removed`; orphans swept on activation.
10. **Data panel** (R4). Done. Asks the worker for the focused thread (`thread.current`), then reads and writes metadata. Labelled as a Phase 0 preview.
11. **Worker seam** (R5). Done. The worker calls `<server>/health`; the server URL is a plugin setting (http/https only, no credentials), checked from the panel.
12. **Propose hook points upstream.** Done: P1–P5 in `tarn/docs/upstream-proposals.md`, filed as [orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501) on 2026-12-10.
13. **Update `CLAUDE.md`.** Done: Tarn commands, layout, DCO.
14. **Merge drill.** Dropped with R6.
15. **Release.** Done 2026-12-10: repo public, [`v0.0.1`](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1) tagged, installers built by `tarn-release.yml` on four native runners. Commit emails were rewritten to the maintainer's GitHub no-reply address before going public (`vendor/orca` is now `c1dfbfa9`).

## Testing

- Orca's PR checks stay green on all three OSes.
- `tarn/plugin` unit tests (Vitest, `tarn/tests/plugin/`, run in Orca's unit shards): validation, orphan sweep, seam; plus a check that the bundled copy matches `tarn/plugin`.
- E2E: `ORCA_BACKGROUND_LAUNCH=1 node tarn/e2e/run-thread-metadata.mjs`. It drives the real dev app through Orca's CLI and DevTools port in a throwaway profile: approve plugin → create thread → set `dataBranchId` and `budget` in the Data panel → seam reaches a local stub server → restart → values shown → delete thread → metadata gone. A standalone script rather than a Playwright spec, since registering a Tarn spec with Orca's test runners would need another hook point. CI runs it on a clean macOS runner (`.github/workflows/tarn-e2e.yml`) for PRs touching the plugin, e2e or tests.
- The deleted-while-not-running path (orphan sweep on start) is covered by unit tests only.
- CI checks (`.github/workflows/tarn.yml` plus Orca's unit shards): rebrand check, licence scan (root and `mobile/`), secrets scan (gitleaks over each PR's commits), DCO, hook points.

## Verification (gate sign-off)

1. R1–R7 checked with evidence links.
2. CI green on `main`; the e2e passes in CI on a clean macOS runner (`.github/workflows/tarn-e2e.yml`).
3. Every change outside `tarn/` is a listed hook point or Tarn-owned file: `node tarn/scripts/check-hook-points.mjs`, also a CI job in `.github/workflows/tarn.yml`. Passing as of 2026-12-08 (32 files).
4. Egress check: run a full session (thread, agent, Data panel) while capturing traffic; no request reaches any orca.dev or other Orca-run host. _2026-12-08: passed for the packaged app at startup and for a dev session without an agent ([ADR 0001](../adr/0001-ade-base.md)). An agent session (OpenCode on the maintainer's own provider) passed on 2026-12-09, same ADR section._
5. Fresh clone on a clean machine: README steps → app runs → Data panel works. _2026-12-08: a fresh `--depth 1` clone on the development Mac passed `pnpm install --frozen-lockfile`, Tarn's unit tests and the full e2e. 2026-12-09: also passes on a clean GitHub macOS runner, which starts with no toolchain (`tarn-e2e.yml`)._
6. Set status **Done** here; tick the Phase 0 gate in `architecture.md`. _Done 2026-12-10._

## Risks

- **Plugin API is alpha.** Host API v1 promises additive changes only; feature-detect with `orca.host.has`.
- **High upstream churn** (about 18.8k commits and 94 stable tags in 90 days, per ADR 0001). Release-tag merges and plugin isolation contain it.
- **Agent tool hooks block only for Claude Code** (`agent.tool.before`). Not a Phase 0 problem; Phase 2 guardrails must not rely on it for other agents.
- **Orca's hosted features keep growing.** Every upstream merge must re-run the egress check.
