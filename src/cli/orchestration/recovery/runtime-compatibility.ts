import { basename } from 'node:path'
import { RuntimeClientError } from '../../runtime/connection/types'

// A packaged launcher and a shared tool process publish ORCA_CLI_COMMAND as their executable's path.
function compatibilityCommand(raw: string | undefined): 'tarn' | 'tarn-dev' | undefined {
  const name = basename((raw ?? '').trim().replaceAll('\\', '/'))
    .replace(/\.(exe|cmd)$/i, '')
    .toLowerCase()
  return name === 'tarn' || name === 'tarn-dev' ? name : undefined
}

export function resolveCompatibilityCliCommand(): 'tarn' | 'tarn-dev' {
  return compatibilityCommand(process.env.ORCA_CLI_COMMAND) ?? 'tarn'
}

export function resolvePackagedWindowsCompatibilityCommand(): 'tarn' | undefined {
  if (process.env.ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER !== '1') {
    return undefined
  }
  const command = compatibilityCommand(process.env.ORCA_CLI_COMMAND)
  if (command === 'tarn') {
    return command
  }
  throw new RuntimeClientError(
    'invalid_argument',
    'The packaged Tarn launcher did not provide a valid resume command. No question was created.'
  )
}

export async function flushOrchestrationStdout(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    process.stdout.write('', (error) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })
}

export function isDevCliInvocation(): boolean {
  return (
    process.env.ORCA_DEV_CLI_INVOCATION === '1' ||
    (process.env.ORCA_USER_DATA_PATH?.includes('tarn-dev') ?? false)
  )
}

// Orca terminals advertise their shim via ORCA_CLI_COMMAND; dev launchers are `tarn-dev`.
export function resolveInvokedCliCommand(): string {
  if (process.platform !== 'linux') {
    return 'tarn'
  }
  const configured = process.env.ORCA_CLI_COMMAND?.trim()
  if (configured) {
    return basename(configured)
  }
  return isDevCliInvocation() ? 'tarn-dev' : 'tarn'
}
