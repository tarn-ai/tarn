import type { CommandSpec } from '../discovery/command-spec'
import { CLI_GLOBAL_FLAGS as GLOBAL_FLAGS } from '../../shared/cli/cli-argument-boundary'

export const PAIR_COMMAND_SPECS: CommandSpec[] = [
  {
    path: ['pair'],
    summary:
      'Pair a phone or another Tarn with the Tarn already running here, without restarting it',
    usage:
      'tarn pair [--mobile [--relay]] [--address <host>] [--grant-desktop-control] [--rotate] [--json]',
    allowedFlags: [
      ...GLOBAL_FLAGS,
      'mobile',
      'relay',
      'address',
      'grant-desktop-control',
      'rotate'
    ],
    notes: [
      'Asks the Tarn running for this profile (desktop app, `tarn serve`, or its service) for a pairing offer. Nothing restarts and existing clients stay connected.',
      'Without --mobile it prints an access link for another Tarn (Settings → Remote Tarn Servers → Add Server). --mobile prints a QR code and link for Tarn Mobile.',
      '--address is the host or IP the client should dial, such as a Tailscale address. Without it Tarn picks this machine’s default LAN address.',
      'The first network pairing makes a loopback-only Tarn listen on every interface, as pairing from the desktop app does. A Tarn started on a fixed address (`tarn serve --bind`, or an SSH-managed server) keeps it; on loopback, phones pair only through --relay or an --address that forwards to it.',
      'Mobile pairing is LAN-only (same network or tailnet) unless --relay is given; Relay needs this host’s Tarn signed in (`tarn auth login`).',
      'An unused offer is reused until --rotate replaces it. After Tarn restarts it can’t be printed again, so a new one is made and the earlier link keeps working until --rotate. Clients that already paired keep their access.',
      'Use `tarn pair devices` to find the device ID and `tarn pair revoke <id>` to remove access.',
      "--grant-desktop-control lets Tarn drive this machine's desktop (tarn computer) for the paired Tarn. Off, Tarn won't do it for the client; anything with a terminal here can. It applies only to an access link, not to a phone.",
      'Paired clients and phones can’t create offers through Tarn, but anything with a terminal here can. Revoking a paired client also revokes links made from terminals it opened.'
    ],
    examples: [
      'tarn pair --mobile',
      'tarn pair --mobile --address 100.64.1.20',
      'tarn pair --address 100.64.1.20',
      'tarn pair --mobile --rotate --json'
    ]
  },
  {
    path: ['pair', 'devices'],
    summary: 'List paired devices and access links on this Tarn server',
    usage: 'tarn pair devices [--json]',
    allowedFlags: [...GLOBAL_FLAGS],
    notes: ['Run as the user running Tarn on the server. A paired connection cannot manage access.']
  },
  {
    path: ['pair', 'revoke'],
    summary: 'Revoke access for a device or access link by ID',
    usage: 'tarn pair revoke <id> [--json]',
    allowedFlags: [...GLOBAL_FLAGS, 'device-id'],
    positionalArgs: ['device-id'],
    destructive: true,
    notes: [
      'Run as the user running Tarn on the server. Use an ID from `tarn pair devices`.',
      'Revocation immediately disconnects the device and revokes any links it created.'
    ]
  }
]
