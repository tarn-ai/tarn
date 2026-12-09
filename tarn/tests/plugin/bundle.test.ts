// The bundled copy in resources/plugins/launch must match tarn/plugin, and Orca must
// accept Tarn's publisher for bundled plugins (hook point A).
import { describe, expect, it } from 'vitest'
import { hasOfficialPluginPublisher } from '../../../src/shared/plugins/catalog/plugin-marketplace'
import { bundleState, pluginKey } from '../../scripts/bundle-plugin.mjs'

describe('bundled Tarn plugin', () => {
  it('is up to date with tarn/plugin (run node tarn/scripts/bundle-plugin.mjs)', () => {
    expect(pluginKey).toBe('tarn-ai.tarn')
    expect(bundleState()).toMatchObject({ upToDate: true })
  })

  it('uses a publisher Orca will bundle', () => {
    expect(hasOfficialPluginPublisher(pluginKey)).toBe(true)
    expect(hasOfficialPluginPublisher('someone-else.tarn')).toBe(false)
  })
})
