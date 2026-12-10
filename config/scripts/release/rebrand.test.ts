// Rebrand check: the packaged and running app identify as Tarn, not Orca.
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getDevInstanceIdentity } from '../../../src/main/startup/profile-startup/dev-instance-identity'

const APP_ID = 'io.github.tarn-ai.tarn'
const root = resolve(__dirname, '../../..')
const builder = createRequire(import.meta.url)(resolve(root, 'config/electron-builder.config.cjs'))
const { getWindowsInstallerArtifactName } = createRequire(import.meta.url)(
  resolve(root, 'config/windows-package-architecture.cjs')
)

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
