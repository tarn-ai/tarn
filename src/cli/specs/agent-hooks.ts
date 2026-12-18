import type { CommandSpec } from '../discovery/command-spec'
import { LOCAL_COMMAND_FLAGS } from '../arguments/args'

export const AGENT_HOOK_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['agent', 'hooks', 'prepare-codex'],
    summary: "Prepare a WSL pane's Tarn-managed Codex home before a shell launch",
    usage: 'tarn agent hooks prepare-codex',
    allowedFlags: [...LOCAL_COMMAND_FLAGS]
  },
  {
    path: ['agent', 'hooks', 'status'],
    summary: 'Show whether Tarn-managed agent status hooks are enabled',
    usage: 'tarn agent hooks status [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS],
    examples: ['tarn agent hooks status', 'tarn agent hooks status --json']
  },
  {
    path: ['agent', 'hooks', 'off'],
    summary: 'Disable Tarn-managed agent status hooks and remove local hook entries',
    usage: 'tarn agent hooks off [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS],
    examples: ['tarn agent hooks off']
  },
  {
    path: ['agent', 'hooks', 'on'],
    summary: 'Enable Tarn-managed agent status hooks',
    usage: 'tarn agent hooks on [--json]',
    allowedFlags: [...LOCAL_COMMAND_FLAGS],
    examples: ['tarn agent hooks on']
  }
]
