# ADR 0002: Hard fork of Orca instead of a plugin layer

As of 2026-12-10. Status: **Accepted**. Supersedes the upstream stance in [ADR 0001](0001-ade-base.md) (the choice of Orca as the base stands). Plan: [`plans/clean-fork.md`](../plans/clean-fork.md).

## Decision

Tarn is a hard fork of [Orca](https://github.com/stablyai/orca) at stable release [`v1.4.304`](https://github.com/stablyai/orca/releases/tag/v1.4.304) (upstream commit [`4bc25c26e69`](https://github.com/stablyai/orca/commit/4bc25c26e6925c18d440acee96522eb1917e4468)). The whole repository is Tarn: there is no `tarn/` subfolder, no bundled Tarn plugin, no hook-point list and no build switches. Tarn's features go into the app's own code. Orca releases are not merged after the fork point; fixes we want are ported by hand ([`upstream-watch.md`](../upstream-watch.md)).

## Context

Phase 0 ([plan](../plans/phase-0.md)) kept Orca's tree untouched and put all Tarn code in one bundled Orca plugin, with 15 hook points for everything the plugin API couldn't reach. It met its gate (`v0.0.1`), and showed the costs of that model:

- **The product has to fit an alpha plugin API.** Threads, notebooks, SQL, review and approvals are the product, not add-ons. Each gap in the plugin API became a hook point or an upstream proposal ([orca#62497](https://github.com/stablyai/orca/issues/62497)–[orca#62501](https://github.com/stablyai/orca/issues/62501)) with no guarantee of landing.
- **The plugin is second-class.** It runs in a separate worker with its own storage and asks the user to approve its access, unlike the app's own features.
- **Rebrand and phone-home removal stayed partial.** Each further change cost another hook point, so the CLI name, `orca://` scheme, executable names, bundle-ID lookups and about 1,800 UI strings were deferred.
- **Merging upstream is the main benefit, and it shrinks as Tarn diverges.** Orca ships a stable release about daily ([ADR 0001](0001-ade-base.md)); once Tarn edits the app's core views and workspace model, most merges would conflict anyway.

## Options considered

| Option                                                  | For                                                        | Against                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Keep the plugin layer (Phase 0)                         | Cheap upstream merges; Orca's fixes arrive for free        | Product bounded by Orca's plugin API; growing hook-point list; partial rebrand              |
| Soft fork: edit freely, keep merging Orca release tags  | Still gets upstream fixes                                  | Every merge becomes a large conflict resolution once core views change; slows all Tarn work |
| **Hard fork: edit freely, port selected fixes by hand** | No API ceiling; one codebase; complete rebrand is possible | Upstream fixes stop arriving automatically; Tarn owns all of Orca's code                    |

## Consequences

- Tarn maintains everything it inherited. Unneeded Orca features (mobile client, Orca Cloud, bots, hosted sharing) should be deleted rather than carried, once nothing in the desktop build depends on them.
- Security and agent-CLI fixes from Orca are reviewed and ported on a schedule ([`upstream-watch.md`](../upstream-watch.md)).
- Orca's MIT licence still applies to the code we started from: `NOTICE` keeps it, and packaged builds ship it.
- The Phase 0 plugin (thread metadata, Data panel, worker seam) is retired; its features return as native code in Phase 1. It remains in history at [`v0.0.1`](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1).
- The upstream proposals filed in Phase 0 are withdrawn, since Tarn no longer needs them.
- Orca's coding conventions ([`AGENTS.md`](../../AGENTS.md)) are now Tarn's for the whole tree.
