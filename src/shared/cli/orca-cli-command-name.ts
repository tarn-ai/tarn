export function getOrcaCliCommandNameForPlatform(platform: NodeJS.Platform): string {
  return platform === 'win32' ? 'tarn.cmd' : 'tarn'
}
