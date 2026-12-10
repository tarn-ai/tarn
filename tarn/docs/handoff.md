# Handoff: Claude sign-in compliance

As of 2026-12-10. Found during Phase 0 (after `v0.0.1` was tagged); to implement in Phase 1. Nothing here is implemented yet.

## Why

Tarn's rule ([`CLAUDE.md`](../../CLAUDE.md), [`architecture.md`](../architecture.md)): never reuse Claude Pro/Max logins in our own harness; Claude subscribers use the official Claude Code. Anthropic's terms say the same ([legal and compliance](https://code.claude.com/docs/en/legal-and-compliance)):

- third-party developers may not "collect, store, or intermediate Claude.ai credentials or session tokens", nor route requests through Free, Pro, Max or Ultra plan credentials for their users;
- apps built on the Agent SDK "should use API key authentication through Claude Console or a supported cloud provider";
- the exception: an end user signing in to the **unmodified Claude Code binary** with their own subscription.

Orca's Claude integration, which Tarn ships as is, was checked against these on 2026-12-10.

## Findings

| Area             | What Orca does                                                                                                                                                                                                                                                                                                                                                                                                             | Verdict                                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Usage meter      | Reads the Claude.ai OAuth access token (`claudeAiOauth.accessToken`) from the macOS keychain item `Claude Code-credentials` (`src/main/claude-accounts/runtime-auth/keychain.ts`, `src/main/rate-limits/providers/claude/claude-oauth-credentials.ts`) and calls `https://api.anthropic.com/api/oauth/usage` with it (`claude-oauth-usage-request.ts`, `claude-active-usage-fetch.ts`, `claude-managed-account-usage.ts`). | **Not allowed:** Orca's own code uses a Claude.ai session token.                                                   |
| Rate-limit reset | Calls `https://api.anthropic.com/api/organizations/<org>/reset_rate_limits` (`claude-reset-grants.ts`, `claude-reset-grant-client.ts`), apparently with the same token.                                                                                                                                                                                                                                                    | **Not allowed**, same reason. _Not traced in full: confirm what token and endpoint it uses._                       |
| Chat mode        | The Claude Agent SDK drives the user's installed `claude` binary, unmodified (`src/main/claude/structured/launch/claude-structured-launch-resolution.ts`, `src/main/claude/child-process/claude-agent-sdk-process-spawn.ts`). The binary signs in itself; Orca never sees the credential on this path.                                                                                                                     | **Grey area:** an app driving Claude Code on a subscription login, while Anthropic tells SDK apps to use API keys. |
| Terminal mode    | Claude Code runs as is in a terminal tab.                                                                                                                                                                                                                                                                                                                                                                                  | Fine: the case Anthropic allows.                                                                                   |
| Managed accounts | Runs the real `claude auth login` in a separate config folder per account (`src/main/claude-accounts/sign-in/`); the user switches accounts by hand. No automatic rotation around limits was found.                                                                                                                                                                                                                        | Fine.                                                                                                              |
| Auth environment | Passes through only variables the user sets (`ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `CLAUDE_CODE_OAUTH_TOKEN`, `AWS_BEARER_TOKEN_BEDROCK`; `src/main/claude-accounts/runtime-auth/environment.ts`).                                                                                                                                                                                                                  | Fine.                                                                                                              |
| Bots             | Run Claude through the SDK, behind Orca Cloud, which Tarn turns off (hook point 3).                                                                                                                                                                                                                                                                                                                                        | Off in Tarn. _Sign-in path not traced._                                                                            |

## What to build

1. **Turn off Claude usage and reset reads.** Add a build switch, `TARN_CLAUDE_OAUTH_USAGE_ENABLED`, to `src/shared/tarn/tarn-build-switches.ts`; like the others it is on only under Vitest. Gate the Claude provider in the rate-limit service on it; `service-provider-cycles.ts` already has an `isProviderUsageEnabled('claude')` path that reports a disabled snapshot. Also gate the reset-grant client. The Claude meter then shows "usage unavailable" instead of reading the keychain.
2. **Claude opens in terminal mode by default.** New Claude agent tabs default to the terminal surface. Chat mode stays available only when the launch account authenticates with an API key or a cloud provider (`ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, Bedrock or Vertex), never with a Claude.ai subscription login. Where the user picks chat with a subscription account, explain why it opens as a terminal (`receipt.detail` already carries this kind of reason).
3. **Record it.** Add each touched Orca file as a hook point in [`upstream-sync.md`](upstream-sync.md) in the same change (`check-hook-points.mjs` fails otherwise). Add a "Claude sign-in" section to [ADR 0001](adr/0001-ade-base.md) with the findings above. Decide whether to propose a generic switch upstream (e.g. "build without provider usage meters") alongside [orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501).

## Done when

- A Tarn build never reads `Claude Code-credentials` from the keychain, and makes no request to `api.anthropic.com/api/oauth/*` or `/api/organizations/*/reset_rate_limits`. Check this with an egress capture while signed in to Claude with a subscription, the way the ADR 0001 egress checks were run.
- With a subscription login, a new Claude tab opens as a terminal; with an API key, chat mode works.
- Unit tests in `tarn/tests/` cover the switch (off outside Vitest) and the surface rule; Orca's own tests still pass.
- The hook-point check passes, and `tarn/e2e/run-thread-metadata.mjs` still passes.

## Open questions

- Is the reset-grant call a paid Claude feature that Anthropic offers to third parties? If it is, decide whether to keep it behind an API-key path.
- Does Anthropic count an SDK-driven chat UI on top of the unmodified binary as "routing requests through plan credentials"? Ask Anthropic, together with the open SDK redistribution question (`tarn/license-review.json`).
