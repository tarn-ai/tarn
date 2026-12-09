#!/usr/bin/env node
// Fails if a file outside tarn/ differs from Orca's release (the vendor/orca branch) without
// being listed in tarn/docs/upstream-sync.md as a hook point or Tarn-owned file.
//   node tarn/scripts/check-hook-points.mjs [<orca-ref>]   (default: vendor/orca, then origin/vendor/orca)
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { basename, extname, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '../..')
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

function orcaRef() {
  for (const ref of [process.argv[2], 'vendor/orca', 'origin/vendor/orca'].filter(Boolean)) {
    try {
      git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`)
      return ref
    } catch {}
  }
  throw new Error('No vendor/orca ref: run git fetch origin vendor/orca')
}

const ref = orcaRef()
const doc = readFileSync(resolve(root, 'tarn/docs/upstream-sync.md'), 'utf8')
// Listed as a full path, as a folder (`dir/`), or as a stem inside a `{a,b}.ts` group.
const isListed = (path) =>
  doc.includes(`\`${path}\``) ||
  doc.includes(`${path}\``) ||
  path
    .split('/')
    .slice(0, -1)
    .some((_, i, parts) => doc.includes(`\`${parts.slice(0, i + 1).join('/')}/\``)) ||
  new RegExp(`[{,/]${basename(path, extname(path))}[,}]`).test(doc)

const changed = git('diff', '--name-only', ref, 'HEAD', '--', '.', ':!tarn', ':!CLAUDE.md')
  .split('\n')
  .filter(Boolean)
const unlisted = changed.filter((path) => !isListed(path))
console.log(`[hook-points] ${changed.length} files differ from ${ref} outside tarn/`)
if (unlisted.length > 0) {
  for (const path of unlisted) {
    console.error(`[hook-points] not listed in tarn/docs/upstream-sync.md: ${path}`)
  }
  process.exit(1)
}
console.log('[hook-points] every change is a listed hook point or Tarn-owned file')
