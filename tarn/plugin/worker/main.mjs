// Tarn plugin worker: per-thread metadata, orphan sweep and the control-plane seam.
import {
  DEFAULT_SERVER_URL,
  SETTINGS_KEY,
  parseServerUrl,
  parseThreadMeta,
  pingServer,
  sweepOrphans,
  threadKey
} from './thread-meta.mjs'

async function listWorkspaceIds(orca) {
  const { workspaces } = await orca.host.call('workspace.list')
  return workspaces.map((workspace) => workspace.id)
}

async function readSettings(orca) {
  const stored = await orca.storage.get(SETTINGS_KEY)
  return { serverUrl: stored?.serverUrl ?? DEFAULT_SERVER_URL }
}

/** @type {import('orca/worker').Activate} */
export default async function activate(orca) {
  // Threads deleted while Tarn wasn't running leave metadata behind; drop it on start.
  await sweepOrphans(orca.storage, () => listWorkspaceIds(orca)).catch((error) =>
    console.error('[tarn] orphan sweep failed', error)
  )

  orca.events.on('workspace.removed', async (event) => {
    const workspaceId = event.workspaceListId ?? event.workspaceId
    if (workspaceId) {
      await orca.storage.delete(threadKey(workspaceId))
    }
  })

  // Panels can't see the focused workspace's ID themselves, so they ask the worker.
  orca.panels.handle('thread.current', async () => {
    const context = await orca.host.call('workspace.readContext')
    if (!context?.workspaceId) {
      return null
    }
    return { workspaceId: context.workspaceId, displayName: context.displayName ?? '' }
  })
  orca.panels.handle('meta.get', async ({ workspaceId }) => {
    const stored = await orca.storage.get(threadKey(workspaceId))
    return stored ? parseThreadMeta(stored) : null
  })
  orca.panels.handle('meta.set', async ({ workspaceId, meta }) => {
    const clean = parseThreadMeta(meta)
    await orca.storage.set(threadKey(workspaceId), clean)
    return clean
  })
  orca.panels.handle('settings.get', async () => readSettings(orca))
  orca.panels.handle('settings.set', async ({ serverUrl }) => {
    const settings = { serverUrl: parseServerUrl(serverUrl) }
    await orca.storage.set(SETTINGS_KEY, settings)
    return settings
  })
  orca.panels.handle('server.ping', async () => pingServer((await readSettings(orca)).serverUrl))
}
