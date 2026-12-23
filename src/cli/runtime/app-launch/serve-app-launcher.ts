import { accessSync, constants } from 'node:fs'
import { delimiter, dirname, isAbsolute, join, relative } from 'node:path'
import { RuntimeClientError } from '../connection/types'
import { resolveLaunchUserDataPath } from '../profile/launch-user-data-path'
import { appImageEphemeralRootOf } from '../../../shared/desktop-distribution/appimage/appimage-ephemeral-root'

/** A remote server’s Node-based CLI cannot start a local app server. */
export function canStartOrcaServer(env: NodeJS.ProcessEnv): boolean {
  const override = env.ORCA_APP_EXECUTABLE
  return (
    (typeof override === 'string' && override.trim().length > 0) || env.ELECTRON_RUN_AS_NODE === '1'
  )
}

const NOT_AN_APP_CLI =
  "This `tarn` command isn't running from an installed Tarn app. On a host Tarn reaches over SSH, it belongs to that connection's server and can't start one of its own."

export function serverOnlyServeMessage(): string {
  return `${NOT_AN_APP_CLI} Install the Tarn app on this machine and run \`tarn serve\` from a plain login shell, or set ORCA_APP_EXECUTABLE to the Tarn app executable.`
}

function serverOnlyServiceInstallMessage(): string {
  return `Could not find the installed Tarn app's \`tarn\` command on PATH. ${NOT_AN_APP_CLI} Install the Tarn app on this machine, then run \`tarn serve service install\` from a plain login shell so the service uses the app's own profile, or pass --command <absolute path to the app's tarn>.`
}

function isVersionScopedDir(dir: string, userData: string): boolean {
  const inside = relative(userData, dir)
  return (
    inside === '' ||
    (!inside.startsWith('..') && !isAbsolute(inside)) ||
    dir.includes('orcad-artifacts') ||
    appImageEphemeralRootOf(dir) !== null
  )
}

/** PATH for a persisted service: entries tied to one Orca version or AppImage launch are gone by its next start. */
export function resolveServicePath(env: NodeJS.ProcessEnv): string {
  const userData = resolveLaunchUserDataPath(env)
  const durable = (env.PATH ?? '')
    .split(delimiter)
    .filter((dir) => isAbsolute(dir) && !isVersionScopedDir(dir, userData))
  return durable.length > 0 ? durable.join(delimiter) : '/usr/bin:/bin'
}

/** The stable launcher on PATH: a version-specific executable would vanish with the next update. */
export function resolveServiceCommand(
  explicit: string | null,
  deps: { platform: NodeJS.Platform; env: NodeJS.ProcessEnv }
): string {
  const isExecutable = (path: string): boolean => {
    try {
      accessSync(path, constants.X_OK)
      return true
    } catch {
      return false
    }
  }
  const userData = resolveLaunchUserDataPath(deps.env)
  if (explicit) {
    if (!isAbsolute(explicit) || !isExecutable(explicit)) {
      throw new RuntimeClientError(
        'invalid_argument',
        `--command must be an absolute path to an executable: ${explicit}`
      )
    }
    if (isVersionScopedDir(dirname(explicit), userData)) {
      throw new RuntimeClientError(
        'invalid_argument',
        `--command points at a launcher tied to one Tarn version, which the next update replaces: ${explicit}. Pass the installed Tarn app's \`tarn\` instead.`
      )
    }
    return explicit
  }
  for (const dir of (deps.env.PATH ?? '').split(delimiter).filter(isAbsolute)) {
    // Profile and AppImage launchers point at files that disappear with an update.
    if (!isVersionScopedDir(dir, userData) && isExecutable(join(dir, 'tarn'))) {
      return join(dir, 'tarn')
    }
  }
  throw new RuntimeClientError(
    'cli_not_found',
    canStartOrcaServer(deps.env)
      ? `Could not find the \`tarn\` command on PATH. Install it from Tarn Settings, or pass --command <absolute path>.`
      : serverOnlyServiceInstallMessage()
  )
}
