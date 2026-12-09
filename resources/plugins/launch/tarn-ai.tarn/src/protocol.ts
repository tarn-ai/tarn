// Requests the Data panel sends to the Tarn worker (worker/main.mjs).
export type ThreadMeta = { dataBranchId: string; budget: { amount: number; unit: 'USD' } }
export type ThreadRef = { workspaceId: string; displayName: string }
export type TarnSettings = { serverUrl: string }
export type PingResult = {
  ok: boolean
  url: string
  status?: number
  body?: string
  error?: string
}

declare module 'orca' {
  // oxlint-disable-next-line typescript/consistent-type-definitions
  interface PluginRequests {
    'thread.current': { input: {}; output: ThreadRef | null }
    'meta.get': { input: { workspaceId: string }; output: ThreadMeta | null }
    'meta.set': { input: { workspaceId: string; meta: ThreadMeta }; output: ThreadMeta }
    'settings.get': { input: {}; output: TarnSettings }
    'settings.set': { input: TarnSettings; output: TarnSettings }
    'server.ping': { input: {}; output: PingResult }
  }
}
