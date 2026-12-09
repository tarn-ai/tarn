// Thread metadata: what Tarn adds to an Orca workspace (a "thread").
// Kept free of the Orca host API so tarn/tests can test it directly.

export const THREAD_KEY_PREFIX = 'thread:'
export const SETTINGS_KEY = 'settings'
export const DEFAULT_SERVER_URL = 'http://127.0.0.1:8765'
const MAX_BRANCH_ID_LENGTH = 200
const BUDGET_UNITS = ['USD']

export function threadKey(workspaceId) {
  if (typeof workspaceId !== 'string' || workspaceId.length === 0) {
    throw new Error('workspaceId must be a non-empty string')
  }
  return THREAD_KEY_PREFIX + workspaceId
}

/** Returns a clean ThreadMeta or throws with a message the panel can show. */
export function parseThreadMeta(value) {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Thread metadata must be an object')
  }
  const dataBranchId = typeof value.dataBranchId === 'string' ? value.dataBranchId.trim() : ''
  if (dataBranchId.length > MAX_BRANCH_ID_LENGTH) {
    throw new Error(`Data branch ID is longer than ${MAX_BRANCH_ID_LENGTH} characters`)
  }
  const amount = value.budget?.amount
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    throw new Error('Budget must be a number of 0 or more')
  }
  const unit = value.budget?.unit ?? 'USD'
  if (!BUDGET_UNITS.includes(unit)) {
    throw new Error(`Budget unit must be one of: ${BUDGET_UNITS.join(', ')}`)
  }
  return { dataBranchId, budget: { amount, unit } }
}

/** Server URL for the control-plane seam: http(s) only, no credentials, no trailing slash. */
export function parseServerUrl(value) {
  let url
  try {
    url = new URL(String(value ?? '').trim())
  } catch {
    throw new Error('Server URL is not a valid URL')
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Server URL must start with http:// or https://')
  }
  if (url.username || url.password) {
    throw new Error("Server URL can't contain a user name or password")
  }
  return url.origin + url.pathname.replace(/\/+$/, '')
}

/** Storage keys of threads whose workspace no longer exists. */
export function orphanedThreadKeys(storageKeys, liveWorkspaceIds) {
  const live = new Set(liveWorkspaceIds)
  return storageKeys.filter(
    (key) => key.startsWith(THREAD_KEY_PREFIX) && !live.has(key.slice(THREAD_KEY_PREFIX.length))
  )
}

/** Deletes metadata for threads that are gone. Returns the deleted keys. */
export async function sweepOrphans(storage, listWorkspaceIds) {
  const orphaned = orphanedThreadKeys(await storage.keys(), await listWorkspaceIds())
  for (const key of orphaned) {
    await storage.delete(key)
  }
  return orphaned
}

/** Calls the control plane's health endpoint: the worker's outbound HTTP seam. */
export async function pingServer(serverUrl, fetchImpl = fetch, timeoutMs = 5000) {
  const target = `${parseServerUrl(serverUrl)}/health`
  try {
    const response = await fetchImpl(target, { signal: AbortSignal.timeout(timeoutMs) })
    const body = (await response.text()).slice(0, 200)
    return { ok: response.ok, url: target, status: response.status, body }
  } catch (error) {
    return { ok: false, url: target, error: error instanceof Error ? error.message : String(error) }
  }
}
