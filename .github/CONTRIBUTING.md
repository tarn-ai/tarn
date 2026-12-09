# Contributing to Tarn

Thanks for helping. Tarn is an unofficial fork of [Orca](https://github.com/stablyai/orca); please read this before opening a pull request.

Found a security vulnerability? Don't open a public issue or PR; report it privately as described in [`SECURITY.md`](SECURITY.md).

## Licence and sign-off (DCO)

- Tarn's own code is [Apache 2.0](../LICENSE). Orca's code keeps its MIT licence ([`NOTICE`](../NOTICE)).
- **No relicensing.** Tarn will stay Apache 2.0. There is no CLA: you keep the copyright to your contribution, so nobody can later relicense the project without every contributor's consent.
- Every commit must carry a [Developer Certificate of Origin](https://developercertificate.org/) sign-off, certifying you have the right to submit it under the project's licence. Add it with `git commit -s`, which appends:

  ```
  Signed-off-by: Your Name <you@example.com>
  ```

  CI rejects pull requests with unsigned commits. To fix a branch: `git rebase --signoff main`, then force-push.

## Where your change goes

- **Tarn's code** lives in `tarn/` (plus a few Tarn-owned files listed in [`tarn/docs/upstream-sync.md`](../tarn/docs/upstream-sync.md)). Most changes belong here, usually in the bundled plugin.
- **Orca's code** is everything else. Change it only at a hook point: the smallest edit that lets Tarn's code plug in, listed in `tarn/docs/upstream-sync.md` in the same PR. Bug fixes that aren't Tarn-specific should go to [Orca](https://github.com/stablyai/orca) first; we pick them up on the next sync.
- Orca's code follows Orca's conventions in [`AGENTS.md`](../AGENTS.md).
- Product and architecture decisions are in [`tarn/architecture.md`](../tarn/architecture.md) and [`tarn/docs/adr/`](../tarn/docs/adr/). Bigger changes start with an issue or ADR.

## Setup and checks

Node 24, the pnpm version in `package.json` (`packageManager`) and Bun from `config/.bun-version`. `pnpm install` compiles native modules, so you need a C++ toolchain and Python 3.

```bash
pnpm install --frozen-lockfile
pnpm -C mobile install --frozen-lockfile   # Orca's build bundles its mobile web client
pnpm dev                                   # run the app
pnpm check:changed                         # format, lint, typecheck, affected tests
node tarn/scripts/license-scan.mjs         # licence scan
```

## Pull requests

- Branch from `main`; one change per PR; describe what it does and how you checked it.
- Add or update tests: Tarn's live in `tarn/tests/` and run with Orca's unit suite.
- Don't edit `vendor/orca`; it only ever holds Orca releases.
