export const DEFAULT_MAC_COMMAND_PATH = '/usr/local/bin/tarn'
export const DEV_COMMAND_NAME = 'tarn-dev'
export const DEV_LAUNCHER_DIR = ['cli', 'bin'] as const
// Cold PowerShell start plus the WM_SETTINGCHANGE broadcast exceeded 5 s on low-spec machines.
export const WINDOWS_PATH_WRITE_TIMEOUT_MS = 15_000
