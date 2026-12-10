# Upstream proposals for Orca

Drafts of the issues Tarn would file on [stablyai/orca](https://github.com/stablyai/orca) (Phase 0 step 12). Each one would let Tarn, or any fork, replace a hook point listed in [`upstream-sync.md`](upstream-sync.md) with configuration, so syncs stop touching Orca's code. All five were filed on 2026-12-10; each section links its issue.

Each draft says what we need, why, and the smallest change that would do. They're written for Orca's maintainers, so none of them asks Orca to carry Tarn-specific code.

## P1

**Filed:** [stablyai/orca#62497](https://github.com/stablyai/orca/issues/62497)

**Title:** Build-time switch to turn off the auto-updater

**Replaces hook point:** 2.

Forks and enterprise repackagers ship builds that must not read Orca's release feed (`github.com/stablyai/orca/releases`). Today the updater only checks `app.isPackaged`, so a repackaged build updates itself to Orca. Managed policy (`updates.disableUpdates`) covers devices an admin controls, not builds.

**Ask:** a compile-time define, such as `ORCA_UPDATER_ENABLED` (default `true`), read in the one place `UpdaterSetup` and the menu, scheduling, nudge and remote-status checks already gate on `app.isPackaged`. Release builds don't change.

## P2

**Filed:** [stablyai/orca#62498](https://github.com/stablyai/orca/issues/62498)

**Title:** Build-time switch for builds without Orca Cloud

**Replaces hook points:** 3 and 7.

`getOrcaCloudAuthConfig` defaults packaged builds to `login.onorca.dev`. In-app feedback posts to `orca.dev/v1/feedback`. A fork that can't use Orca's hosted services has to patch both.

**Ask:** one define, such as `ORCA_CLOUD_DEFAULTS` (default on). With it off:

- packaged builds report "Orca Cloud isn't configured", the state dev builds already handle;
- feedback is off.

**Optional:** hide the Orca Cloud entry points (accounts, bots, relay, sharing) in that mode, rather than showing a "not configured" message.

## P3

**Filed:** [stablyai/orca#62499](https://github.com/stablyai/orca/issues/62499)

**Title:** Configurable default plugin catalogs

**Replaces hook points:** 4 and 6.

The official and community catalogs, the plugin safety list (`orca.dev/plugins/kill-list.json`) and install counts (`orca.dev/plugins/stats.json`) are hard-coded. Team policy can restrict catalogs, but only through Orca Cloud.

**Ask:** a build-time list of default catalog sources, plus safety-list and stats URLs. An empty list turns each one off, and the defaults stay as they are.

## P4

**Filed:** [stablyai/orca#62500](https://github.com/stablyai/orca/issues/62500)

**Title:** Single app-identity module

**Replaces hook points:** 8 and 9.

The product name and app ID appear in several places:

- `BASE_APP_NAME` and `BASE_APP_USER_MODEL_ID` in `dev-instance-identity.ts`;
- `<title>` in `src/renderer/index.html`;
- bundle-ID constants for managed preferences, permission prompts and notification settings;
- CLI command names and the `orca://` scheme.

A fork renaming the app has to find every copy.

**Ask:** move these into one module, for example `src/shared/app-identity.ts` (name, app ID, URL scheme, CLI command), that the electron-builder config can also read. Release builds keep the same values.

## P5

**Filed:** [stablyai/orca#62501](https://github.com/stablyai/orca/issues/62501)

**Title:** Build-time list of first-party plugin publishers

**Replaces hook point:** A (and makes hook point 13 simpler).

Orca bundles and trusts as first-party only `stablyai` plugins (`hasOfficialPluginPublisher`). A distribution that ships its own first-party plugin can't bundle it without patching that check, and it must edit `bundled-plugins.json` in place.

**Ask:** two things.

- A build-time list of first-party publishers, defaulting to `["stablyai"]`. The publisher reservation list stays as it is.
- Optionally, a second bundled-plugin root, so a distribution can ship its plugins without editing Orca's index.
