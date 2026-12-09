#!/usr/bin/env node
// End-to-end check of the bundled Tarn plugin in the real desktop app (Phase 0 R3–R5):
// create a thread → set its data branch and budget in the Data panel → reach a server through
// the worker's HTTP seam → restart → values still shown → delete the thread → metadata gone.
//
//   ORCA_BACKGROUND_LAUNCH=1 node tarn/e2e/run-thread-metadata.mjs
//
// Uses a throwaway profile, repo and worktree folder under the OS temp dir, and Orca's
// dev runner (`pnpm dev`), its CLI (`orca-dev.mjs`) and the renderer's DevTools port.
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { connect, findTarget } from './cdp.mjs'

const repoRoot = resolve(import.meta.dirname, '../..')
const PLUGIN_KEY = 'tarn-ai.tarn'
const THREAD_NAME = 'tarn-e2e-thread'
const work = mkdtempSync(join(tmpdir(), 'tarn-e2e-'))
const profile = join(work, 'profile')
const env = {
  ...process.env,
  ORCA_BACKGROUND_LAUNCH: '1',
  ORCA_DEV_USER_DATA_PATH: profile
}

function log(message) {
  console.log(`[tarn-e2e] ${message}`)
}

function cli(args, { allowFailure = false } = {}) {
  try {
    return execFileSync(
      process.execPath,
      [join(repoRoot, 'config/scripts/development/launch/orca-dev.mjs'), ...args],
      { cwd: repoRoot, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
    )
  } catch (error) {
    if (allowFailure) {
      return `${error.stdout ?? ''}${error.stderr ?? ''}`
    }
    throw new Error(`orca ${args.join(' ')} failed:\n${error.stdout}\n${error.stderr}`)
  }
}

async function waitFor(description, check, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  let last
  while (Date.now() < deadline) {
    try {
      const value = await check()
      if (value) {
        return value
      }
    } catch (error) {
      last = error
    }
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  throw new Error(`Timed out waiting for ${description}${last ? `: ${last.message}` : ''}`)
}

/** Starts the dev app; resolves once its runtime answers the CLI. */
async function launchApp() {
  const child = spawn('pnpm', ['dev'], { cwd: repoRoot, env, detached: true })
  let output = ''
  const instance = new Promise((resolve, reject) => {
    const onData = (chunk) => {
      output += chunk
      const match = output.match(/ORCA_DEV_INSTANCE (\{.*\})/)
      if (match) {
        resolve(JSON.parse(match[1]))
      }
    }
    child.stdout.on('data', onData)
    child.stderr.on('data', onData)
    child.on('exit', (code) =>
      reject(new Error(`pnpm dev exited (${code}):\n${output.slice(-3000)}`))
    )
  })
  const app = { child, cdpPort: (await instance).cdpPort }
  try {
    // A fresh clone's first dev build compiles everything, so allow several minutes.
    await waitFor(
      'the runtime',
      () => cli(['plugin', 'list'], { allowFailure: true }).includes(PLUGIN_KEY),
      600_000
    )
  } catch (error) {
    await stopApp(app)
    throw error
  }
  return app
}

async function stopApp(app) {
  const exited = new Promise((resolve) => app.child.once('exit', resolve))
  try {
    process.kill(-app.child.pid, 'SIGTERM')
  } catch {}
  await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 15_000))])
  try {
    process.kill(-app.child.pid, 'SIGKILL')
  } catch {}
  // Electron can outlive the dev runner, and Orca's terminal daemon outlives the app on
  // purpose. This instance's DevTools port and profile path identify what it started.
  for (const pattern of [`remote-debugging-port=${app.cdpPort}`, profile]) {
    try {
      execFileSync('pkill', ['-f', pattern], { stdio: 'ignore' })
    } catch {}
  }
}

async function mainWindow(cdpPort) {
  const target = await findTarget(
    cdpPort,
    (t) => t.type === 'page' && t.url.startsWith('http://localhost')
  )
  return connect(target.webSocketDebuggerUrl)
}

const PANEL = `document.querySelector('[data-plugin-panel-surface="plugin:${PLUGIN_KEY}/data"]')`

function inputValue(page, label) {
  return page.evaluate(`(() => {
    const panel = ${PANEL}
    const field = panel && [...panel.querySelectorAll('label')].find((l) => l.textContent.trim() === ${JSON.stringify(label)})
    return field ? document.getElementById(field.htmlFor)?.value ?? null : null
  })()`)
}

async function fill(page, label, value) {
  const found = await page.evaluate(`(() => {
    const panel = ${PANEL}
    const field = [...panel.querySelectorAll('label')].find((l) => l.textContent.trim() === ${JSON.stringify(label)})
    const input = field && document.getElementById(field.htmlFor)
    if (!input) return false
    input.focus()
    input.select()
    return true
  })()`)
  assert.ok(found, `no "${label}" field in the Data panel`)
  await page.send('Input.insertText', { text: value })
}

async function click(page, text) {
  const clicked = await page.evaluate(`(() => {
    const button = [...${PANEL}.querySelectorAll('button')].find((b) => b.textContent.trim() === ${JSON.stringify(text)})
    button?.click()
    return Boolean(button)
  })()`)
  assert.ok(clicked, `no "${text}" button in the Data panel`)
}

