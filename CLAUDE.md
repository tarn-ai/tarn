# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository layout

This repo is a fork of [Orca](https://github.com/stablyai/orca) (MIT) plus Tarn's own files. Phase 0 is in progress ([plan](tarn/docs/plans/phase-0.md)).

- **Everything outside `tarn/` and this file is Orca's code**, taken from release tags through the `vendor/orca` branch. Don't edit it except at a hook point listed in [`tarn/docs/upstream-sync.md`](tarn/docs/upstream-sync.md); add the row there in the same change. Prefer overlays and the plugin API over edits. Upstream code follows Orca's [`AGENTS.md`](AGENTS.md) and `.github/CONTRIBUTING.md`.
- **`tarn/`** holds everything Tarn owns:
  - `tarn/architecture.md`: the living target-architecture reference and source of truth for product decisions, stack choices, roadmap phases and open decisions. It carries an "As of <date>" line; update it when you change the doc.
  - `tarn/docs/research_notes/<topic>/`: raw research notes for one topic, one file per sub-question.
  - `tarn/docs/reports/<topic>.md`: the synthesized report built from that topic's notes.
  - `tarn/docs/adr/<nnnn>-<slug>.md`: architecture decision records, one decision each, with the evidence behind it.
  - `tarn/docs/plans/phase-<n>.md`: the execution plan for one roadmap phase: exit requirements (the gate checklist), steps, testing and sign-off. `tarn/architecture.md` stays the source of truth; keep the plan consistent with it.
  - `tarn/docs/upstream-sync.md`: how to take an Orca release, and the hook-point list.
  - `tarn/plugin/`: the bundled Tarn plugin (`tarn-ai.tarn`). `tarn/tests/`: Tarn's unit tests. `tarn/e2e/`: the e2e runner. `tarn/scripts/`, `tarn/build/`: packaging, bundling, licence scan, builder overlay.
  - `tarn/docs/upstream-proposals.md`: drafts of the Orca issues that would retire hook points. Filing one posts publicly, so ask first.
- Tarn-owned files outside `tarn/` (`src/shared/tarn/`, `.github/README.md`, `NOTICE`, `.github/workflows/tarn.yml`) are listed in `upstream-sync.md`.

## Commands (Orca's toolchain)

Needs Node 24 (Homebrew's `node@24` is keg-only: put `/opt/homebrew/opt/node@24/bin` on `PATH`), the pnpm version in `package.json` `packageManager`, and Bun from `config/.bun-version`.

```bash
pnpm install --frozen-lockfile
ORCA_BACKGROUND_LAUNCH=1 pnpm dev        # run the desktop app without stealing focus
pnpm check:changed                       # format, lint, typecheck and affected tests
pnpm test <file.test.ts> --maxWorkers=2  # one test file
```

Always launch apps and tests with `ORCA_BACKGROUND_LAUNCH=1`.

Tarn commands:

```bash
node tarn/scripts/bundle-plugin.mjs        # after any change in tarn/plugin/: refresh the bundled copy (hook point 13)
pnpm test tarn/tests --maxWorkers=2        # Tarn's unit tests (also run in Orca's unit shards)
node tarn/e2e/run-thread-metadata.mjs      # e2e: real dev app, throwaway profile (needs a desktop session)
node config/scripts/development/launch/orca-dev.mjs plugin check tarn/plugin   # validate manifest, render the panel
node tarn/scripts/license-scan.mjs         # licence scan (--strict before a release)
node tarn/scripts/package.mjs [--dist]     # unsigned Tarn package for this OS
```

Commits need a DCO sign-off (`git commit -s`); `.github/workflows/tarn.yml` checks it.

Research and reports cite sources inline as markdown links next to the claim, and flag unverified or conflicting figures rather than smoothing them over. Keep that convention.

## What is being built

A free, Apache 2.0, self-hosted, agentic-first **control plane for data work**: Databricks-style workflows (notebooks, SQL, jobs, pipelines, ML) where agents do the work and humans review and approve, on infrastructure the user already owns. Principles that constrain every design choice:

- **Control plane only.** Never host user data or compute; reach the data plane only through adapters.
- **Bring your own model.** Never resell tokens. Never reuse Claude Pro/Max logins in our own harness; Claude subscribers use the official Claude Code over ACP.
- **Guardrails live outside the model**, and all safety features stay free.

## Architecture (target, from `tarn/architecture.md`)

- **ADE** (desktop and web): fork of Orca (chosen in `tarn/docs/adr/0001-ade-base.md`), Electron + React + TypeScript, rebranded. Tarn code ships as a bundled Orca plugin. A thread = one task, with its own git worktree, an isolated data branch and a compute budget.
- **Control plane server**, split by language: a **TypeScript API server** (users, threads, agent sessions, approvals, policy; shares types with the ADE) and a **Python execution worker** (everything that touches data: adapters, sqlglot analysis, data diffs, branching). Postgres holds all metadata.
- **Agent runtime**: our bots run on Vercel AI SDK with any provider or local model; external agents (Claude Code, Codex, Gemini CLI) are hosted over ACP and call our tools over MCP. Both paths go through the same guardrails.
- **Guardrails** (core IP): every action goes classify (sqlglot) → authorize (Cedar/OPA) → estimate cost → write to the thread's data branch → human review (data diff, schema diff, lineage, cost) → apply, all audit-logged. Read-only by default; outbound sends blocked after sensitive reads.
- **Context layer**: one MCP server exposing catalog search, column lineage (OpenLineage), samples, run history, cost and team conventions.
- **Scheduler**: reuse Temporal (or DBOS); import Databricks Asset Bundles and Jobs as-is.
- **Adapters**: one contract per backend (connect with short-lived creds, execute returning Arrow, branch/merge, estimate cost, report lineage, provision compute). Prefer protocols over products: Spark Connect, ADBC.

Roadmap phases 0–4 each end at a gate; don't build later-phase pieces (e.g. data adapters in Phase 1) ahead of their gate. Unresolved choices (Temporal vs DBOS, Cedar vs OPA, Snowflake vs BigQuery) are listed under "Open decisions" in `tarn/architecture.md`; don't treat either option as settled.

## Git workflow

- Never commit to `main`. Work on a feature branch; if the current branch's PR is already merged, start a new branch from the latest `origin/main`.
- After every commit, push the branch. If the branch has no open PR, open one against `main` with `gh pr create`. If it already has one, the push updates it.
