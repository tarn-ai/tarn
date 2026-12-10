/**
 * Whether this build has an update feed to check.
 *
 * Why false: the updater's feed is Orca's GitHub releases, and Tarn publishes no update feed of
 * its own yet. Every updater entry point returns early, as in an unpackaged build, until one exists.
 */
export const UPDATE_FEED_AVAILABLE = false
