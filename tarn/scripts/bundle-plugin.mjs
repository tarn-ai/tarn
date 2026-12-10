#!/usr/bin/env node
// Copies tarn/plugin into Orca's bundled-plugin folder and records its content hash in
// resources/plugins/launch/bundled-plugins.json (hook point 13). Orca installs bundled
// plugins from there on every launch, in dev and packaged builds alike.
//   node tarn/scripts/bundle-plugin.mjs           # update the bundled copy
//   node tarn/scripts/bundle-plugin.mjs --check   # fail if the copy is stale (CI, tests)
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const require = createRequire(import.meta.url)
const { hashPackagedPluginTree } = require(
  join(
    root,
    'config/scripts/desktop-distribution/runtime-verification/verify-packaged-plugin-resources.cjs'
  )
)

const source = join(root, 'tarn/plugin')
const launchRoot = join(root, 'resources/plugins/launch')
const indexPath = join(launchRoot, 'bundled-plugins.json')
const manifest = JSON.parse(readFileSync(join(source, 'orca-plugin.json'), 'utf8'))
export const pluginKey = `${manifest.publisher}.${manifest.id}`
const target = join(launchRoot, pluginKey)

// Editor type stubs (`orca plugin types`) are for authoring only; .DS_Store is Finder litter.
function shipped(path) {
  return !path.includes('/.orca') && !path.endsWith('/.DS_Store')
}

/** Hash of what bundle() would copy, so files it skips can't make the check stale. */
function sourceTreeHash() {
  const staging = mkdtempSync(join(tmpdir(), 'tarn-plugin-'))
  try {
    cpSync(source, join(staging, pluginKey), { recursive: true, filter: shipped })
    return hashPackagedPluginTree(join(staging, pluginKey))
  } finally {
    rmSync(staging, { recursive: true, force: true })
  }
}

function readIndex() {
  return JSON.parse(readFileSync(indexPath, 'utf8'))
}

export function bundleState() {
  const sourceHash = sourceTreeHash()
  const bundledHash = existsSync(target) ? hashPackagedPluginTree(target) : null
  const entry = readIndex().plugins.find((plugin) => plugin.pluginKey === pluginKey) ?? null
  return {
    sourceHash,
    bundledHash,
    indexedHash: entry?.contentHash ?? null,
    upToDate:
      bundledHash === sourceHash && entry?.contentHash === sourceHash && entry.path === pluginKey
  }
}

function bundle() {
  rmSync(target, { recursive: true, force: true })
  cpSync(source, target, { recursive: true, filter: shipped })
  const contentHash = hashPackagedPluginTree(target)
  const index = readIndex()
  const plugins = index.plugins.filter((plugin) => plugin.pluginKey !== pluginKey)
  plugins.push({ pluginKey, path: pluginKey, contentHash })
  writeFileSync(indexPath, `${JSON.stringify({ ...index, plugins }, null, 2)}\n`)
  return contentHash
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  if (process.argv.includes('--check')) {
    const state = bundleState()
    if (!state.upToDate) {
      console.error(
        `[bundle-plugin] ${pluginKey} is stale: run node tarn/scripts/bundle-plugin.mjs`,
        state
      )
      process.exit(1)
    }
    console.log(`[bundle-plugin] ${pluginKey} is up to date (${state.sourceHash})`)
  } else {
    console.log(`[bundle-plugin] bundled ${pluginKey} (${bundle()})`)
  }
}
