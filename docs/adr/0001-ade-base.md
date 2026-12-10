# ADR 0001: ADE base

As of 2026-12-08. Status: **Accepted**. Phase 0 requirement: R1 in [`docs/plans/phase-0.md`](../plans/phase-0.md).

> **Upstream stance superseded** by [ADR 0002](0002-hard-fork.md): Tarn is now a hard fork with no plugin layer. The choice of Orca, the spike findings and the egress checks below still stand; paths refer to the repository at [`v0.0.1`](https://github.com/tarn-ai/tarn/tree/v0.0.1).

## Decision

Fork [Orca](https://github.com/stablyai/orca) (MIT, © 2026 Lovecast Inc.) from stable release `v1.4.299` (`b6a24704a9b`). T3 Code was not spiked: Orca passed every fallback criterion.

Upstream stance: fork for brand and distribution, keep all Tarn code in one bundled Orca plugin, and propose each plugin API gap upstream so our hook points can be retired.

## Spike method

Built and ran Orca `v1.4.299` in dev mode on macOS arm64 (Node 24.23, pnpm 12.18 via `packageManager`, Bun 1.4.5) with a scratch profile. Wrote a throwaway plugin (`trusted-worker`, capabilities `storage:own` and `workspace:read`) with a worker, a components panel titled "Data", and a `workspace.removed` event handler, then drove it with Orca's own CLI (`orca plugin dev load/request/reload`, `orca plugin shot`). The spike plugin is not committed. Its findings shape `tarn/plugin` (steps 8–11).

Tooling worked out of the box: `pnpm install --frozen-lockfile` took 18 s, and `pnpm dev` came up without changes.

## Fallback criteria

| Criterion                                                                                 | Result                     | Evidence                                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A workspace carries Tarn metadata through the plugin plus at most a couple of hook points | **Pass, zero hook points** | `meta.set`/`meta.get` keyed by workspace ID in plugin storage (`<userData>/plugins-data/<plugin-key>/storage.json`). Values survived a full app restart. Startup orphan sweep removed a fake key (`sweep: 1 live workspaces, removed 1`). |
| A plugin can add a panel                                                                  | **Pass**                   | Right-sidebar "Data" panel rendered the focused thread's ID, data branch and budget after restart (`orca plugin shot`).                                                                                                                   |
| The plugin worker can make outbound HTTP calls                                            | **Pass**                   | Worker `fetch('http://127.0.0.1:8765/ping')` returned 200 from a local stub. The worker is a plain Node `fork` with a scrubbed environment and no network sandbox (`src/main/plugins/workers/parent-process/plugin-host-process.ts`).     |

## Spike answers

1. **Bundling a plugin.** Orca installs bundled plugins at startup from `resources/plugins/launch/bundled-plugins.json`, pinned by content hash (`src/main/plugins/bootstrap/plugin-bundled-bootstrap.ts`). The index only accepts the official publisher `stablyai` (`OFFICIAL_PLUGIN_PUBLISHER` in `src/shared/plugins/catalog/plugin-marketplace.ts`). **Planned hook point A:** let bundled plugins use a fork-defined publisher (`tarn-ai`). Upstream proposal: a configurable bundled-publisher allowlist.
2. **Worker network.** Unrestricted outbound HTTP (see above).
3. **Plugin storage.** One JSON file per plugin under the profile's `plugins-data/`. It survives restarts; the profile folder persists across upgrades. Workspace IDs from `workspace.readContext` (worker) match `workspace.list` IDs.
4. **Turning off phone-home.**

   | Item                                              | Default in a non-official build                                                                                    | Action                                                           |
   | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
   | PostHog telemetry                                 | Off: the write key is injected only by Orca's release CI; otherwise compiled to `null` (`electron.vite.config.ts`) | None. Also honours `DO_NOT_TRACK` and `ORCA_TELEMETRY_DISABLED`. |
   | Crash reporting                                   | Local only: Crashpad runs with `uploadToServer: false`                                                             | None                                                             |
   | Diagnostics upload                                | Off unless `ORCA_DIAGNOSTICS_TOKEN_URL` is set at build or run time                                                | None                                                             |
   | Auto-updater                                      | Off in dev; **on in packaged builds**, feed from Orca's GitHub releases                                            | **Planned hook point B:** disable, later point at Tarn releases  |
   | Bots, cloud VMs, accounts, relay, plugin catalogs | Not contacted at startup in the egress capture                                                                     | Hide their entry points; exact switches found in step 5          |

   Egress capture (90 s after launch, `lsof`): no connection to `orca.dev` (Cloudflare) or any Orca-run host. Two outbound connections, both from dev-mode or agent tooling: the npm registry (agent-CLI version checks in `src/main/agent-cli-update/`, plus the dev-only React Grab version check) and one Vercel-hosted address not attributed. The packaged-build egress check (verification step 4) must confirm these.

   **Packaged-build check (2026-12-08, unsigned `Tarn.app` from `tarn/scripts/package.mjs`, hook points 2–9 applied, 3 launches of 50–60 s, `lsof` per process):** no connection to any Orca-run host. Every outbound connection came from the network service, all from Orca's agent-CLI update checker (`src/main/agent-cli-update/`): the npm registry (Cloudflare `2606:4700::6810:*`), `api.github.com` releases for installed agent CLIs (`140.82.11x.x`, reverse DNS `*.github.com`), and once `raw.githubusercontent.com` (GitHub's CDN `2606:50c0:8001::154`) for the model-requirements JSON kept in Orca's repo. These are third-party version checks, so they stay; the JSON is the one piece of Orca-controlled remote content Tarn still reads. The Vercel address from the dev capture didn't appear, so it was dev tooling. **Session check (2026-12-08, dev build, during `tarn/e2e/run-thread-metadata.mjs`: approve plugin, create thread, Data panel save, seam, restart, delete):** no Orca-run host. Orca's hosts resolve to Cloudflare (`orca.dev`, `app.orca.dev`, `oidc.orca.dev`, `onorca.dev`) and `35.190.38.250` (`login`, `relay`, `share`, `push.onorca.dev`, `connector.orca.dev`); none appeared. Outbound connections went to Vercel `216.150.1.1` and `216.150.16.1` (`react-grab.com`, Orca's dev-only React Grab check, so not in packaged builds) and Google `2607:f8b0:4004:c2f::5f` (`*.1e100.net`, a Google service; not seen in the packaged run). **Agent session check (2026-12-09, dev build, throwaway profile):** Tarn plugin approved, thread created, OpenCode launched in it through `orca agent launch` with the maintainer's own provider sign-in, and the agent edited the thread's worktree. Every process descended from the app and its terminal daemon was sampled with `lsof` once a second for about 4 minutes. No connection to any Orca-run host (`orca.dev` and `onorca.dev` Cloudflare addresses, `35.190.38.250`). Seen: OpenCode to `opencode.ai` (`104.18.10.66`, its sign-in and model gateway), the npm registry (`2606:4700::6810:*`) and its own local server; the app to the npm registry and `raw.githubusercontent.com` (Orca's agent-CLI update checker, as in the packaged run), Vercel `216.150.16.129` (dev-only React Grab) and a Google `1e100.net` service. Sampling once a second can miss very short connections.

5. **CI workflows.** 58 workflows; 17 use repository secrets (release, signing, mirrors, docs deploy, bots). The other 41, including `pr.yml`, `unit-tests.yml` and `e2e.yml`, need no secrets.
6. **Upstream churn.** Very high: about 18.8k commits and 94 stable tags in the 90 days before `v1.4.299`. Hot files: `package.json` (241 commits), `config/electron-builder.config.cjs` (133), `electron.vite.config.ts` (55). The hook-point files are cool: `plugin-marketplace.ts` (6), `plugin-bundled-bootstrap.ts` (2), `updater-setup.ts` (12).

## Consequences for the Phase 0 plan

- **Plugin needs no build step.** Orca transpiles TSX panels and `.mjs`/`.ts` workers at load. `tarn/plugin` stays out of the pnpm workspace and is copied into `resources/plugins/launch/` at package time.
- **Panels must get the workspace ID from the worker.** In a panel, `workspace.readContext` omits `workspaceId`; the worker's call includes it. The panel asks the worker (`context.get`) on load and on `workspace.changed`. Upstream proposal: include `workspaceId` for panels with `workspace:read`.
- **Rebrand through overlays, not edits.** `package.json` and the electron-builder config are the hottest files upstream. Apply the app name, app ID and icons through a Tarn electron-builder config that imports Orca's and overrides fields, plus a Tarn packaging script, instead of editing upstream files.
- **Merge cadence is a policy choice.** Orca tags a stable release about daily; `tarn/docs/upstream-sync.md` sets which tags we take.
- **Phase 2 guardrail risk stands.** `agent.tool.before` blocks only for Claude Code, so Phase 2 guardrails cannot rely on it for other agents.

## Planned hook points

Both are now live: A as hook point A, and B as hook point 2 (which covers six updater gates, not only `updater-setup.ts`). The numbered list is in [`upstream-sync.md`](../upstream-sync.md#hook-points); upstream proposal drafts are in [`upstream-proposals.md`](../upstream-proposals.md).

## The worker seam in Phase 2

Phase 0 proved the plugin worker can make outbound HTTP calls: `server.ping` in `tarn/plugin/worker/thread-meta.mjs` calls `<server>/health`, where the server URL is a plugin setting. In Phase 2, the same worker becomes the desktop client of Tarn's control-plane server (the TypeScript API server):

- it registers threads and their data branch and budget there;
- it forwards agent actions to the guardrail pipeline;
- it fetches review items (data diff, schema diff, lineage, cost) for the Data panel.

The panel never calls the server itself. Phase 2 adds to this seam:

- authentication (short-lived tokens in OS-keychain-backed storage, not plugin storage);
- typed request schemas shared with the server;
- retries, and an offline state in the panel.

The seam check runs unchanged in the e2e (`tarn/e2e/run-thread-metadata.mjs`).
