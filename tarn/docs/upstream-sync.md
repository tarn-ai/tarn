# Upstream sync: Orca

As of 2026-12-08. How Tarn takes Orca releases, and every place Tarn changes Orca's files.

## Model

- **Remote `orca`**: `https://github.com/stablyai/orca.git`, with `tagOpt = --no-tags` so Orca's tags never mix with ours.
- **Branch `vendor/orca`**: one squashed commit per Orca release we take, each holding that release's exact tree. No Tarn changes ever land here.
- **Tarn branches** merge `vendor/orca`. Because each vendor commit's parent is the previous one, a sync is a normal 3-way merge against the release we took last.
- Orca's per-commit history is not imported (about 4.6 GB, over GitHub's 2 GB push limit). For blame, use the upstream commit named in each vendor commit message.

| Vendor commit | Orca tag   | Upstream commit                                                                                   |
| ------------- | ---------- | ------------------------------------------------------------------------------------------------- |
| `c1dfbfa9`    | `v1.4.299` | [`b6a24704a9b`](https://github.com/stablyai/orca/commit/b6a24704a9b6c1449045e8c37a91cd07b0c4f848) |

## Taking a new release

Only stable tags (`vX.Y.Z`), never `main` or release candidates. Orca tags about one stable release a day ([ADR 0001](adr/0001-ade-base.md)); which ones to take is decided per sync, not on a schedule.

```bash
TAG=v1.4.300   # the release to take
git fetch --depth 1 orca "refs/tags/$TAG:refs/orca-tags/$TAG"
C=$(git rev-parse "refs/orca-tags/$TAG^{commit}")
T=$(git rev-parse "refs/orca-tags/$TAG^{tree}")
V=$(git commit-tree "$T" -p vendor/orca -m "Import Orca $TAG" -m "Upstream: https://github.com/stablyai/orca/tree/$TAG (commit $C).")
git branch -f vendor/orca "$V"
git push origin vendor/orca
git switch -c "sync-orca-$TAG" origin/main
git merge vendor/orca
```

Then:

1. Resolve conflicts. They must only appear in hook points listed below; a conflict anywhere else means a Tarn change leaked outside `tarn/` or the hook list is stale.
2. Run the checks in `CLAUDE.md` and the Tarn plugin tests.
3. Re-run the egress check (Orca adds hosted features often).
4. Add the row to the table above, record conflicts in the PR, open the PR.

## Conflict policy

- Upstream wins outside hook points. Re-apply our change on top of their new code rather than keeping our old version.
- If a hook point conflicts on most syncs, move it into an overlay or push harder on its upstream proposal.
- When upstream ships an API that covers a hook point, delete the hook point in the same sync.

## Hook points

Every change to a file outside `tarn/` and `CLAUDE.md`. Each one needs a reason, and an upstream issue or PR once filed.

| #   | File                                                                                                                                                                                             | Change                                                                                           | Why                                                                                                                                                                                           | Upstream                                                                                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `config/scripts/workflow/source-routing/pr-code-change-scope.mjs`                                                                                                                                | Add `tarn/docs/` and `tarn/architecture.md` to the docs-only path lists                          | Tarn docs PRs skip Orca's typecheck and 24-shard unit tests; only the formatting check runs                                                                                                   | Not filed: Tarn-specific, no upstream use                                                                                                             |
| 2   | `src/main/updater/{lifecycle/updater-setup,lifecycle/updater-scheduling,lifecycle/updater-menu-checks,lifecycle/updater-remote-status,nudges/updater-nudge,releases/updater-build-selection}.ts` | Each `!app.isPackaged` gate becomes `!(app.isPackaged && TARN_UPDATER_ENABLED)`, plus its import | Orca's updater reads Orca's GitHub releases; Tarn has no feed yet                                                                                                                             | [Proposal P1](upstream-proposals.md#p1), [orca#62497](https://github.com/stablyai/orca/issues/62497): build-time switch to turn the updater off       |
| 3   | `src/main/orca-profiles/cloud-auth/profile-cloud-auth-config.ts`                                                                                                                                 | Packaged builds only default to Orca Cloud's endpoints when `TARN_ORCA_CLOUD_DEFAULTS_ENABLED`   | With no default endpoint Orca reports "sign-in is not configured", which turns off accounts and everything behind them: bots, relay, sharing, push                                            | [Proposal P2](upstream-proposals.md#p2), [orca#62498](https://github.com/stablyai/orca/issues/62498): build-time switch for builds without Orca Cloud |
| 4   | `src/main/plugins/catalog/plugin-marketplace-team-policy.ts`                                                                                                                                     | `allows()` refuses catalogs under `github.com/stablyai` unless `TARN_ORCA_CATALOGS_ENABLED`      | Only Tarn's bundled plugin and locally added plugins load by default                                                                                                                          | [Proposal P3](upstream-proposals.md#p3), [orca#62499](https://github.com/stablyai/orca/issues/62499): build-time list of default catalogs             |
| 5   | `config/scripts/ci/unit-selection/dependency-graph/ci-unit-files.mjs`                                                                                                                            | Add `tarn/**/*.test.ts` to `UNIT_INCLUDE`                                                        | Orca's unit runner (and its CI shards) collect Tarn's tests                                                                                                                                   | Not filed: Tarn-specific                                                                                                                              |
| 6   | `src/main/plugins/catalog/plugin-kill-list-service.ts`, `src/main/startup/plugin-startup/main-process-plugins.ts`                                                                                | Kill-list fetcher and install-stats fetch also require `TARN_ORCA_CATALOGS_ENABLED`              | Both fetch orca.dev; they only describe Orca's catalog plugins                                                                                                                                | [Proposal P3](upstream-proposals.md#p3), [orca#62499](https://github.com/stablyai/orca/issues/62499)                                                  |
| 7   | `src/main/ipc/feedback/feedback-request.ts`                                                                                                                                                      | `postFeedback` refuses unless `TARN_ORCA_FEEDBACK_ENABLED`                                       | In-app feedback posts to orca.dev, which is Orca's inbox                                                                                                                                      | [Proposal P2](upstream-proposals.md#p2), [orca#62498](https://github.com/stablyai/orca/issues/62498)                                                  |
| 8   | `src/main/startup/profile-startup/dev-instance-identity.ts`                                                                                                                                      | `BASE_APP_NAME` and `BASE_APP_USER_MODEL_ID` come from `src/shared/tarn/tarn-identity.ts`        | The running app (dock, menus, Keychain service, Windows app ID) is named Tarn, matching the packaged bundle                                                                                   | [Proposal P4](upstream-proposals.md#p4), [orca#62500](https://github.com/stablyai/orca/issues/62500): one identity module a fork can replace          |
| 9   | `src/renderer/index.html`                                                                                                                                                                        | `<title>Orca</title>` becomes `<title>Tarn</title>`                                              | Main window title                                                                                                                                                                             | [Proposal P4](upstream-proposals.md#p4), [orca#62500](https://github.com/stablyai/orca/issues/62500)                                                  |
| 10  | `LICENSE`                                                                                                                                                                                        | Replaced with Apache 2.0; Orca's MIT text moves to `NOTICE`                                      | Tarn's licence. On sync, keep Tarn's `LICENSE` and copy any change in Orca's into `NOTICE`                                                                                                    | Not filed: Tarn-specific                                                                                                                              |
| 11  | `.github/CONTRIBUTING.md`                                                                                                                                                                        | Replaced with Tarn's guide (DCO, no-relicense pledge, hook-point rule)                           | GitHub shows it to Tarn's contributors; Orca's conventions stay in `AGENTS.md`                                                                                                                | Not filed: Tarn-specific                                                                                                                              |
| 12  | `.github/SECURITY.md`                                                                                                                                                                            | Replaced with Tarn's policy                                                                      | Reports go to tarn-ai, not Orca                                                                                                                                                               | Not filed: Tarn-specific                                                                                                                              |
| A   | `src/shared/plugins/catalog/plugin-marketplace.ts`                                                                                                                                               | `hasOfficialPluginPublisher` also accepts `tarn-ai` (`TARN_PLUGIN_PUBLISHER`)                    | Orca bundles, and trusts as first-party, only official-publisher plugins; Tarn's plugin is first-party in Tarn builds                                                                         | [Proposal P5](upstream-proposals.md#p5), [orca#62501](https://github.com/stablyai/orca/issues/62501): build-time list of first-party publishers       |
| 13  | `resources/plugins/launch/bundled-plugins.json`, `resources/plugins/launch/tarn-ai.tarn/`                                                                                                        | Index entry and a copy of `tarn/plugin`, both written by `node tarn/scripts/bundle-plugin.mjs`   | Orca installs bundled plugins from here in dev and packaged builds. On a sync conflict, take Orca's index and rerun the script. `tarn/tests/plugin/bundle.test.ts` fails if the copy is stale | Not filed: Tarn-specific                                                                                                                              |
| 14  | `.github/scripts/check-root-directory-entries.mjs`                                                                                                                                               | Add `NOTICE` to `REVIEWED_ROOT_ENTRIES`                                                          | Orca's guard blocks new root files; Tarn's `NOTICE` belongs at the root by Apache convention                                                                                                  | Not filed: Tarn-specific                                                                                                                              |

### Tarn-owned files outside `tarn/`

Upstream never touches these, so they never conflict. Hook points import them.

- `src/shared/tarn/tarn-build-switches.ts`: the switches above. Under Vitest they're on, so Orca's own tests keep testing Orca's behaviour; `tarn/tests/build-switches.test.ts` checks they're off in real builds.
- `src/shared/tarn/tarn-orca-catalogs.ts`: recognises catalogs published by Orca's maintainers.
- `src/shared/tarn/tarn-identity.ts`: Tarn's product name, app ID and repository URL.
- `.github/README.md`: GitHub shows it in place of Orca's root `README.md`, which stays untouched.
- `NOTICE`: Tarn's notice, keeping Orca's MIT licence text.
- `.github/workflows/tarn.yml`: DCO sign-off, licence scan, secrets scan and hook-point check on PRs. Active, unlike Orca's 52 disabled workflows.
- `.github/workflows/tarn-release.yml`: unsigned macOS, Linux and Windows installers from `tarn/scripts/package.mjs`; a `v*` tag attaches them to a GitHub pre-release. Reuses Orca's composite actions in `.github/actions/`.
- `.github/workflows/tarn-e2e.yml`: fresh-clone check on a clean macOS runner: README install, Tarn's unit tests, the thread-metadata e2e. Runs on PRs touching the plugin, e2e or tests, and on demand.

Overlays that need no hook point: `tarn/build/electron-builder.config.cjs` (imports Orca's builder config and overrides the user-facing fields) and `tarn/scripts/package.mjs` (builds with it).

Repository settings that change upstream behaviour without touching files (not hook points, but re-check on each sync):

- **GitHub Actions workflows.** Actions is on, but only Orca's PR gate runs. Active (6): `pr.yml` and the workflows it calls: `unit-plan.yml`, `unit-tests.yml`, `unit-selection-evidence.yml`, `e2e.yml`, `windows-wsl-e2e.yml`. The other 52 are disabled through the API (`gh workflow disable`), with no file edits, so they never conflict on a sync. `e2e.yml` also runs once a day on its own schedule (Linux runners).
- **On each sync**, list workflows that are new or newly triggered: `gh api repos/tarn-ai/tarn/actions/workflows --paginate -q '.workflows[] | "\(.state) \(.path)"'`. A new workflow starts active once it lands on `main`, so disable it right after merging unless it is part of the PR gate.
