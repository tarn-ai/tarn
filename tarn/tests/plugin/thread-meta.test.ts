import { describe, expect, it, vi } from 'vitest'
import {
  orphanedThreadKeys,
  parseServerUrl,
  parseThreadMeta,
  pingServer,
  sweepOrphans,
  threadKey
} from '../../plugin/worker/thread-meta.mjs'

describe('parseThreadMeta', () => {
  it('keeps a valid record and trims the branch ID', () => {
    expect(
      parseThreadMeta({ dataBranchId: ' dev/x ', budget: { amount: 25, unit: 'USD' } })
    ).toEqual({ dataBranchId: 'dev/x', budget: { amount: 25, unit: 'USD' } })
  })

  it('defaults the unit and allows an empty branch', () => {
    expect(parseThreadMeta({ budget: { amount: 0 } })).toEqual({
      dataBranchId: '',
      budget: { amount: 0, unit: 'USD' }
    })
  })

  it.each([
    [null, 'must be an object'],
    [{ budget: { amount: -1 } }, '0 or more'],
    [{ budget: { amount: Number.NaN } }, '0 or more'],
    [{ budget: { amount: '5' } }, '0 or more'],
    [{ budget: { amount: 1, unit: 'EUR' } }, 'unit'],
    [{ dataBranchId: 'x'.repeat(201), budget: { amount: 1 } }, 'longer than 200']
  ])('rejects %j', (value, message) => {
    expect(() => parseThreadMeta(value)).toThrow(message)
  })
})

describe('parseServerUrl', () => {
  it('normalises http(s) URLs', () => {
    expect(parseServerUrl(' https://tarn.example.com/api/ ')).toBe('https://tarn.example.com/api')
    expect(parseServerUrl('http://127.0.0.1:8765')).toBe('http://127.0.0.1:8765')
  })

  it.each(['file:///etc/passwd', 'ftp://x', 'not a url', 'https://user:pw@host'])(
    'rejects %s',
    (value) => {
      expect(() => parseServerUrl(value)).toThrow()
    }
  )
})

describe('orphan sweep', () => {
  it('finds only thread keys whose workspace is gone', () => {
    const keys = ['thread:a', 'thread:b', 'settings', 'other:c']
    expect(orphanedThreadKeys(keys, ['a'])).toEqual(['thread:b'])
  })

  it('deletes orphaned thread metadata from storage', async () => {
    const store = new Map<string, unknown>([
      [threadKey('live'), {}],
      [threadKey('gone'), {}],
      ['settings', {}]
    ])
    const storage = {
      keys: async () => [...store.keys()],
      delete: async (key: string) => void store.delete(key)
    }
    expect(await sweepOrphans(storage, async () => ['live'])).toEqual(['thread:gone'])
    expect([...store.keys()]).toEqual(['thread:live', 'settings'])
  })

  it('refuses an empty workspace ID', () => {
    expect(() => threadKey('')).toThrow()
  })
})

describe('pingServer (outbound HTTP seam)', () => {
  it('calls /health and reports the response', async () => {
    const fetchImpl = vi.fn(async () => new Response('ok', { status: 200 }))
    const result = await pingServer('http://127.0.0.1:8765/', fetchImpl)
    expect(fetchImpl).toHaveBeenCalledWith('http://127.0.0.1:8765/health', expect.any(Object))
    expect(result).toEqual({
      ok: true,
      url: 'http://127.0.0.1:8765/health',
      status: 200,
      body: 'ok'
    })
  })

  it('reports network errors instead of throwing', async () => {
    const result = await pingServer('http://127.0.0.1:1', async () => {
      throw new Error('ECONNREFUSED')
    })
    expect(result).toEqual({ ok: false, url: 'http://127.0.0.1:1/health', error: 'ECONNREFUSED' })
  })
})
