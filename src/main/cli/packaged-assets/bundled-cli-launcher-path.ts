import { join } from 'node:path'

export const CLI_COMMAND_NAME = 'tarn'

// Keep path-only callers independent of cli-installer's Electron dependency.
export function getBundledLauncherPath(
  platform: NodeJS.Platform,
  resourcesPath: string
): string | null {
  if (platform === 'darwin') {
    return join(resourcesPath, 'bin', CLI_COMMAND_NAME)
  }
  if (platform === 'linux') {
    return join(resourcesPath, 'bin', CLI_COMMAND_NAME)
  }
  if (platform === 'win32') {
    return join(resourcesPath, 'bin', 'tarn.exe')
  }
  return null
}
