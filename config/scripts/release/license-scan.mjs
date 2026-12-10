#!/usr/bin/env node
// Licence scan for Tarn builds. Fails on strong-copyleft dependencies, and on any
// dependency needing review (weak copyleft, unknown, proprietary) that isn't recorded
// in config/license-review.json. Run: node config/scripts/release/license-scan.mjs [--strict]
// --strict also fails while a review entry is still "open" (use before a release).
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const FORBIDDEN = /(^|[^L])GPL|AGPL|SSPL|EUPL|OSL-|BUSL|CC-BY-NC|CC-BY-SA/i
const NEEDS_REVIEW = /LGPL|MPL|Unknown|UNLICENSED|SEE LICENSE|Custom|Proprietary/i

const root = resolve(import.meta.dirname, '../../..')
const review = JSON.parse(
  readFileSync(resolve(root, 'config/license-review.json'), 'utf8')
).packages
const strict = process.argv.includes('--strict')

// Every pnpm project whose code ships in the desktop app: the root, and the mobile web client
// Orca's build bundles. cloud/, docs/site/ and config/audit-tools/ don't ship.
const SHIPPED_PROJECTS = ['.', 'mobile']

function listLicences(dir) {
  const raw = execFileSync(
    process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm',
    ['licenses', 'list', '--json'],
    { cwd: resolve(root, dir), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }
  )
  return JSON.parse(raw)
}

const byLicence = {}
for (const dir of SHIPPED_PROJECTS) {
  for (const [licence, packages] of Object.entries(listLicences(dir))) {
    byLicence[licence] = [...(byLicence[licence] ?? []), ...packages]
  }
}

const problems = []
const reviewed = []
let total = 0
for (const [licence, packages] of Object.entries(byLicence)) {
  for (const pkg of packages) {
    total += 1
    // "(MPL-2.0 OR Apache-2.0)": a permissive option settles it.
    const permissiveChoice = / OR /.test(licence) && /MIT|Apache|BSD|ISC/i.test(licence)
    if (FORBIDDEN.test(licence) && !permissiveChoice) {
      problems.push(`${pkg.name}: ${licence} is not allowed`)
    } else if (NEEDS_REVIEW.test(licence) && !permissiveChoice) {
      const entry =
        review[pkg.name] ??
        Object.entries(review).find(
          ([key]) => key.endsWith('*') && pkg.name.startsWith(key.slice(0, -1))
        )?.[1]
      if (!entry) {
        problems.push(`${pkg.name}: ${licence} needs a decision in config/license-review.json`)
      } else if (strict && entry.status !== 'accepted') {
        problems.push(`${pkg.name}: review is still ${entry.status}: ${entry.note}`)
      } else {
        reviewed.push(`${pkg.name} (${licence}, ${entry.status})`)
      }
    }
  }
}

console.log(`[license-scan] ${total} packages scanned`)
for (const line of reviewed) {
  console.log(`[license-scan] reviewed: ${line}`)
}
if (problems.length > 0) {
  for (const line of problems) {
    console.error(`[license-scan] ${line}`)
  }
  process.exit(1)
}
console.log('[license-scan] ok')
