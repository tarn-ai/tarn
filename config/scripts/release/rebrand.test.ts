// Rebrand check: the packaged and running app identify as Tarn, not Orca.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getPlatformUserDataPath } from '../../../src/cli/runtime/profile/metadata'
import { CLI_COMMAND_NAME } from '../../../src/main/cli/packaged-assets/bundled-cli-launcher-path'
import { getDevInstanceIdentity } from '../../../src/main/startup/profile-startup/dev-instance-identity'
import { LOCAL_BUILD_COMPATIBILITY_CONTRACT } from '../../../src/shared/remote-runtime/orcad-distribution/local-build-compatibility-contract'

const APP_ID = 'io.github.tarn-ai.tarn'
const root = resolve(__dirname, '../../..')
const builder = createRequire(import.meta.url)(resolve(root, 'config/electron-builder.config.cjs'))
const { getWindowsInstallerArtifactName } = createRequire(import.meta.url)(
  resolve(root, 'config/windows-package-architecture.cjs')
)

function catalogValues(entry: unknown): string[] {
  if (typeof entry === 'string') {
    return [entry]
  }
  return typeof entry === 'object' && entry !== null
    ? Object.values(entry).flatMap(catalogValues)
    : []
}

describe('Tarn rebrand', () => {
  it('packages under Tarn names', () => {
    const userFacing = [
      builder.appId,
      builder.productName,
      builder.extraMetadata.name,
      builder.extraMetadata.productName,
      builder.mac.artifactName,
      builder.dmg.artifactName,
      builder.dmg.title,
      getWindowsInstallerArtifactName({}),
      builder.deb.packageName,
      builder.deb.artifactName,
      builder.rpm.packageName,
      builder.rpm.artifactName,
      builder.linux.maintainer,
      builder.linux.desktop.entry.StartupWMClass,
      builder.publish.owner,
      builder.publish.repo
    ]
    for (const value of userFacing) {
      expect(value).toBeTypeOf('string')
      expect(value).not.toMatch(/orca|stably/i)
    }
    expect(builder.appId).toBe(APP_ID)
    expect(builder.productName).toBe('Tarn')
  })

  it('uses Tarn icons', () => {
    for (const icon of [builder.mac.icon, builder.win.icon, builder.linux.icon]) {
      expect(existsSync(resolve(root, icon))).toBe(true)
    }
  })

  it('names the running app and its window Tarn', () => {
    const packaged = getDevInstanceIdentity(false)
    expect(packaged.appName).toBe('Tarn')
    expect(packaged.appUserModelId).toBe(APP_ID)
    expect(getDevInstanceIdentity(true, {}).appName).toBe('Tarn Dev')
    const html = readFileSync(resolve(root, 'src/renderer/index.html'), 'utf8')
    expect(html).toContain('<title>Tarn</title>')
  })

  it('names the CLI, URL scheme and executables Tarn', () => {
    const { bin } = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'))
    expect(Object.keys(bin)).toEqual(expect.arrayContaining(['tarn']))
    expect(Object.keys(bin).join(' ')).not.toMatch(/orca/i)
    expect(CLI_COMMAND_NAME).toBe('tarn')
    expect(builder.protocols.flatMap((entry: { schemes: string[] }) => entry.schemes)).toEqual([
      'tarn'
    ])
    expect(builder.win.executableName).toBe('Tarn')
    expect(builder.linux.executableName).toBe('tarn')
    expect(builder.appImage.artifactName).toMatch(/^tarn-/)
    for (const launcher of ['darwin/bin/tarn', 'linux/bin/tarn', 'win32/bin/tarn.cmd']) {
      expect(existsSync(resolve(root, 'resources', launcher))).toBe(true)
    }
  })

  it("keeps its data folder and background services apart from Orca's", () => {
    for (const platform of ['darwin', 'linux'] as const) {
      expect(basename(getPlatformUserDataPath(platform, '/home/user'))).toBe('Tarn')
    }
    expect(LOCAL_BUILD_COMPATIBILITY_CONTRACT.appId).toBe(APP_ID)
    expect(JSON.stringify(builder)).not.toContain('com.stablyai')
  })

  it.each(['src/renderer/src/i18n/locales', 'mobile/src/i18n/locales', 'mobile/locales'])(
    'says Tarn in every language in %s',
    (folder) => {
      // Lowercase `orca` stays in file formats, such as orca.yaml.
      const leftovers = readdirSync(resolve(root, folder)).flatMap((file) =>
        catalogValues(JSON.parse(readFileSync(resolve(root, folder, file), 'utf8')))
          .filter((value) =>
            /\borca (?:cli|serve|open|status)\b|orca:\/\/|(?<![a-z])Orca|\bORCA\b/.test(value)
          )
          .map((value) => `${file}: ${value}`)
      )
      expect(leftovers).toEqual([])
    }
  )

  it("ships Tarn's licence and Orca's MIT notice", () => {
    const shipped = builder.mac.extraResources.map((entry: { to?: string }) => entry.to)
    expect(shipped).toEqual(expect.arrayContaining(['LICENSE', 'NOTICE']))
    expect(readFileSync(resolve(root, 'LICENSE'), 'utf8')).toContain('Apache License')
    const notice = readFileSync(resolve(root, 'NOTICE'), 'utf8')
    expect(notice).toContain('Copyright (c) 2026 Lovecast Inc.')
    expect(notice).toContain('MIT License')
  })

  it('says it is a fork of Orca', () => {
    const readme = readFileSync(resolve(root, 'README.md'), 'utf8')
    expect(readme).toMatch(/fork of \[Orca\]/i)
  })
})
