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

- The whole repository is Tarn, a hard fork of Orca `v1.4.304` ([ADR 0002](../docs/adr/0002-hard-fork.md)). Change the code where the change belongs; there is no plugin layer or hook-point list.
- Code follows the conventions in [`AGENTS.md`](../AGENTS.md), inherited from Orca.
- Product and architecture decisions are in [`docs/architecture.md`](../docs/architecture.md) and [`docs/adr/`](../docs/adr/). Bigger changes start with an issue or ADR.
- Porting a fix from Orca? Follow [`docs/upstream-watch.md`](../docs/upstream-watch.md) and name the upstream commit.

## Setup and checks

Node 24, the pnpm version in `package.json` (`packageManager`) and Bun from `config/.bun-version`. `pnpm install` compiles native modules, so you need a C++ toolchain and Python 3.

```bash
pnpm install --frozen-lockfile
pnpm -C mobile install --frozen-lockfile   # the desktop build bundles the mobile web client
pnpm dev                                   # run the app
pnpm check:changed                         # format, lint, typecheck, affected tests
node config/scripts/release/license-scan.mjs   # licence scan
```

## Pull requests

- Branch from `main`; one change per PR; describe what it does and how you checked it.
- Add or update tests next to the code you change; `pnpm check:changed` runs the affected ones.
- Don't edit `vendor/orca`; it holds the Orca release Tarn forked from.
