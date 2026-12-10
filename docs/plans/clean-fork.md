# Plan: Re-base Tarn as a clean fork of Orca

As of 2026-12-10. Status: **In progress.** D1–D5 approved 2026-12-10, with one change: no `tarn/` subfolder at all; the whole repository is Tarn (see Code layout). Decision record: [ADR 0002](../adr/0002-hard-fork.md). Reverses the Phase 0 approach in [`phase-0.md`](phase-0.md).

## Why

Phase 0 shipped Tarn as a bundled Orca plugin (`tarn-ai.tarn`) on top of an otherwise untouched Orca tree, with every other change a listed hook point ([`upstream-sync.md` at `v0.0.1`](https://github.com/tarn-ai/tarn/blob/v0.0.1/tarn/docs/upstream-sync.md)). That kept upstream merges cheap but boxes Tarn in:

- Tarn's product surface (threads, notebooks, SQL, review, approvals) has to fit an alpha plugin API that we don't control. Gaps become hook points or upstream proposals that may never land.
- The plugin runs in a separate worker with its own storage and an approval prompt, a second-class citizen next to Orca's own features.
- Rebrand and phone-home removal are done by switches and overlays instead of changing the code, and half the rebrand is deferred (CLI name, `orca://`, executable names, ~1,800 UI strings, bundle-ID lookups) because each item costs another hook point.

**New stance:** Tarn is a hard fork. It starts from Orca's latest stable release, `v1.4.304` ([release, 2026-12-10](https://github.com/stablyai/orca/releases/tag/v1.4.304)), and from then on the code is Tarn's own: edit anything, no hook points, no plugin layer. Upstream is a source of fixes we choose to port, not a branch we merge.

## Decisions

Approved 2026-12-10.

| #   | Topic                   | Proposed                                                                                                                                                                                                                                                                                           | Alternative                                                                                                                       |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Base                    | Orca `v1.4.304` tree, imported as one squashed commit on `vendor/orca` (same procedure as `v1.4.299`; per-commit history stays out, ~4.6 GB).                                                                                                                                                      | Whatever stable tag is newest on the day step 1 runs; record it here.                                                             |
| D2  | Upstream relationship   | **No merges after the fork point.** `vendor/orca` is frozen at the fork commit as the reference for "what was Orca's". Security fixes and wanted features are ported by hand or cherry-picked from upstream diffs, each PR naming the upstream commit.                                             | Keep merging stable tags occasionally. Rejected for the default: once we edit freely, every merge is a large conflict resolution. |
| D3  | How it lands on `main`  | Build the fork on a branch cut from the new `vendor/orca` commit, port Phase 0 work forward (step 3), then land it with a merge whose tree is the new branch's (`git merge -s ours main` on the fork branch, PR into `main`). History and the `v0.0.1` tag stay; no force-push to a public `main`. | Rewrite `main` to start at the fork commit. Cleaner log, but force-pushes a public branch and orphans `v0.0.1`.                   |
| D4  | Phase 0 plugin features | Drop the plugin (`tarn/plugin/`, bundling, worker seam, Data panel stub). Thread metadata (`dataBranchId`, `budget`) and the Data panel are rebuilt natively in Phase 1, where threads are in scope anyway. The plugin stays in git history for reference.                                         | Port thread metadata and the Data panel natively now, so the fork keeps a working e2e of Tarn-specific state. ~1–2 days more.     |
| D5  | Filed upstream issues   | Comment on [orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501) that Tarn no longer needs them and close them. Posts publicly: **ask before doing it.**                                                                         | Leave them open; they're useful to other forks.                                                                                   |

Settled by the stance, no sign-off needed:

| Topic       | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Code layout | No `tarn/` folder: the repository root is Tarn. Product code lives in the app's source tree next to the code it changes. Tarn's docs moved from `tarn/docs/` to `docs/` (architecture, ADRs, plans, reports, research, upstream watch), allow-listed in `.gitignore`, which otherwise ignores `docs/**`. Repo tooling moved to `config/` (`config/scripts/release/`, `config/license-review.json`). The README is the root `README.md`. |
| Phone-home  | Removed in code, not switched off: delete or stub the updater feed, Orca Cloud defaults, catalog/kill-list/install-stats fetches and feedback posting. `src/shared/tarn/tarn-build-switches.ts` goes away. Tarn's own updater feed comes later.                                                                                                                                                                                         |
| Rebrand     | Done in place, completely: `package.json` product fields, electron-builder config (the overlay in `tarn/build/` is folded in), CLI command `tarn`, `tarn://` scheme, executable names, bundle-ID lookups, window title, in-app strings and docs links. Internal package names (`@orca/*`) may stay until a rename is worth it.                                                                                                          |
| Conventions | Orca's `AGENTS.md` coding conventions become Tarn's for the whole tree (edited where they reference Orca's processes). `CLAUDE.md` drops the "don't edit Orca code" rule and the hook-point workflow.                                                                                                                                                                                                                                   |
| CI          | Orca's workflow files are ours: delete the 52 disabled ones instead of leaving them API-disabled; keep the PR gate (`pr.yml` + callees) and Tarn's `tarn.yml`, `tarn-release.yml`. The hook-point check is removed; DCO, licence scan and secrets scan stay.                                                                                                                                                                            |
| Licensing   | Unchanged: Apache 2.0 `LICENSE`, Orca's MIT notice in `NOTICE` (update it to name the `v1.4.304` fork point). Hard fork doesn't change the MIT obligation: keep the notice in source and builds.                                                                                                                                                                                                                                        |
| Versioning  | Tarn versions are independent of Orca's `1.4.x`. The fork ships as `v0.1.0`.                                                                                                                                                                                                                                                                                                                                                            |
| Mobile      | Still out, but kept for now: the desktop build bundles the mobile web client, so deleting `mobile/` needs that dependency removed first.                                                                                                                                                                                                                                                                                                |

## Carry-over from Phase 0

| Phase 0 item                                                                                                     | Fate                                                                                                                           |
| ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `tarn/architecture.md`, ADR 0001, reports, research notes, demo                                                  | Keep. Update for the new stance (step 6).                                                                                      |
| `LICENSE`, `NOTICE`, `.github/CONTRIBUTING.md`, `SECURITY.md`, `.github/README.md`                               | Keep; reword the CONTRIBUTING hook-point rule out. README: "fork of Orca", not "unofficial plugin distribution".               |
| Hook points 2–4, 6, 7 (updater, Orca Cloud, catalogs, kill list, feedback)                                       | Re-do as direct code removal on `v1.4.304`.                                                                                    |
| Hook points 8, 9 + `tarn-identity.ts` + builder overlay (rebrand)                                                | Re-do in place, plus the deferred items (CLI, URL scheme, exe names, bundle IDs, strings).                                     |
| Hook points 1, 5, 14 (CI path lists, unit include, root-entry guard)                                             | Re-apply only if still needed; they're plain edits now.                                                                        |
| Hook points 10–12 (licence, contributing, security)                                                              | Keep the files.                                                                                                                |
| Hook points 13, A, `tarn/plugin/`, `bundle-plugin.mjs`, `tarn/tests/plugin/`, `tarn/e2e/run-thread-metadata.mjs` | Drop (D4).                                                                                                                     |
| `check-hook-points.mjs`, `upstream-proposals.md`                                                                 | Drop.                                                                                                                          |
| `upstream-sync.md`                                                                                               | Replace with `upstream-watch.md`: fork point, how to review new Orca releases for security fixes, and a log of ported commits. |
| `tarn/tests/rebrand.test.ts`, `build-switches.test.ts`                                                           | Rebrand test kept and extended to the deferred items; build-switches test dropped with the switches.                           |
| `license-scan.mjs`, `license-review.json`, `package.mjs`, `make-icon.py`                                         | Keep; point `package.mjs` at the in-place builder config.                                                                      |
| [Claude sign-in handoff](../handoff.md)                                                                          | Still applies. Implement as plain code changes (no switch, no hook point) during this work or first thing in Phase 1.          |

## Steps

1. **Import `v1.4.304`.** Done: `vendor/orca` commit `a382a58f` (upstream [`4bc25c26e69`](https://github.com/stablyai/orca/commit/4bc25c26e6925c18d440acee96522eb1917e4468)); branch `fork/v1.4.304` cut from it.
2. **Build and run untouched.** Partly: `pnpm install --frozen-lockfile` and the unit tests of every changed area pass. A dev launch of the fork is still to do.
3. **Port the keepers into the flat layout.** Done: docs to `docs/`, README to the root, licence scan and packaging to `config/scripts/release/`, `LICENSE`, `NOTICE`, `CONTRIBUTING.md`, `SECURITY.md`, `CLAUDE.md`, Tarn workflows. Dropped: `tarn/plugin/`, bundling, e2e runner, hook-point check, upstream proposals, build switches.
4. **Turn off Orca's hosted services in code.** Done for everything Phase 0 covered: no default cloud endpoint (accounts, bots, relay, sharing, push), no update feed (`src/main/updater/update-feed.ts`), no safety list or install counts from orca.dev, Orca's catalogs refused, no feedback to orca.dev. Orca's tests updated to match. **Next:** remove the UI entry points for these features instead of leaving "not configured" states, and drop the remaining fetch of `agent-cli-model-requirements.json` from Orca's GitHub if the egress check flags it.
5. **Rebrand in place.** Done: app ID, product name, data folder, installer and package names, icons, window title, running app name, LICENSE/NOTICE shipped, publish target, all in `config/electron-builder.config.cjs` and the app code; `config/scripts/release/rebrand.test.ts`. **Next:** CLI command `tarn`, `tarn://` scheme, Windows executable and Linux binary names, AppImage name, `com.stablyai.orca` bundle-ID lookups, in-app strings and orca.dev links.
6. **Docs.** Done: `architecture.md`, [ADR 0002](../adr/0002-hard-fork.md), [`upstream-watch.md`](../upstream-watch.md) replacing `upstream-sync.md`, banners on `phase-0.md` and ADR 0001, `handoff.md`, `CLAUDE.md`, `README.md`, `CONTRIBUTING.md`.
7. **CI cleanup.** Done: 52 disabled Orca workflows deleted; `tarn.yml` without the hook-point job, secrets scan skips the vendor import; `tarn-e2e.yml` now a fresh-clone build and rebrand check; `tarn-release.yml` uses the new packaging path.
8. **Land on `main`** per D3 via PR, then tag `v0.1.0` with unsigned builds from `tarn-release.yml` once the exit requirements below are met.
9. **Upstream issues** per D5: comment and close [orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501).

## Exit requirements

- [ ] `main`'s tree is Orca `v1.4.304` plus Tarn's changes; `vendor/orca` names the fork commit; `upstream-watch.md` records it.
- [x] No `tarn/` folder, plugin, hook-point list or check, or `tarn-build-switches.ts`.
- [ ] Egress check (as in [ADR 0001](../adr/0001-ade-base.md)): packaged app startup, a dev session, and an agent session reach no Orca-run host.
- [ ] Rebrand test passes, covering CLI name, URL scheme, executable names, bundle IDs and UI strings; Tarn and Orca install side by side without clobbering each other's CLI or data folder.
- [ ] Orca's PR gate and `tarn.yml` green on all three OSes; licence scan passes.
- [ ] Fresh clone on a clean macOS runner: README steps → app runs.
- [x] `architecture.md`, ADR 0002, `CLAUDE.md` updated.
- [ ] `v0.1.0` tagged.

## Risks

- **Upstream fixes stop flowing for free.** Orca ships about one stable release a day ([ADR 0001](../adr/0001-ade-base.md)). Mitigation: review each Orca release note weekly for security fixes; port only those and features we want.
- **Agent integrations age.** Orca's Claude Code/Codex/Gemini integrations track fast-moving CLIs. Porting these fixes is the likeliest recurring cost; Phase 1's ACP work should own that surface.
- **Size of the inherited codebase.** We now own all of Orca's code, including features Tarn doesn't need. Deleting unused features (mobile, cloud, bots) early keeps the maintenance surface honest.
- **Rebrand reach.** ~1,800 UI strings and ~60 docs links point at Orca; some may need Tarn docs that don't exist yet. Ship neutral copy rather than dead links.
