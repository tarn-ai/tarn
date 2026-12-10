# Upstream watch: Orca

As of 2026-12-10. Tarn is a hard fork of Orca ([ADR 0002](adr/0002-hard-fork.md)). Orca releases are not merged; this page records the fork point and how fixes from Orca are ported.

## Fork point

| Orca tag   | Upstream commit                                                                                   | `vendor/orca` commit | Date       |
| ---------- | ------------------------------------------------------------------------------------------------- | -------------------- | ---------- |
| `v1.4.304` | [`4bc25c26e69`](https://github.com/stablyai/orca/commit/4bc25c26e6925c18d440acee96522eb1917e4468) | `a382a58f`           | 2026-12-10 |

- **Branch `vendor/orca`** holds squashed snapshots of the Orca releases Tarn was built from (`v1.4.299` for Phase 0, then `v1.4.304`). It is frozen at the fork point: `git diff vendor/orca main` shows everything Tarn has changed. Never commit to it.
- **Remote `orca`**: `https://github.com/stablyai/orca.git`, with `tagOpt = --no-tags` so Orca's tags never mix with Tarn's. Orca's per-commit history is not imported (about 4.6 GB).

## Watching Orca

Weekly, or when a security advisory appears:

1. Read the notes of Orca's stable releases since the last review ([releases](https://github.com/stablyai/orca/releases)), and its [security advisories](https://github.com/stablyai/orca/security/advisories).
2. Pick fixes worth porting: security fixes always; agent-CLI compatibility fixes (Claude Code, Codex, Gemini CLI, OpenCode) when Tarn ships that integration; other fixes only when a Tarn user hits the bug.
3. Check each picked fix against Tarn's code and port it by hand or with `git cherry-pick` from a fetched tag:

   ```bash
   TAG=v1.4.310
   git fetch --depth 50 orca "refs/tags/${TAG}:refs/orca-tags/${TAG}"
   git cherry-pick -x <upstream-commit>   # resolve against Tarn's code
   ```

4. One PR per fix, naming the upstream commit or PR. Add a row below.
5. If a port adds a network call, re-run the egress check ([ADR 0001](adr/0001-ade-base.md)).

## Reviews and ports

| Date       | Orca releases reviewed | Ported | Notes      |
| ---------- | ---------------------- | ------ | ---------- |
| 2026-12-10 | up to `v1.4.304`       | n/a    | Fork point |
