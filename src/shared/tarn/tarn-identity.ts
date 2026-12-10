// Tarn-owned file (not from Orca): the app's user-facing identity.
// Hook points import it; see tarn/docs/upstream-sync.md.

export const TARN_PRODUCT_NAME = 'Tarn'
/** Final for v0.0.1 (name check: tarn/docs/plans/phase-0.md, R7). Reverse-DNS on the tarn-ai GitHub org, which Tarn controls; move to a domain we own later. */
export const TARN_APP_ID = 'io.github.tarn-ai.tarn'
export const TARN_URL_SCHEME = 'tarn'
export const TARN_REPOSITORY_URL = 'https://github.com/tarn-ai/tarn'

/** Publisher of Tarn's bundled plugin (`tarn-ai.tarn`), trusted like Orca's official publisher. */
export const TARN_PLUGIN_PUBLISHER = 'tarn-ai'
