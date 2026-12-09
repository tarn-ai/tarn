// Tarn-owned file (not from Orca): build switches for the Tarn fork.
// Every use is a hook point listed in tarn/docs/upstream-sync.md.

// Why: Orca's own tests cover Orca's behaviour, so they run with every switch on.
// Tarn's tests (tarn/tests/) check that real builds run with them off.
const RUNNING_ORCA_TESTS = typeof process !== 'undefined' && process.env.VITEST === 'true'

/** Orca's auto-updater points at Orca's releases; Tarn ships no update feed yet. */
export const TARN_UPDATER_ENABLED = RUNNING_ORCA_TESTS

/** Orca Cloud (accounts, bots, relay, sharing, push) is Orca-hosted; Tarn builds don't default to it. */
export const TARN_ORCA_CLOUD_DEFAULTS_ENABLED = RUNNING_ORCA_TESTS

/** Orca's plugin catalogs, plugin safety list and install counts (orca.dev, github.com/stablyai). */
export const TARN_ORCA_CATALOGS_ENABLED = RUNNING_ORCA_TESTS

/** In-app feedback posts to orca.dev; it belongs to Orca's maintainers. */
export const TARN_ORCA_FEEDBACK_ENABLED = RUNNING_ORCA_TESTS
