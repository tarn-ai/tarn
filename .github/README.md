# Tarn

Tarn is a free, self-hosted, agentic-first control plane for data work: notebooks, SQL, jobs, pipelines and ML, where agents do the work and people review and approve it, on infrastructure you already own.

> **Tarn is an unofficial fork of [Orca](https://github.com/stablyai/orca)**, the MIT-licensed agentic IDE by Stably AI. It is not affiliated with or endorsed by the Orca project. Bugs in Tarn belong here, not in Orca's tracker.

**Status: Phase 0 (foundations).** The desktop app is Orca, rebranded, plus a bundled Tarn plugin. Nothing here is ready for real data yet. See the [architecture](../tarn/architecture.md) and the [Phase 0 plan](../tarn/docs/plans/phase-0.md).

## How this repo is laid out

- `tarn/` holds everything Tarn owns: architecture, decisions (ADRs), plans, the bundled plugin and Tarn's tests.
- Everything else is Orca's code, merged from Orca releases. Tarn changes it only at the hook points listed in [`tarn/docs/upstream-sync.md`](../tarn/docs/upstream-sync.md).

## Build and run

Needs Node 24, the pnpm version in `package.json` (`packageManager`) and Bun from `config/.bun-version`.

```bash
pnpm install --frozen-lockfile
pnpm dev                            # run the desktop app in development
node tarn/scripts/package.mjs       # unsigned, unpacked app for this OS
node tarn/scripts/package.mjs --dist  # unsigned installers for this OS
```

Tarn builds don't contact Orca's services: the updater, Orca Cloud sign-in (and the bots, relay, sharing and push behind it), Orca's plugin catalogs and in-app feedback are off. Telemetry and crash uploads are off as in any non-official Orca build.

## Licence

Tarn's own code is Apache 2.0. Orca's code keeps its MIT licence; see `NOTICE`.
