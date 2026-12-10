// Tarn's electron-builder config: Orca's config with Tarn's user-facing identity.
// An overlay, so Orca's own config file stays untouched across syncs.
const { resolve } = require('node:path')

const orca = require('../../config/electron-builder.config.cjs')

const PRODUCT_NAME = 'Tarn'
// Final for v0.0.1 (name check: tarn/docs/plans/phase-0.md, R7). Reverse-DNS on the tarn-ai GitHub org, which Tarn controls; move to a domain we own later.
const APP_ID = 'io.github.tarn-ai.tarn'
const ICONS = resolve(__dirname, 'icons')

module.exports = {
  ...orca,
  appId: APP_ID,
  productName: PRODUCT_NAME,
  // Electron names the user-data folder after the packaged package.json, so Tarn and Orca
  // keep separate data and can be installed side by side.
  extraMetadata: { ...orca.extraMetadata, name: 'tarn', productName: PRODUCT_NAME },
  mac: {
    ...orca.mac,
    // Orca's targets name both architectures; TARN_MAC_ARCH (set by tarn/scripts/package.mjs
    // --arch) packages one, so each runs on matching hardware rather than under Rosetta.
    target: process.env.TARN_MAC_ARCH
      ? orca.mac.target.map((t) => ({ ...t, arch: [process.env.TARN_MAC_ARCH] }))
      : orca.mac.target,
    icon: resolve(ICONS, 'icon.icns'),
    artifactName: 'tarn-macos-${arch}.${ext}'
  },
  dmg: { ...orca.dmg, title: PRODUCT_NAME, artifactName: 'tarn-macos-${arch}.${ext}' },
  win: {
    ...orca.win,
    icon: resolve(ICONS, 'icon.png'),
    artifactName: 'tarn-windows-setup-${arch}.${ext}'
  },
  // The installer's name comes from the NSIS target, not win.artifactName.
  nsis: { ...orca.nsis, artifactName: 'tarn-windows-setup-${arch}.${ext}' },
  linux: {
    ...orca.linux,
    icon: resolve(ICONS, 'icon.icns'),
    maintainer: 'tarn-ai',
    desktop: {
      ...orca.linux?.desktop,
      entry: {
        ...orca.linux?.desktop?.entry,
        StartupWMClass: 'tarn',
        Keywords: 'data;notebook;sql;agent;'
      }
    }
  },
  // Orca's afterPack checks the AppImage is named orca-linux[-arm64].AppImage, so keep Orca's
  // name here; tarn/scripts/package.mjs renames it to tarn-linux-<arch>.AppImage afterwards.
  appImage: { ...orca.appImage },
  deb: { ...orca.deb, packageName: 'tarn', artifactName: 'tarn_${version}_${arch}.${ext}' },
  rpm: { ...orca.rpm, packageName: 'tarn', artifactName: 'tarn-${version}.${arch}.${ext}' },
  // Ship Tarn's licence and the notice that keeps Orca's MIT text.
  extraResources: [
    { from: resolve(__dirname, '../../LICENSE'), to: 'LICENSE' },
    { from: resolve(__dirname, '../../NOTICE'), to: 'NOTICE' }
  ],
  // No update feed until Tarn publishes releases of its own (the updater is off: hook point 2).
  publish: null
}
