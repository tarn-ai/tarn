# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

Tarn is pre-code: the repo holds only planning documents. There is no build, lint or test tooling yet. When code lands (Phase 0 forks and rebrands an existing ADE), add its commands here.

- `architecture.md`: the living target-architecture reference and source of truth for product decisions, stack choices, roadmap phases and open decisions. It carries an "As of <date>" line; update it when you change the doc.
- `docs/research_notes/<topic>/`: raw research notes for one topic, one file per sub-question.
- `docs/reports/<topic>.md`: the synthesized report built from that topic's notes.
- `docs/adr/<nnnn>-<slug>.md`: architecture decision records, one decision each, with the evidence behind it.
- `docs/plans/phase-<n>.md`: the execution plan for one roadmap phase: exit requirements (the gate checklist), steps, testing and sign-off. `architecture.md` stays the source of truth; keep the plan consistent with it.

Research and reports cite sources inline as markdown links next to the claim, and flag unverified or conflicting figures rather than smoothing them over. Keep that convention.

## What is being built

A free, Apache 2.0, self-hosted, agentic-first **control plane for data work**: Databricks-style workflows (notebooks, SQL, jobs, pipelines, ML) where agents do the work and humans review and approve, on infrastructure the user already owns. Principles that constrain every design choice:

- **Control plane only.** Never host user data or compute; reach the data plane only through adapters.
- **Bring your own model.** Never resell tokens. Never reuse Claude Pro/Max logins in our own harness; Claude subscribers use the official Claude Code over ACP.
- **Guardrails live outside the model**, and all safety features stay free.

## Architecture (target, from `architecture.md`)

- **ADE** (desktop and web): fork of Orca (chosen in `docs/adr/0001-ade-base.md`), Electron + React + TypeScript, rebranded. Tarn code ships as a bundled Orca plugin. A thread = one task, with its own git worktree, an isolated data branch and a compute budget.
- **Control plane server**, split by language: a **TypeScript API server** (users, threads, agent sessions, approvals, policy; shares types with the ADE) and a **Python execution worker** (everything that touches data: adapters, sqlglot analysis, data diffs, branching). Postgres holds all metadata.
- **Agent runtime**: our bots run on Vercel AI SDK with any provider or local model; external agents (Claude Code, Codex, Gemini CLI) are hosted over ACP and call our tools over MCP. Both paths go through the same guardrails.
- **Guardrails** (core IP): every action goes classify (sqlglot) → authorize (Cedar/OPA) → estimate cost → write to the thread's data branch → human review (data diff, schema diff, lineage, cost) → apply, all audit-logged. Read-only by default; outbound sends blocked after sensitive reads.
- **Context layer**: one MCP server exposing catalog search, column lineage (OpenLineage), samples, run history, cost and team conventions.
- **Scheduler**: reuse Temporal (or DBOS); import Databricks Asset Bundles and Jobs as-is.
- **Adapters**: one contract per backend (connect with short-lived creds, execute returning Arrow, branch/merge, estimate cost, report lineage, provision compute). Prefer protocols over products: Spark Connect, ADBC.

Roadmap phases 0–4 each end at a gate; don't build later-phase pieces (e.g. data adapters in Phase 1) ahead of their gate. Unresolved choices (Temporal vs DBOS, Cedar vs OPA, Snowflake vs BigQuery) are listed under "Open decisions" in `architecture.md`; don't treat either option as settled.

## Git workflow

- Never commit to `main`. Work on a feature branch; if the current branch's PR is already merged, start a new branch from the latest `origin/main`.
- After every commit, push the branch. If the branch has no open PR, open one against `main` with `gh pr create`. If it already has one, the push updates it.
