#!/usr/bin/env node
// Builds an unsigned Tarn desktop package with Orca's toolchain and Tarn's builder overlay.
//   node tarn/scripts/package.mjs           # unpacked app for this OS (fastest)
//   node tarn/scripts/package.mjs --dist    # installers for this OS (dmg/zip, nsis, AppImage/deb/rpm)
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const dist = process.argv.includes('--dist')
const target = { darwin: '--mac', win32: '--win', linux: '--linux' }[process.platform]
if (!target) {
  throw new Error(`Unsupported platform: ${process.platform}`)
}

function run(args, env = {}) {
  console.log(`[tarn:package] pnpm ${args.join(' ')}`)
  // Node refuses to spawn Windows .cmd shims without a shell.
  execFileSync(pnpm, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32'
  })
}

if (!existsSync('mobile/node_modules')) {
  // Orca's desktop build bundles its mobile web client, which has its own lockfile.
  run(['-C', 'mobile', 'install', '--frozen-lockfile'])
}
run(['run', 'build:desktop'])
if (process.platform === 'darwin') {
  // Orca's mac build bundles universal Swift helpers (menu bar, computer use). Command Line Tools
  // can't link their x86_64 half, so use Xcode when it's installed but not selected.
  const xcode = '/Applications/Xcode.app/Contents/Developer'
  const selected = execFileSync('xcode-select', ['-p'], { encoding: 'utf8' }).trim()
  const useXcode = selected.includes('CommandLineTools') && existsSync(xcode)
  run(['run', 'build:native'], useXcode ? { DEVELOPER_DIR: xcode } : {})
}
run(['run', 'ensure:electron-runtime'])
run(
  [
    'exec',
    'electron-builder',
    '--config',
    'tarn/build/electron-builder.config.cjs',
    target,
    ...(dist ? [] : ['--dir']),
    '--publish',
    'never'
  ],
  // Unsigned builds: skip code signing even if a signing identity is on this machine.
  { CSC_IDENTITY_AUTO_DISCOVERY: 'false' }
)
