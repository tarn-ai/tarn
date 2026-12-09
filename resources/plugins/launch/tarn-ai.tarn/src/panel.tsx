// Tarn's Data panel (Phase 0 stub): the focused thread's data branch and compute budget,
// and a check that the worker can reach Tarn's control-plane server.
import {
  atom,
  Button,
  Heading,
  Input,
  on,
  plugin,
  read,
  Row,
  set,
  Stack,
  Text,
  type PanelContext
} from 'orca'
import './protocol'

const PREVIEW_NOTE =
  "Phase 0 preview: Tarn stores these per thread but doesn't create branches or enforce budgets yet."

const thread = atom<{ workspaceId: string; displayName: string } | null>(null)
const dataBranchId = atom('')
const budget = atom('')
const serverUrl = atom('')
const message = atom('')
const loading = atom(true)

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

async function loadThread(): Promise<void> {
  set(loading, true)
  try {
    const current = await plugin.request('thread.current', {})
    set(thread, current)
    set(message, '')
    if (!current) {
      return
    }
    const meta = await plugin.request('meta.get', { workspaceId: current.workspaceId })
    set(dataBranchId, meta?.dataBranchId ?? '')
    set(budget, meta ? String(meta.budget.amount) : '')
  } catch (error) {
    set(message, `Couldn't load this thread: ${errorText(error)}`)
  } finally {
    set(loading, false)
  }
}

async function save(): Promise<void> {
  const current = read(thread)
  if (!current) {
    return
  }
  const amount = read(budget).trim() === '' ? 0 : Number(read(budget))
  try {
    const saved = await plugin.request('meta.set', {
      workspaceId: current.workspaceId,
      meta: { dataBranchId: read(dataBranchId), budget: { amount, unit: 'USD' } }
    })
    set(dataBranchId, saved.dataBranchId)
    set(budget, String(saved.budget.amount))
    set(message, 'Saved.')
  } catch (error) {
    set(message, `Not saved: ${errorText(error)}`)
  }
}

async function checkServer(): Promise<void> {
  try {
    const settings = await plugin.request('settings.set', { serverUrl: read(serverUrl) })
    set(serverUrl, settings.serverUrl)
    const result = await plugin.request('server.ping', {})
    set(
      message,
      result.ok
        ? `Connected to ${result.url} (${result.status}).`
        : `Couldn't reach ${result.url}: ${result.error ?? `HTTP ${result.status}`}`
    )
  } catch (error) {
    set(message, errorText(error))
  }
}

export function setup(ctx: PanelContext): void {
  void loadThread()
  void plugin.request('settings.get', {}).then(
    (settings) => set(serverUrl, settings.serverUrl),
    (error) => set(message, errorText(error))
  )
  ctx.subscriptions.push(on('workspace.changed', () => void loadThread()))
}

export default function Panel() {
  const current = read(thread)
  if (read(loading) && !current) {
    return <Text muted>Loading…</Text>
  }
  if (!current) {
    return (
      <Stack gap="sm">
        <Text muted>Open a thread to see its data branch and budget.</Text>
        {read(message) ? <Text size="xs">{read(message)}</Text> : null}
      </Stack>
    )
  }
  return (
    <Stack gap="md">
      <Heading>{current.displayName || 'Thread'}</Heading>
      <Text muted size="xs">
        {PREVIEW_NOTE}
      </Text>
      <Input
        label="Data branch"
        value={read(dataBranchId)}
        onChange={(value) => set(dataBranchId, value)}
      />
      <Input
        label="Compute budget (USD)"
        value={read(budget)}
        onChange={(value) => set(budget, value)}
      />
      <Row gap="xs">
        <Button onPress={() => void save()}>Save</Button>
      </Row>
      <Input
        label="Tarn server"
        value={read(serverUrl)}
        onChange={(value) => set(serverUrl, value)}
      />
      <Row gap="xs">
        <Button variant="ghost" onPress={() => void checkServer()}>
          Check connection
        </Button>
      </Row>
      {read(message) ? <Text>{read(message)}</Text> : null}
    </Stack>
  )
}
