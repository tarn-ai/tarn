import type { CommandSpec } from '../discovery/command-spec'
import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'

// Separate from `tarn account` (agent accounts): this is the host's own Orca account.
export const AUTH_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['auth', 'login'],
    summary: "Sign this host's Tarn in to your Tarn account",
    usage: 'tarn auth login [--org <id|name>] [--switch] [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'org', 'switch'],
    notes: [
      'Prints a link to open in any browser, and a code. Sign in there, check the page shows the same code, and approve; nothing is pasted back.',
      'The running Tarn on this host keeps the sign-in; this command never writes it. Start Tarn on this host first.',
      '--switch replaces an account that is already signed in. --org picks the organization when you belong to more than one.'
    ],
    examples: ['tarn auth login', 'tarn auth login --org Acme', 'tarn auth login --switch']
  },
  {
    path: ['auth', 'status'],
    summary: "Show which Tarn account this host's Tarn is signed in to",
    usage: 'tarn auth status [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Exits 0 when signed in and 1 otherwise.'],
    examples: ['tarn auth status']
  },
  {
    path: ['auth', 'logout'],
    summary: "Sign this host's Tarn out of its Tarn account",
    usage: 'tarn auth logout [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    examples: ['tarn auth logout']
  }
]
