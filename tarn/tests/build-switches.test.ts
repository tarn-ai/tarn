import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

async function loadSwitches() {
  vi.resetModules()
  return import('../../src/shared/tarn/tarn-build-switches')
}

describe('Tarn build switches', () => {
  it('turns off Orca-hosted services outside Orca test runs', async () => {
    vi.stubEnv('VITEST', 'false')
    const switches = await loadSwitches()
    expect(switches.TARN_UPDATER_ENABLED).toBe(false)
    expect(switches.TARN_ORCA_CLOUD_DEFAULTS_ENABLED).toBe(false)
    expect(switches.TARN_ORCA_CATALOGS_ENABLED).toBe(false)
    expect(switches.TARN_ORCA_FEEDBACK_ENABLED).toBe(false)
  })
})

describe('isOrcaPublishedCatalog', () => {
  it('matches catalogs under github.com/stablyai only', async () => {
    const { isOrcaPublishedCatalog } = await import('../../src/shared/tarn/tarn-orca-catalogs')
    expect(isOrcaPublishedCatalog('https://github.com/stablyai/orca-plugins.git')).toBe(true)
    expect(isOrcaPublishedCatalog('https://github.com/StablyAI/orca-community-plugins')).toBe(true)
    expect(isOrcaPublishedCatalog('https://github.com/tarn-ai/plugins.git')).toBe(false)
    expect(isOrcaPublishedCatalog('https://gitlab.com/stablyai/orca-plugins.git')).toBe(false)
  })
})
