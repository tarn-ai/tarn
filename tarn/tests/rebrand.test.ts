// Rebrand check: user-facing identity is Tarn's, never Orca's (phase-0 plan, step 6).
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { getDevInstanceIdentity } from '../../src/main/startup/profile-startup/dev-instance-identity'
import { TARN_APP_ID, TARN_PRODUCT_NAME } from '../../src/shared/tarn/tarn-identity'

const root = resolve(__dirname, '../..')
const builder = createRequire(import.meta.url)(
  resolve(root, 'tarn/build/electron-builder.config.cjs')
)

function userFacingBuilderStrings(): string[] {
  return [
    builder.appId,
    builder.productName,
    builder.extraMetadata.name,
    builder.extraMetadata.productName,
    builder.mac.artifactName,
    builder.dmg.artifactName,
    builder.dmg.title,
    builder.win.artifactName,
    builder.appImage.artifactName,
    builder.deb.packageName,
    builder.deb.artifactName,
    builder.rpm.packageName,
    builder.rpm.artifactName,
    builder.linux.maintainer,
    builder.linux.desktop.entry.StartupWMClass
  ]
}

describe('Tarn rebrand', () => {
  it('packages under Tarn names only', () => {
    for (const value of userFacingBuilderStrings()) {
      expect(value).toBeTypeOf('string')
      expect(value).not.toMatch(/orca|stably/i)
    }
    expect(builder.appId).toBe(TARN_APP_ID)
    expect(builder.productName).toBe(TARN_PRODUCT_NAME)
    expect(builder.publish).toBeNull()
  })

  it('uses Tarn icons', () => {
    for (const icon of [builder.mac.icon, builder.win.icon, builder.linux.icon]) {
      expect(icon).toContain(`${resolve(root, 'tarn/build/icons')}`)
      expect(existsSync(icon)).toBe(true)
    }
  })

  it('names the running app and its window Tarn', () => {
    const packaged = getDevInstanceIdentity(false)
    expect(packaged.appName).toBe('Tarn')
    expect(packaged.appUserModelId).toBe(TARN_APP_ID)
    expect(getDevInstanceIdentity(true, {}).appName).toBe('Tarn Dev')
    const html = readFileSync(resolve(root, 'src/renderer/index.html'), 'utf8')
    expect(html).toContain('<title>Tarn</title>')
  })

  it("ships Tarn's licence and Orca's MIT notice", () => {
    const shipped = builder.extraResources.map((entry: { to: string }) => entry.to)
    expect(shipped).toEqual(expect.arrayContaining(['LICENSE', 'NOTICE']))
    expect(readFileSync(resolve(root, 'LICENSE'), 'utf8')).toContain('Apache License')
    const notice = readFileSync(resolve(root, 'NOTICE'), 'utf8')
    expect(notice).toContain('Copyright (c) 2026 Lovecast Inc.')
    expect(notice).toContain('MIT License')
  })

  it('says it is an unofficial fork of Orca', () => {
    const readme = readFileSync(resolve(root, '.github/README.md'), 'utf8')
    expect(readme).toMatch(/unofficial fork of \[Orca\]/i)
  })
})
