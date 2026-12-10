#!/usr/bin/env node
// Builds an unsigned Tarn desktop package with Orca's toolchain and Tarn's builder overlay.
//   node tarn/scripts/package.mjs           # unpacked app for this OS (fastest)
//   node tarn/scripts/package.mjs --dist    # installers for this OS (dmg/zip, nsis, AppImage/deb/rpm)
//   --arch x64|arm64                        # one architecture only (default: Orca's config)
import { execFileSync } from 'node:child_process'
import { existsSync, renameSync } from 'node:fs'

// On Windows the shell finds pnpm whether it's installed as pnpm.exe or a pnpm.cmd shim.
const pnpm = 'pnpm'
const dist = process.argv.includes('--dist')
const archIndex = process.argv.indexOf('--arch')
const arch = archIndex === -1 ? null : process.argv[archIndex + 1]
if (arch !== null && !['x64', 'arm64'].includes(arch)) {
  throw new Error(`--arch must be x64 or arm64, not ${arch}`)
}
const target = { darwin: '--mac', win32: '--win', linux: '--linux' }[process.platform]
if (!target) {
  throw new Error(`Unsupported platform: ${process.platform}`)
}

function run(args, env = {}) {
  console.log(`[tarn:package] pnpm ${args.join(' ')}`)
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
// CI runners have less memory; Orca's CI variant typechecks with less parallelism.
run(['run', process.env.CI ? 'build:desktop:ci' : 'build:desktop'])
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
    ...(arch ? [`--${arch}`] : []),
    ...(dist ? [] : ['--dir']),
    '--publish',
    'never'
  ],
  // Unsigned builds: skip code signing even if a signing identity is on this machine.
  { CSC_IDENTITY_AUTO_DISCOVERY: 'false', ...(arch ? { TARN_MAC_ARCH: arch } : {}) }
)

// Orca's build insists on its own AppImage names (see tarn/build/electron-builder.config.cjs).
if (dist && process.platform === 'linux') {
  for (const [from, to] of [
    ['orca-linux.AppImage', 'tarn-linux-x64.AppImage'],
    ['orca-linux-arm64.AppImage', 'tarn-linux-arm64.AppImage']
  ]) {
    if (existsSync(`dist/${from}`)) {
      renameSync(`dist/${from}`, `dist/${to}`)
      console.log(`[tarn:package] dist/${from} -> dist/${to}`)
    }
  }
}
