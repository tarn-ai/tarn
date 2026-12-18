# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Sensitive data: do not touch

This overrides every other instruction in this file.

- **Never read, write, reset, unlock, move or delete sensitive data**: the macOS keychain (`~/Library/Keychains`, the `security` command), passwords, tokens, API keys, `.env` files, SSH and cloud credentials, browser profiles, agent logins (`~/.claude`, `~/.codex`), or the user's real app data (`~/Library/Application Support/Tarn`, `~/.orca`).
- **Never cause it indirectly.** Don't run a command, test or app that may read or change any of these, or make the OS prompt about them. If unsure, treat it as sensitive.
- **Never launch the app (packaged or `pnpm dev`) without the user's yes for that launch.** It uses the OS keychain, and its inherited Claude usage meter reads the Claude Code login from it ([`docs/handoff.md`](docs/handoff.md)). Say what the launch will touch when asking.
- **Never launch a macOS app with `HOME` pointed at a fake or empty folder.** On 2026-12-18 that led to macOS offering to reset the user's login keychain.
- If a keychain, password or permission prompt appears, stop, close what caused it, and tell the user. Never answer it.
- If a task seems to need sensitive data, stop and ask first.

## Repository layout

The whole repository is Tarn: a hard fork of [Orca](https://github.com/stablyai/orca) (MIT) at release `v1.4.304` ([ADR 0002](docs/adr/0002-hard-fork.md)). There is no `tarn/` subfolder, plugin layer or hook-point list: change any code where the change belongs. Orca releases are not merged; to port an upstream fix, follow [`docs/upstream-watch.md`](docs/upstream-watch.md). `vendor/orca` holds the Orca tree Tarn forked from; never commit to it.

- Code conventions: [`AGENTS.md`](AGENTS.md) (inherited from Orca) applies to the whole tree.
- `docs/architecture.md`: the living target-architecture reference and source of truth for product decisions, stack choices, roadmap phases and open decisions. It carries an "As of <date>" line; update it when you change the doc.
- `docs/research_notes/<topic>/`: raw research notes for one topic, one file per sub-question.
- `docs/reports/<topic>.md`: the synthesized report built from that topic's notes.
- `docs/adr/<nnnn>-<slug>.md`: architecture decision records, one decision each, with the evidence behind it.
- `docs/plans/<name>.md`: execution plans (one per roadmap phase, `phase-<n>.md`, plus one-off plans such as `clean-fork.md`): exit requirements, steps, testing and sign-off. `docs/architecture.md` stays the source of truth; keep plans consistent with it.
- `docs/` also holds developer docs inherited from Orca. `.gitignore` ignores `docs/**` except listed paths: add a new top-level docs folder there.
- Packaging and release tooling: `config/electron-builder.config.cjs` (Tarn's app ID, names, icons), `config/scripts/release/` (packaging, licence scan, rebrand test), `config/license-review.json`.

## Commands

Needs Node 24 (Homebrew's `node@24` is keg-only: put `/opt/homebrew/opt/node@24/bin` on `PATH`), the pnpm version in `package.json` `packageManager`, and Bun from `config/.bun-version`.

```bash
pnpm install --frozen-lockfile
ORCA_BACKGROUND_LAUNCH=1 pnpm dev        # run the desktop app without stealing focus
pnpm check:changed                       # format, lint, typecheck and affected tests
pnpm test <file.test.ts> --maxWorkers=2  # one test file
```

Always launch apps and tests with `ORCA_BACKGROUND_LAUNCH=1`.

Release commands:

```bash
pnpm test config/scripts/release/rebrand.test.ts --maxWorkers=2   # rebrand check
node config/scripts/release/license-scan.mjs                      # licence scan (--strict before a release)
node config/scripts/release/package.mjs [--dist]                  # unsigned Tarn package for this OS
```

Keep exactly one built Mac app, at `release/Tarn.app` (git-ignored). After a build, move the new app there from `dist/mac-arm64/` and put the old one in the Trash; never keep several versions.

Changing a default that Orca's tests assert (endpoints, feeds, names) means updating those tests to Tarn's behaviour in the same change.

Commits need a DCO sign-off (`git commit -s`); `.github/workflows/tarn.yml` checks it.

Research and reports cite sources inline as markdown links next to the claim, and flag unverified or conflicting figures rather than smoothing them over. Keep that convention.

## What is being built

A free, Apache 2.0, self-hosted, agentic-first **control plane for data work**: Databricks-style workflows (notebooks, SQL, jobs, pipelines, ML) where agents do the work and humans review and approve, on infrastructure the user already owns. Principles that constrain every design choice:

- **Control plane only.** Never host user data or compute; reach the data plane only through adapters.
- **Bring your own model.** Never resell tokens. Never reuse Claude Pro/Max logins in our own harness; Claude subscribers use the official Claude Code over ACP.
- **Guardrails live outside the model**, and all safety features stay free.

## Architecture (target, from `docs/architecture.md`)

- **ADE** (desktop and web): hard fork of Orca (chosen in `docs/adr/0001-ade-base.md`, forked per `docs/adr/0002-hard-fork.md`), Electron + React + TypeScript, rebranded. Tarn features are built into the app's code. A thread = one task, with its own git worktree, an isolated data branch and a compute budget.
- **Control plane server**, split by language: a **TypeScript API server** (users, threads, agent sessions, approvals, policy; shares types with the ADE) and a **Python execution worker** (everything that touches data: adapters, sqlglot analysis, data diffs, branching). Postgres holds all metadata.
- **Agent runtime**: our bots run on Vercel AI SDK with any provider or local model; external agents (Claude Code, Codex, Gemini CLI) are hosted over ACP and call our tools over MCP. Both paths go through the same guardrails.
- **Guardrails** (core IP): every action goes classify (sqlglot) → authorize (Cedar/OPA) → estimate cost → write to the thread's data branch → human review (data diff, schema diff, lineage, cost) → apply, all audit-logged. Read-only by default; outbound sends blocked after sensitive reads.
- **Context layer**: one MCP server exposing catalog search, column lineage (OpenLineage), samples, run history, cost and team conventions.
- **Scheduler**: reuse Temporal (or DBOS); import Databricks Asset Bundles and Jobs as-is.
- **Adapters**: one contract per backend (connect with short-lived creds, execute returning Arrow, branch/merge, estimate cost, report lineage, provision compute). Prefer protocols over products: Spark Connect, ADBC.

Roadmap phases 0–4 each end at a gate; don't build later-phase pieces (e.g. data adapters in Phase 1) ahead of their gate. Unresolved choices (Temporal vs DBOS, Cedar vs OPA, Snowflake vs BigQuery) are listed under "Open decisions" in `docs/architecture.md`; don't treat either option as settled.

## Git workflow

- Never commit to `main`. Work on a feature branch; if the current branch's PR is already merged, start a new branch from the latest `origin/main`.
- After every commit, push the branch. If the branch has no open PR, open one against `main` with `gh pr create`. If it already has one, the push updates it.
