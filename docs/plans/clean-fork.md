# Plan: Re-base Tarn as a clean fork of Orca

As of 2026-12-10. Status: **Draft**, awaiting decisions D1–D5. Reverses the Phase 0 approach in [`phase-0.md`](phase-0.md) and the "plugin layer" answer under Open decisions in [`architecture.md`](../../architecture.md#open-decisions-and-risks).

## Why

Phase 0 shipped Tarn as a bundled Orca plugin (`tarn-ai.tarn`) on top of an otherwise untouched Orca tree, with every other change a listed hook point ([`upstream-sync.md`](../upstream-sync.md)). That kept upstream merges cheap but boxes Tarn in:

- Tarn's product surface (threads, notebooks, SQL, review, approvals) has to fit an alpha plugin API that we don't control. Gaps become hook points or upstream proposals that may never land.
- The plugin runs in a separate worker with its own storage and an approval prompt, a second-class citizen next to Orca's own features.
- Rebrand and phone-home removal are done by switches and overlays instead of changing the code, and half the rebrand is deferred (CLI name, `orca://`, executable names, ~1,800 UI strings, bundle-ID lookups) because each item costs another hook point.

**New stance:** Tarn is a hard fork. It starts from Orca's latest stable release, `v1.4.304` ([release, 2026-12-10](https://github.com/stablyai/orca/releases/tag/v1.4.304)), and from then on the code is Tarn's own: edit anything, no hook points, no plugin layer. Upstream is a source of fixes we choose to port, not a branch we merge.

## Decisions

Proposed defaults; **D1–D5 need sign-off before step 1.**

| #   | Topic                   | Proposed                                                                                                                                                                                                                                                                                           | Alternative                                                                                                                       |
| --- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Base                    | Orca `v1.4.304` tree, imported as one squashed commit on `vendor/orca` (same procedure as `v1.4.299`; per-commit history stays out, ~4.6 GB).                                                                                                                                                      | Whatever stable tag is newest on the day step 1 runs; record it here.                                                             |
| D2  | Upstream relationship   | **No merges after the fork point.** `vendor/orca` is frozen at the fork commit as the reference for "what was Orca's". Security fixes and wanted features are ported by hand or cherry-picked from upstream diffs, each PR naming the upstream commit.                                             | Keep merging stable tags occasionally. Rejected for the default: once we edit freely, every merge is a large conflict resolution. |
| D3  | How it lands on `main`  | Build the fork on a branch cut from the new `vendor/orca` commit, port Phase 0 work forward (step 3), then land it with a merge whose tree is the new branch's (`git merge -s ours main` on the fork branch, PR into `main`). History and the `v0.0.1` tag stay; no force-push to a public `main`. | Rewrite `main` to start at the fork commit. Cleaner log, but force-pushes a public branch and orphans `v0.0.1`.                   |
| D4  | Phase 0 plugin features | Drop the plugin (`tarn/plugin/`, bundling, worker seam, Data panel stub). Thread metadata (`dataBranchId`, `budget`) and the Data panel are rebuilt natively in Phase 1, where threads are in scope anyway. The plugin stays in git history for reference.                                         | Port thread metadata and the Data panel natively now, so the fork keeps a working e2e of Tarn-specific state. ~1–2 days more.     |
| D5  | Filed upstream issues   | Comment on [orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501) that Tarn no longer needs them and close them. Posts publicly: **ask before doing it.**                                                                         | Leave them open; they're useful to other forks.                                                                                   |

Settled by the stance, no sign-off needed:

| Topic       | Decision                                                                                                                                                                                                                                                                                                                       |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Code layout | Tarn product code lives in the app's source tree (`src/`, `packages/`, etc.), next to the code it changes. `tarn/` keeps only docs, architecture, ADRs, research, plans and repo tooling (licence scan, packaging).                                                                                                            |
| Phone-home  | Removed in code, not switched off: delete or stub the updater feed, Orca Cloud defaults, catalog/kill-list/install-stats fetches and feedback posting. `src/shared/tarn/tarn-build-switches.ts` goes away. Tarn's own updater feed comes later.                                                                                |
| Rebrand     | Done in place, completely: `package.json` product fields, electron-builder config (the overlay in `tarn/build/` is folded in), CLI command `tarn`, `tarn://` scheme, executable names, bundle-ID lookups, window title, in-app strings and docs links. Internal package names (`@orca/*`) may stay until a rename is worth it. |
| Conventions | Orca's `AGENTS.md` coding conventions become Tarn's for the whole tree (edited where they reference Orca's processes). `CLAUDE.md` drops the "don't edit Orca code" rule and the hook-point workflow.                                                                                                                          |
| CI          | Orca's workflow files are ours: delete the 52 disabled ones instead of leaving them API-disabled; keep the PR gate (`pr.yml` + callees) and Tarn's `tarn.yml`, `tarn-release.yml`. The hook-point check is removed; DCO, licence scan and secrets scan stay.                                                                   |
| Licensing   | Unchanged: Apache 2.0 `LICENSE`, Orca's MIT notice in `NOTICE` (update it to name the `v1.4.304` fork point). Hard fork doesn't change the MIT obligation: keep the notice in source and builds.                                                                                                                               |
| Versioning  | Tarn versions are independent of Orca's `1.4.x`. The fork ships as `v0.1.0`.                                                                                                                                                                                                                                                   |
| Mobile      | Still out. Decide whether to delete `mobile/` now that it no longer costs merge conflicts (default: delete, it's in history).                                                                                                                                                                                                  |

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

1. **Import `v1.4.304`.** Fetch the tag, add it as the next squashed commit on `vendor/orca` ([procedure](../upstream-sync.md#taking-a-new-release)), record the upstream commit. Cut `fork/v1.4.304` from it.
2. **Build and run untouched.** `pnpm install --frozen-lockfile`, `ORCA_BACKGROUND_LAUNCH=1 pnpm dev`, run Orca's unit tests once. Baseline before any change.
3. **Port the keepers.** Copy `tarn/` (minus dropped items), `CLAUDE.md`, `LICENSE`, `NOTICE`, `.github/{README,CONTRIBUTING,SECURITY}.md`, `tarn*.yml` workflows from `main`. One commit per group so review stays readable.
4. **Remove phone-home in code.** Updater, Orca Cloud endpoints and everything gated on them (accounts, bots, relay, sharing, push), plugin catalogs, kill list, install stats, feedback. Prefer deleting UI entry points over leaving "not configured" states. Re-check what `v1.4.304` added since `v1.4.299` (grep for `orca.dev`, `stablyai`, `posthog`, `sentry`, new fetch hosts).
5. **Rebrand in place.** Everything in the Rebrand row, including the items Phase 0 deferred. Extend `rebrand.test.ts` to fail on leftover user-facing "Orca" and `orca.dev` links (with an allow-list for attribution).
6. **Docs.** `architecture.md`: rewrite the ADE paragraph (line ~64), the stance line (~84), the Phase 0 gate wording and flip the Open-decisions item to "Decided: hard fork". New ADR 0002 "Hard fork instead of plugin layer" with the reasons above. Mark `phase-0.md` as superseded in its approach (outcome stands). Replace `upstream-sync.md` with `upstream-watch.md`. Update `CLAUDE.md`.
7. **CI cleanup.** Delete disabled Orca workflows; drop the hook-point job from `tarn.yml`; keep the PR gate green on macOS, Linux, Windows.
8. **(D4 alternative only)** Native thread metadata and Data panel.
9. **Land on `main`** per D3 via PR, then tag `v0.1.0` with unsigned builds from `tarn-release.yml`.
10. **Upstream issues** per D5, after asking.

## Exit requirements

- [ ] `main`'s tree is Orca `v1.4.304` plus Tarn's changes; `vendor/orca` names the fork commit; `upstream-watch.md` records it.
- [ ] No `tarn/plugin/`, no hook-point list or check, no `tarn-build-switches.ts`.
- [ ] Egress check (as in [ADR 0001](../adr/0001-ade-base.md)): packaged app startup, a dev session, and an agent session reach no Orca-run host.
- [ ] Rebrand test passes, covering CLI name, URL scheme, executable names, bundle IDs and UI strings; Tarn and Orca install side by side without clobbering each other's CLI or data folder.
- [ ] Orca's PR gate and `tarn.yml` green on all three OSes; licence scan passes.
- [ ] Fresh clone on a clean macOS runner: README steps → app runs.
- [ ] `architecture.md`, ADR 0002, `CLAUDE.md` updated; `v0.1.0` tagged.

## Risks

- **Upstream fixes stop flowing for free.** Orca ships about one stable release a day ([ADR 0001](../adr/0001-ade-base.md)). Mitigation: review each Orca release note weekly for security fixes; port only those and features we want.
- **Agent integrations age.** Orca's Claude Code/Codex/Gemini integrations track fast-moving CLIs. Porting these fixes is the likeliest recurring cost; Phase 1's ACP work should own that surface.
- **Size of the inherited codebase.** We now own all of Orca's code, including features Tarn doesn't need. Deleting unused features (mobile, cloud, bots) early keeps the maintenance surface honest.
- **Rebrand reach.** ~1,800 UI strings and ~60 docs links point at Orca; some may need Tarn docs that don't exist yet. Ship neutral copy rather than dead links.