function panelText(page) {
  return page.evaluate(`${PANEL}?.innerText ?? ''`)
}

async function openThreadPanel(app) {
  // Right after launch the runtime can answer `plugin list` before it can open windows.
  for (const args of [
    ['worktree', 'activate', '--worktree', `name:${THREAD_NAME}`],
    ['plugin', 'open', PLUGIN_KEY, '--panel', 'data']
  ]) {
    await waitFor(`orca ${args.join(' ')}`, () => {
      cli(args)
      return true
    })
  }
  const page = await mainWindow(app.cdpPort)
  await waitFor('the Data panel to show the thread', async () =>
    (await panelText(page)).includes(THREAD_NAME)
  )
  return page
}

function storedMetadata() {
  const path = join(profile, 'plugins-data', PLUGIN_KEY, 'storage.json')
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}
}

async function main() {
  // A git repo to make threads in; its worktrees go under the temp dir, not ~/orca.
  const repo = join(work, 'repo')
  execFileSync('git', ['init', '-q', '-b', 'main', repo])
  writeFileSync(join(repo, 'README.md'), 'Tarn e2e\n')
  execFileSync('git', ['-C', repo, 'add', '.'])
  execFileSync('git', [
    '-C',
    repo,
    '-c',
    'user.name=tarn-e2e',
    '-c',
    'user.email=e2e@example.invalid',
    'commit',
    '-qm',
    'init'
  ])

  const health = createServer((request, response) => {
    response.writeHead(request.url === '/health' ? 200 : 404).end('tarn-ok')
  })
  await new Promise((resolve) => health.listen(0, '127.0.0.1', resolve))
  const serverUrl = `http://127.0.0.1:${health.address().port}`

  log(`profile ${profile}`)
  // A fresh clone hasn't built Orca's CLI yet; the dev runner doesn't build it.
  if (cli(['--help'], { allowFailure: true }).includes('CLI not built')) {
    log('building the Orca CLI')
    execFileSync('pnpm', ['run', 'build:cli'], { cwd: repoRoot, env, stdio: 'inherit' })
  }
  let app = await launchApp()
  try {
    // The bundled plugin is installed, official, and waits for the user's one-time approval.
    assert.match(cli(['plugin', 'list']), /tarn-ai\.tarn .*trusted-worker, official/)
    const fingerprint = cli(['plugin', 'enable', PLUGIN_KEY], { allowFailure: true }).match(
      /--approve (ap1-[0-9a-f]+)/
    )?.[1]
    assert.ok(fingerprint, 'no approval fingerprint')
    cli(['plugin', 'enable', PLUGIN_KEY, '--approve', fingerprint])
    log('plugin approved')

    const repoInfo = JSON.parse(cli(['repo', 'add', '--path', repo, '--json']))
    const repoId = repoInfo.result?.repo?.id ?? repoInfo.result?.id
    assert.ok(repoId, 'repo add returned no id')
    cli([
      'project',
      'setup-update',
      '--setup',
      repoId,
      '--worktree-base-path',
      join(work, 'worktrees')
    ])
    const created = JSON.parse(
      cli(['worktree', 'create', '--repo', `id:${repoId}`, '--name', THREAD_NAME, '--json'])
    )
    // Plugins see worktrees by identity (the form workspace.list and readContext use).
    const workspaceId = `identity:${created.result.worktree.identity.key}`
    log(`thread ${workspaceId}`)

    let page = await openThreadPanel(app)
    await fill(page, 'Data branch', 'dev/e2e-branch')
    await fill(page, 'Compute budget (USD)', '42')
    await click(page, 'Save')
    await waitFor('"Saved."', async () => (await panelText(page)).includes('Saved.'))
    assert.deepEqual(storedMetadata()[`thread:${workspaceId}`], {
      dataBranchId: 'dev/e2e-branch',
      budget: { amount: 42, unit: 'USD' }
    })
    log('R3: metadata saved in plugin storage')

    await fill(page, 'Tarn server', serverUrl)
    await click(page, 'Check connection')
    await waitFor('the seam to connect', async () =>
      (await panelText(page)).includes(`Connected to ${serverUrl}/health (200)`)
    )
    log('R5: worker reached the server over HTTP')
    page.close()

    await stopApp(app)
    app = await launchApp()
    page = await openThreadPanel(app)
    await waitFor(
      'saved values after restart',
      async () =>
        (await inputValue(page, 'Data branch')) === 'dev/e2e-branch' &&
        (await inputValue(page, 'Compute budget (USD)')) === '42'
    )
    log('R3/R4: values survive a restart and show in the Data panel')
    page.close()

    cli(['worktree', 'rm', '--worktree', `name:${THREAD_NAME}`])
    await waitFor('metadata to be removed', () => !(`thread:${workspaceId}` in storedMetadata()))
    log('R3: deleting the thread removes its metadata')
  } finally {
    if (app) {
      await stopApp(app)
    }
    health.close()
    if (!process.env.TARN_E2E_KEEP) {
      rmSync(work, { recursive: true, force: true })
    }
  }
  log('passed')
}

main().catch((error) => {
  console.error(`[tarn-e2e] FAILED: ${error.stack ?? error}`)
  process.exit(1)
})
