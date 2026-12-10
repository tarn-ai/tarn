# Agentic Development Environments (ADEs): Orca / T3 Code category as UX and architecture references for a data-platform ADE

Scope note: research done 2026-12-07 with about 15 search/fetch calls. GitHub star counts change quickly and sometimes conflict between sources; conflicts are flagged. Several sources are secondary blogs, and some are run by competitors. Treat those as lower confidence.

## What are Orca and T3 Code exactly (maker, license, agents/models wrapped)?

### Takeaway

"Orca" here is **stablyai/orca** (YC-tagged, MIT), an Electron/TypeScript desktop+mobile app. It runs any terminal CLI agent in parallel git worktrees. **T3 Code** (pingdotgg/t3code, MIT code, trademark reserved by T3 Tools, Inc.) is Theo's "open-source control plane for coding agents". It is a local server that wraps agent CLIs and also speaks ACP, and it serves desktop, web and mobile clients. Both are "bring your own subscription" shells around existing agent CLIs, not new agents.

### Cited Findings

**Orca (stablyai/orca)**

- Self-description: run "a fleet of bots with your own subscription". Desktop on macOS, Windows and Linux, plus iOS/Android mobile apps and a remote runtime. — [GitHub stablyai/orca](https://github.com/stablyai/orca)
- License MIT. The repo carries a `yc-backed` topic tag. Repo files (`electron.vite.config.ts`, `tsconfig.json`) indicate Electron + TypeScript. No funding amounts are disclosed. Windows code signing is sponsored by SignPath.io. — [GitHub stablyai/orca](https://github.com/stablyai/orca)
- Supported agents: Claude Code, Codex, Grok, Cursor, GitHub Copilot, OpenCode, Amp, Devin, Goose, Qwen Code, Kiro and others. It claims compatibility with any CLI agent ("if an agent runs in your terminal, it will run in Orca"). — [GitHub stablyai/orca](https://github.com/stablyai/orca); [search summary of README](https://github.com/stablyai/orca)
- Features:
  - Parallel worktrees, including fanning one prompt out to several agents and merging the winner.
  - Line-level diff comments that are sent back to the agent.
  - Remote/SSH/cloud-VM agents that keep running while the laptop sleeps, with auto-reconnect and port forwarding.
  - Mobile notifications and replies.
  - Built-in browser with a "Design Mode" that copies an element's HTML, styles and selector into chat.
  - Commit/PR drafting, and GitHub and Linear task import.
  - A coordinator agent that splits work across workers.
  - "Orca Bots" triggered from Slack, Linear or GitHub.

  — [GitHub stablyai/orca](https://github.com/stablyai/orca)

- Star count conflict: the repo page fetched today showed about 164k stars and 10.5k forks; a search-indexed snippet said about 15.5k. Use the live repo figure with caution. — [GitHub stablyai/orca](https://github.com/stablyai/orca)
- Disambiguation: many forks/mirrors named "orca" exist (for example NickRisky/orca_ade and D1DX/orca). stablyai/orca is the original. — [search results](https://github.com/NickRisky/orca_ade)

**T3 Code (pingdotgg/t3code)**

- Tagline: "The open-source control plane for coding agents". Desktop, web and iOS/Android clients share one server. Remote access works over LAN, Tailscale, or "T3 Connect". — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code)
- License: MIT for the code. The T3 Tools, Inc. trademarks and the T3 Code name and logos are excluded, so forks must rebrand and state they are unofficial. — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code)
- Agents: Claude Code, Codex, OpenCode, Grok Build, Antigravity, Kiro, Pi, Muse Code, fx, and "any ACP agent". The AGENTS.md also lists Cursor. — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code); [AGENTS.md](https://raw.githubusercontent.com/pingdotgg/t3code/main/AGENTS.md)
- Auth model: it does not resell tokens. You sign in through each agent's own CLI (`claude auth login`, `codex login`). AGENTS.md positions it as a "bring-your-own-subscription" alternative to Claude Desktop, Codex App, Cursor Glass and Conductor. — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code); [AGENTS.md](https://raw.githubusercontent.com/pingdotgg/t3code/main/AGENTS.md)
- Features:
  - Switch models mid-thread and hand off between agents.
  - Permission modes.
  - Per-thread git worktrees, diff review, and one-click commit/push/PR.
  - MCP support.
  - Performance focus: dropped frames are treated as bugs.

  — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code)

- Architecture: a pnpm monorepo (`apps`, `packages`, `native`) using Vite, TypeScript and oxlint, with a `.cargo` dir (some Rust) and `tsconfig.effect.json` (Effect-TS likely). — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code). A third-party deep dive describes a Node WebSocket server that wraps provider CLIs and serves web, desktop and mobile clients, with an Electron desktop app. — [flaviocopes deep dive](https://flaviocopes.com/t3-code.md); [Better Stack guide](https://betterstack.com/community/guides/ai/t3-code/)
- Adoption:
  - Today the repo showed about 92.6k stars, 15.9k forks and about 1.6k open issues. — [GitHub](https://github.com/pingdotgg/t3code)
  - A secondary source reported 20k stars on 2026-08-27, which implies very fast growth. Verify both figures. — [search result summary](https://betterstack.com/community/guides/ai/t3-code/)
  - An earlier review labeled it Alpha. — [Better Stack](https://betterstack.com/community/guides/ai/t3-code/)
- Contribution policy: review capacity is limited, small fixes are preferred, and features need an approved discussion first. — [GitHub](https://github.com/pingdotgg/t3code)

### Inferences

- Both projects treat agent CLIs as interchangeable "engines" and compete on orchestration UX: parallelism, review, notifications, remote/mobile. That is the layer a data-platform ADE would own.
- T3 Code's split of server/daemon from thin clients (desktop, web, mobile) is the most transferable architecture. Agents keep running next to the code and data, and any client can attach.
- Orca's "any CLI in a PTY" approach is maximally compatible but gives less structured events. T3 Code's ACP/SDK approach gives structured tool calls, diffs and permissions.

### Gaps

- Business model for either project is undocumented. T3 Connect may be a paid relay, but that is unconfirmed. Orca's YC backing and any funding amount are unverified beyond a repo tag.
- The exact T3 Code server framework (Effect? Bun vs Node?) could not be confirmed from the primary repo page.
- Star counts conflict between sources (see above).

## Comparable apps: how do they handle parallel agents, worktrees, sandboxes, diff review, approvals, context, MCP?

### Takeaway

By 2026 the category had converged: **one thread per task, one git worktree per thread, an inline diff review loop, and notifications**. First parties (OpenAI Codex app, Claude Code desktop) absorbed the core pattern. Third-party orchestrators either consolidated (Meta acquired Conductor) or wound down (Vibe Kanban is sunsetting). Remaining differentiation is in remote/cloud runtimes, mobile, automations and multi-agent orchestration.

### Cited Findings

- **Conductor** (Mac): runs Claude Code, Codex, Cursor and OpenCode agents in parallel, each in its own git worktree and branch.
  - Funding: a $22M Series A was announced 2026-03-30. One source names Spark Capital and Matrix as leads, plus YC (single source).
  - Pricing: the Mac app was free. A $50/mo Pro tier added cloud sandboxes, multiplayer and an iPhone app.

  — [continuumcode guide](https://continuumcode.ai/guides/what-is-conductor/); [aiignitions review](https://www.aiignitions.com/conductor-review); [rywalker research](https://rywalker.com/research/conductor)

- **Conductor joining Meta** was announced 2026-11-04. Conductor Cloud went read-only on Nov 13 and shuts down Nov 20. The local Mac app gets model additions and critical fixes until early 2027. These are secondary sources; confirm with a primary announcement. — [freakyjolly](https://freakyjolly.com/meta-acquires-conductor-parallel-coding-agents/); [note.com](https://note.com/e_ai/n/nea4bd547d6ca?hl=en)
- Commentary: Claude Code and Codex now handle worktrees natively, which reduces the need for a wrapper app. — [continuumcode: Conductor vs Claude Code](https://continuumcode.ai/guides/conductor-vs-claude-code/)
- **OpenAI Codex app**:
  - Launched for macOS on 2026-02-02 and for Windows on 2026-03-04.
  - A thread per agent, with built-in worktrees so multiple agents work on the same repo without conflict.
  - A skills management UI, and explicit or automatic skill use.
  - "Automations" that run Codex on a schedule or wake a thread for recurring checks.

  — [OpenAI announcement](https://openai.com/index/introducing-the-codex-app/); [Codex app docs](https://developers.openai.com/codex/app); [TechCrunch](https://techcrunch.com/2026/02/02/openai-launches-new-macos-app-for-agentic-coding/); [The New Stack](https://thenewstack.io/openais-codex-desktop-app-is-all-about-managing-agents/?p=22814400)

- **Vibe Kanban** (BloopAI, YC launch):
  - Kanban board of tasks. Each task gets its own worktree (in `.vibe-kanban-workspaces`), with a branch, terminal and dev server.
  - Supports Claude Code, Codex, OpenCode and others.
  - Its site now says it is **sunsetting** and will continue as community-maintained open source.

  — [vibekanban.com](https://www.vibekanban.com/); [GitHub BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban); [YC launch](https://www.ycombinator.com/launches/Nwy-vibe-kanban-10x-your-claude-code-usage)

- **Cline Kanban** (research preview): a separate worktree and terminal per task, so agents run in parallel without merge conflicts. — [Cline docs](https://docs.cline.bot/kanban/overview.md)
- **Zed**: the originator of ACP. Gemini CLI was the first integration (Aug 2025). Claude Code arrived via an Apache-licensed ACP adapter over the Claude Agent SDK (public beta Oct 2025). Codex followed. The ACP Registry lists Claude Code, Codex CLI, Copilot CLI, OpenCode and Gemini CLI. — [Zed ACP](https://zed.dev/acp); [Claude Code via ACP](https://zed.dev/blog/claude-code-via-acp); [Codex live in Zed](https://zed.dev/blog/codex-is-live-in-zed); [ACP Registry](https://zed.dev/blog/acp-registry); [The Register](https://www.theregister.com/2025/08/28/google_zed_acp/)
- Orca and T3 Code feature sets: see section 1.
  - Orca: worktrees, line-comment diff review, SSH/remote, coordinator/worker orchestration, Slack/Linear/GitHub-triggered bots.
  - T3 Code: worktrees, permission modes, MCP, mobile.

  — [Orca](https://github.com/stablyai/orca); [T3 Code](https://github.com/pingdotgg/t3code)

### Inferences

- The "unit of work" across the category is the **thread/task bound to an isolated workspace** (worktree, container or VM), plus a review surface (diff with line comments) and an attention system (notifications, unread markers, mobile push). For data work, the analogous isolated workspace is probably a **branch of data plus code**: a zero-copy clone or dev schema, a dbt target, a lakehouse branch (Nessie/Iceberg branch, LakeFS) or a sandboxed notebook kernel. A git worktree alone does not isolate the warehouse.
- First-party apps commoditized the basic pattern within about a year. A third-party ADE needs a domain-specific moat, which is an argument for a data-specific ADE over yet another general coding ADE.
- Line-comment-to-agent review is the strongest transferable review UX. The data equivalent is comments on result-set diffs, schema diffs, lineage impact, and DAG/plan diffs.

### Gaps

- I did not verify current details for Claude Code desktop, Cursor background agents/Glass, Warp, Sculptor (Imbue, container-based), Crystal, OpenCode desktop, Goose, Roo, Jules or Devin within budget. Searches returned no usable primary content on Sculptor or Crystal. The report writer should not assert specifics about these without further sourcing.
- Container-vs-worktree sandboxing tradeoffs were not directly sourced.

## How do they implement BYO model/provider, and what are the tradeoffs of wrapping CLIs vs building your own harness?

### Takeaway

There are three BYO patterns:

1. Wrap the vendor's CLI and let it hold the user's subscription login (Orca, T3 Code, Conductor).
2. Speak a standard protocol, ACP, to any agent.
3. Run your own harness against raw APIs, keys, OpenRouter or local models (OpenCode-style).

Wrapping CLIs gives you subscription economics and vendor-tuned agents for free. It ties you to vendor ToS, though. Anthropic in 2026 explicitly banned third-party use of Claude subscription OAuth outside its own harness, so only wrapping the official Claude Code binary or SDK, or using API keys, is safe.

### Cited Findings

- T3 Code delegates auth to each CLI's own login and explicitly "does not resell tokens". — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code)
- Orca: "run a fleet of bots with your own subscription"; any terminal CLI works. — [GitHub stablyai/orca](https://github.com/stablyai/orca)
- **ACP design**:
  - Modeled on LSP. Local agents run as editor subprocesses over **JSON-RPC on stdio**; remote agents use HTTP/WebSocket, which is still work in progress.
  - It reuses MCP JSON types where possible and adds coding-specific UX types such as diffs.
  - User-visible text is Markdown.

  — [ACP introduction](https://agentclientprotocol.com/overview/introduction)

- **ACP agent ecosystem**:
  - Native `acp` modes: Gemini CLI (`gemini --acp`), GitHub Copilot CLI, OpenCode (`opencode acp`), Kiro CLI, Junie, Kimi CLI, Mistral Vibe, OpenHands, Qwen Code, Goose, Cline, Cursor, Factory Droid, Augment and others.
  - Adapters: Claude Agent SDK (`claude-agent-acp`), Codex (`codex-acp`), Pi, and an `acp-llm-adapter` for DeepSeek/GLM/Groq.

  — [ACP agents list](https://agentclientprotocol.com/overview/agents)

- ACP clients include Zed and marimo (notebook). marimo runs Claude Code through a stdio-to-websocket bridge. — [Zed ACP marimo](https://zed.dev/acp/editor/marimo); [marimo agents docs](https://docs.marimo.io/guides/editor_features/agents/)
- **Anthropic subscription crackdown**:
  - 2026-01-09: server-side checks blocked third-party tools (OpenCode, Clawdbot) from using Claude Pro/Max OAuth, to stop tools "spoofing the Claude Code harness".
  - 2026-02-19: docs updated to say third-party use of OAuth tokens violates the terms.
  - 2026-04-04: third-party harness usage billed as "extra usage", with a one-time credit offered.
  - Supported path for third parties: the API.

  — [The Register](https://www.theregister.com/2026/02/20/anthropic_clarifies_ban_third_party_claude_access); [VentureBeat](https://venturebeat.com/technology/anthropic-cracks-down-on-unauthorized-claude-usage-by-third-party-harnesses); [InfoWorld](https://www.infoworld.com/article/4154435/); [The New Stack](https://thenewstack.io/anthropic-claude-harness-restrictions/)

### Inferences

- **Wrapping CLIs (or ACP)**:
  - Pros: no harness to build or maintain, users keep flat-rate subscriptions, and you get best-in-class vendor tuning and model updates on day one.
  - Cons: least-common-denominator control. That includes limited control over context, tools, permission semantics and telemetry. You also face ToS and vendor-policy exposure, and terminal-scraping fragility if you don't use ACP or an SDK.
- **Own harness**:
  - Pros: full control over data-specific tools such as a query planner, cost guards, PII policy and lineage-aware context. Easier governance and audit. Any model via LiteLLM/OpenRouter/Ollama.
  - Cons: you must keep pace with vendor agent quality and pay API rates, with no subscription subsidy.
- A pragmatic hybrid for a data-platform ADE:
  - Be an **ACP client**, so users can bring Claude Code, Codex, Gemini or OpenCode.
  - Expose the platform's data capabilities as **MCP servers and skills** that any wrapped agent can use.
  - Optionally ship your own ACP-speaking agent for governed or local-model scenarios.

### Gaps

- Direct sourcing for Ollama/LM Studio/LiteLLM/OpenRouter integration in specific ADEs (for example OpenCode and Goose provider configs) was not fetched.
- The ACP permission-request and session-lifecycle spec details were not on the overview page fetched.

## ADEs or agent harnesses aimed specifically at data work

### Takeaway

Data-specific agents split into three camps:

- **Platform-native, governed agents** (Snowflake Cortex Code "CoCo", Databricks Genie Code) tied to catalogs.
- **Agentic notebooks** (Hex Notebook Agent, Deepnote agent, Positron Assistant).
- **Open notebook runtimes that host BYO agents**: marimo is the standout, with ACP support plus "marimo pair", which gives Claude Code live-kernel access.

No open-source, multi-agent "Orca for data" equivalent was found.

### Cited Findings

- **Snowflake Cortex Code (CoCo)**:
  - Launched late 2025 and expanded in 2026 to work across Databricks, AWS Glue and Postgres, not only Snowflake.
  - Added a Python/TypeScript Agent SDK, and a desktop app is in public preview.
  - Positioned as "One Governed Agent for Your Entire Data Stack".

  The Snowflake blog itself returned 403; facts come via the title and secondary sources. — [Snowflake blog](https://www.snowflake.com/en/blog/cortex-code-governed-agent-data-stack/); [DEV comparison](https://dev.to/yuvicodes17/best-agentic-data-engineering-tools-in-2026-six-ai-agents-compared-on-one-pipeline-change-2l55)

- **Databricks Genie Code**:
  - Announced 2026-03-11 as a DE/DS/analytics agent tied to Unity Catalog and Lakeflow.
  - "Genie ZeroOps" (June 2026) is a background agent that monitors assets.
  - One source says it is free in Databricks Free Edition.

  — [DEV comparison](https://dev.to/yuvicodes17/best-agentic-data-engineering-tools-in-2026-six-ai-agents-compared-on-one-pipeline-change-2l55); [BuildMVPFast](https://www.buildmvpfast.com/blog/databricks-genie-code-autonomous-data-engineering-agents-2026); [Rework](https://resources.rework.com/tools/ai-agents/best-ai-agents-for-data-engineering-2026)
  - One vendor-leaning comparison calls Genie Code notebook-bound and Cortex Code more autonomous. — [BlueCloud](https://www.blue.cloud/blog-posts/cortex-code-vs-genie-code)

- A comparison of platform-native DE agents (Cortex Code, Genie Code, BigQuery DE Agent) exists. — [datus.ai](https://datus.ai/blog/platform-native-data-agents-compared/)
- **marimo**:
  - Built-in Agent sidebar runs ACP agents (Claude Code, Gemini, Codex, OpenCode). Experimental.
  - "marimo pair" lets terminal agents such as Claude Code write, run and inspect cells in the live kernel.
  - marimo argues `.ipynb` JSON is a poor substrate for agents, versus marimo's reactive, pure-Python file format. This is vendor material.

  — [marimo agents docs](https://docs.marimo.io/guides/editor_features/agents/); [marimo: notebooks as a tool for agents](https://marimo.io/blog/notebooks-as-a-tool-for-agents); [marimo vs Jupyter page](https://marimo.io/features/best-agent-for-jupyter); [using Claude Code](https://docs.marimo.io/guides/generate_with_ai/using_claude_code/)

- marimo also exposes an MCP server and supports Ollama for AI completion. — [marimo MCP docs](https://docs.marimo.io/guides/editor_features/mcp/); [AI completion docs](https://docs.marimo.io/guides/editor_features/ai_completion/?h=ollama)
- **Hex Notebook Agent**: an agent across SQL, charts and full analyses. Hex leadership argues the notebook is a natural format for iterative agent work. — [Hex: introducing notebook agent](https://hex.tech/blog/introducing-notebook-agent/); [Hex updates](https://hex.tech/blog/notebook-agent-updates/)
- **Deepnote**: an agent that writes SQL/Python/text blocks. Deepnote also published research notes on building agents. — [Deepnote blog](https://deepnote.com/blog/hex-vs-deepnote)
- **Positron (Posit)**: native notebook editor in alpha since Feb 2026, "deeply integrated" with Positron Assistant. SQL support is on the roadmap. — [Posit announcement](https://posit.co/?p=34335); [Posit March 2026 update](https://opensource.posit.co/blog/2026-03-16_notebooks-march-announcement/)

### Inferences

- Platform vendors (Snowflake, Databricks) are converging on the same ADE shape as the coding tools: CLI + desktop app + SDK + background agents. Their differentiator is **governance** (catalog-aware permissions, lineage, cost). An open data-platform ADE should match the "governed agent" story while staying cross-engine and BYO-agent.
- Transferable patterns for a data-platform ADE:
  1. A thread-per-task with an isolated **data branch** (dev schema, zero-copy clone, Iceberg/Nessie branch).
  2. Diff review extended to **data diffs** (row/column/stat diffs, schema changes, downstream lineage impact), with line or cell comments sent back to the agent.
  3. Permission modes mapped to data risk tiers: read-only queries, writes to dev, prod writes and DDL needing approval, and cost thresholds.
  4. Background/scheduled agents, the Codex Automations and Genie ZeroOps pattern, for pipeline monitoring and data-quality triage.
  5. Notifications and mobile steering.
  6. ACP-client plus MCP-server architecture, so any agent can use catalog, lineage, query and orchestration tools.
  7. A live kernel or runtime as the agent's "terminal" (marimo pair).

### Gaps

- Jupyter AI's current agent features (v3, ACP/persona support), Cursor's notebook support, the Hex "Magic"/threads specifics, Claude Code + dbt MCP / Databricks MCP specifics, and the BigQuery DE Agent were not fetched.
- The primary Snowflake Cortex Code page was blocked (403), so details rely on secondary sources.

## Tech stacks and adoption signals

### Takeaway

The category is overwhelmingly **TypeScript + Electron** for desktop: Orca, and T3 Code per secondary sources. The exception is Zed, a native Rust editor, with Rust-based ACP tooling. T3 Code also has a small Rust component. Adoption is very high for the OSS leaders: tens of thousands to over 100k stars. Commercial consolidation followed: Conductor raised a $22M Series A and was then acquired by Meta, while Vibe Kanban is sunsetting.

### Cited Findings

- Orca: Electron + Vite + TypeScript, inferred from repo config files. About 164k stars per the live repo page, conflicting with a ~15.5k snippet. Desktop on three OSes plus mobile. — [GitHub stablyai/orca](https://github.com/stablyai/orca)
- T3 Code: pnpm monorepo, Vite, TypeScript, oxlint, a `.cargo` (Rust) dir, and an Effect config. About 92.6k stars and 17k+ commits. — [GitHub pingdotgg/t3code](https://github.com/pingdotgg/t3code). A Node WebSocket server plus Electron desktop, per [flaviocopes](https://flaviocopes.com/t3-code.md).
- ACP has a Rust crate (`agent-client-protocol` on docs.rs). — [docs.rs](https://docs.rs/crate/agent-client-protocol/0.5.0/source/README.md)
- Conductor: $22M Series A (2026-03-30), then joined Meta (2026-11-04). — [rywalker](https://rywalker.com/research/conductor); [freakyjolly](https://freakyjolly.com/meta-acquires-conductor-parallel-coding-agents/)
- Vibe Kanban: sunsetting, moving to community maintenance. — [vibekanban.com](https://www.vibekanban.com/)
- Codex app: first-party from OpenAI, Mac and then Windows. — [OpenAI](https://openai.com/index/introducing-the-codex-app/)

### Inferences

- Electron + TypeScript with a local daemon is the de facto stack. It lets a single codebase serve desktop, web and mobile-companion clients and makes PTY/agent-process management straightforward. Tauri was not observed among the leaders in this research.
- Business models are fragile for pure wrappers. Viable paths seen are: OSS with a hosted relay or remote runtime (T3 Connect, Orca remote), cloud sandboxes and multiplayer as paid tiers (Conductor Pro, $50/mo), or acquisition. A data ADE's monetizable layer is more naturally governed compute, data branching and team review.

### Gaps

- Verified funding for Stably AI (Orca) and T3 Tools, Inc. was not found.
- No reliable source was found confirming Tauri use among major ADEs.
- Precise star counts need re-verification at report time.
