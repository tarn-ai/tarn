# Tarn

Tarn is a free, self-hosted, agentic-first control plane for data work: notebooks, SQL, jobs, pipelines and ML, where agents do the work and people review and approve it, on infrastructure you already own.

> **Tarn is an unofficial fork of [Orca](https://github.com/stablyai/orca)**, the MIT-licensed agentic IDE by Stably AI. It is not affiliated with or endorsed by the Orca project. Bugs in Tarn belong here, not in Orca's tracker.

**Status: Phase 0 done; Phase 1 (agentic ADE) next.** The desktop app is a hard fork of Orca `v1.4.304`, rebranded, with Orca's hosted services turned off. Nothing here is ready for real data yet. See the [architecture](docs/architecture.md), [ADR 0002](docs/adr/0002-hard-fork.md) on the fork, and the [clean-fork plan](docs/plans/clean-fork.md).

## How this repo is laid out

The whole repository is Tarn. It started from Orca's `v1.4.304` release tree; Orca releases are not merged after that, and fixes are ported by hand ([`docs/upstream-watch.md`](docs/upstream-watch.md)).

- `src/`: the desktop app (Electron main, renderer, shared code, CLI).
- `docs/`: Tarn's architecture, decisions (`docs/adr/`), plans, research and reports, alongside the developer docs inherited from Orca.
- `config/`: build, lint, test and packaging configuration and scripts.

## Build and run

Needs Node 24, the pnpm version in `package.json` (`packageManager`) and Bun from `config/.bun-version`.

```bash
pnpm install --frozen-lockfile
pnpm -C mobile install --frozen-lockfile        # needed to build: the desktop build bundles the mobile web client
pnpm dev                                        # run the desktop app in development
node config/scripts/release/package.mjs         # unsigned, unpacked app for this OS
node config/scripts/release/package.mjs --dist  # unsigned installers for this OS
```

Tarn builds don't contact Orca's services: there is no update feed, no default cloud sign-in (so the bots, relay, sharing and push behind it are off), Orca's plugin catalogs aren't loaded and in-app feedback isn't sent. Telemetry and crash uploads are off as in any non-official Orca build.

## Licence

Tarn's own code is Apache 2.0. Orca's code keeps its MIT licence; see `NOTICE`.
