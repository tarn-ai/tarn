# Phase 0 demo script (executive audience)

As of 2026-12-10. Length: about 15 minutes, plus Q&A. Audience: CEO, CFO, CTO, CISO. Source of truth for every claim: [Phase 0 plan](../plans/phase-0.md) and [`architecture.md`](../architecture.md).

> **Demos `v0.0.1`, the Phase 0 plugin build.** Tarn has since become a hard fork with no plugin layer ([ADR 0002](../adr/0002-hard-fork.md)): the plugin, the Data panel and the upstream-sync model described below are not on `main`. Paths such as `tarn/e2e/` refer to the repository at [`v0.0.1`](https://github.com/tarn-ai/tarn/tree/v0.0.1).

The message in one line: **we've laid the foundation for a free, self-hosted alternative to Databricks where AI agents do the data work and humans approve it, and we did it without taking on the cost of building or maintaining a desktop app from scratch.**

## Before the meeting

- [ ] Install the `v0.0.1` build for your OS from the [release page](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1) (unsigned: on macOS, right-click → Open the first time). Or run from source: `ORCA_BACKGROUND_LAUNCH=1 pnpm dev`.
- [ ] Start a stand-in "Tarn server" for the connection check (Phase 2 replaces it with the real control plane):

  ```bash
  node -e "require('http').createServer((q,s)=>s.writeHead(q.url==='/health'?200:404).end('tarn-ok')).listen(8787,'127.0.0.1')"
  ```

- [ ] Launch Tarn once, approve the Tarn plugin's access prompt, then quit. (Do this beforehand so the audience doesn't watch a permission dialog.)
- [ ] Have a small git repo ready to open as a thread (any project folder works).
- [ ] Open in browser tabs: the [release page](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1), the [Phase 0 plan](../plans/phase-0.md) (exit requirements section), and a green CI run on `main`.
- [ ] Optional backup: a screen recording of `node tarn/e2e/run-thread-metadata.mjs` in case the live app misbehaves.

## 1. The problem (2 min, slides or talk only)

> "Every data team we talk to has the same three complaints about the big data platforms.
>
> First, **cost**: Databricks charges a markup (DBUs) on top of the cloud compute you're already paying for.
>
> Second, **lock-in**: your notebooks, jobs and pipelines live in their format, on their control plane.
>
> Third, **AI agents are arriving, and nobody trusts them near production data**. An agent that can write SQL can also drop a table or run up a five-figure bill overnight.
>
> Tarn answers all three. It's a free, open-source control plane that runs in _your_ cloud account, orchestrates the compute you already own, and puts agents to work behind guardrails that a human controls."

Three principles to land, one sentence each:

1. **We never touch your data or compute.** Tarn is the control plane only; no markup.
2. **Bring your own model.** Any AI provider, local models, or agents like Claude Code. We never resell tokens.
3. **Safety lives outside the AI.** Branches, approvals, budgets and audit are enforced by the platform, so a bad model can't damage production. And safety features are free, forever.

## 2. What Phase 0 was for (1 min)

> "Phase 0 was about one question: **can we build on an existing open-source agent workspace instead of writing our own, without getting stuck maintaining someone else's code?**
>
> We picked Orca, an MIT-licensed desktop app for running coding agents. It already gives us agent sessions, git worktrees, code-diff review and a plugin system: roughly a year of engineering we didn't have to spend.
>
> The risk with forking is that you end up rewriting the thing you forked and can never take their updates. So we set ourselves a hard rule: all of Tarn's code lives in one plugin, and every change we make to Orca's code is listed, justified and checked by CI."

## 3. Live demo (7 min)

### 3a. It's ours (1 min)

Launch Tarn.

> "This is Tarn version 0.0.1. Tarn name, Tarn app ID, its own data folder. It installs side by side with Orca without touching it. We publish builds for Mac, Windows and Linux from our own release pipeline."

Point at: window title, the Tarn icon in the dock or taskbar.

_If asked about the word "Orca" in menus:_ "We rebranded everything a customer installs and sees first. In-app copy that still says Orca is deliberate for now; renaming 1,800 strings would mean diverging from upstream for no customer value yet."

### 3b. A thread is one unit of work (2 min)

Open the prepared repo as a new workspace (Orca's UI still calls it a workspace; we call it a **thread**).

> "Every piece of work in Tarn is a **thread**. One task, one agent, one isolated copy of the code. That's what lets several agents work in parallel without stepping on each other, and it's what a reviewer approves at the end."

Optionally start an agent in the thread (any agent CLI the machine has set up) to show it's a working agent environment today.

> "The agent runs here with whatever model you choose. That part we inherited; what we've added is the data layer around it."

### 3c. The Data panel: where guardrails will live (3 min)

Open the **Data** panel in the right sidebar.

> "This is the first piece of Tarn's own product. Each thread gets two things a plain coding tool doesn't have:
>
> - a **data branch**: an isolated copy of your tables, so an agent experiments on a branch, never on production;
> - a **compute budget**: a hard spending cap for this task."

Type a branch name (e.g. `q4-revenue-fix`) and a budget (e.g. `250`). Click **Save**.

Quit the app. Relaunch. Reopen the Data panel.

> "Saved per thread and it survives a restart. And when a thread is deleted, its data settings go with it: no orphans."

Be explicit about scope, reading the note in the panel:

> "To be clear: in this phase these are recorded, not enforced. Phase 2 is when we actually create the branch on your warehouse and stop a job that hits its budget. Today proves the plumbing those features attach to."

### 3d. The link to the control plane (1 min)

In the panel, set **Tarn server** to `http://127.0.0.1:8787` and click **Check connection**. It shows `Connected to http://127.0.0.1:8787/health (200).`

> "This little check matters more than it looks. It proves the desktop app can talk to a Tarn server, which is the path every Phase 2 feature uses: logins, approvals, policy, audit. The server will run in your own cloud account; nothing goes through us."

## 4. Proof it's solid (3 min)

Switch to the browser tabs.

**Every gate requirement has evidence.** Show the exit requirements in the [Phase 0 plan](../plans/phase-0.md):

> "We wrote the pass/fail criteria before we started, and each one links to its evidence: tests, CI runs, the release."

**Automated end to end.** Show a green run of `tarn-e2e.yml`:

> "A robot does what I just did (create a thread, save settings, connect to a server, restart, delete) on a clean Mac in CI on every change."

**We can keep taking Orca's updates.** Show [`upstream-sync.md` at `v0.0.1`](https://github.com/tarn-ai/tarn/blob/v0.0.1/tarn/docs/upstream-sync.md):

> "Every place we touched Orca's code is listed here and checked in CI. For the generic ones we've filed five proposals upstream so Orca can absorb them and our list shrinks."

**Nothing phones home.** For the CISO:

> "We turned off Orca's telemetry, auto-updater, cloud accounts and plugin store, then captured every network connection the app made, including during a live agent session. Zero connections to Orca's servers. What's left are third-party version checks for agent tools."

**Clean licensing.** For legal and the CFO:

> "Apache 2.0, with a public pledge never to relicense. We scanned about 1,000 dependencies: no GPL or other strong copyleft. Every exception is reviewed and on file."

## 5. What's next (2 min)

| Phase                         | What ships                                                                                                                            | Gate (how we'll know)                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **0. Foundations** ✅         | Rebranded app, Tarn plugin, data branch and budget per thread, server link, public `v0.0.1`                                           | Done 2026-12-10                                                                                       |
| **1. Agentic workspace**      | Notebooks, SQL editor, result grid, our own agent runtime with any model, analyst and data-engineer bots, all on the laptop           | Design partners use it daily                                                                          |
| **2. First real data**        | Self-hosted control plane, Databricks and Spark adapters, real data branches, budgets enforced, approvals inbox, audit log, scheduler | Teams run scheduled production jobs through it, at least one on their own Spark instead of Databricks |
| **3. Migration and breadth**  | Migration bot, one-click "move this job" with DBU vs own-compute cost, Snowflake or BigQuery, dbt and pipelines                       | A design partner completes a full workspace migration with validated outputs                          |
| **4. Managed and enterprise** | Managed control plane run by us inside the customer's account, SCIM, compliance reporting, support SLAs                               | Paying customers, and every agent, adapter and guardrail still free to self-host                      |

> "Phase 0 removed the biggest platform risk: we're building on a proven app without being trapped by it. Phase 1 makes it useful to a data team on day one; Phase 2 is when it starts replacing Databricks spend."

Close with the ask (adapt): design partners for Phase 1, headcount, or a go-ahead for Phase 1.

## Anticipated questions

**"What is a Tarn plugin?"** Orca, like VS Code or a browser, lets add-ons extend it without changing its code. The Tarn plugin is that add-on, and it holds everything that makes Tarn Tarn: the Data panel, the per-thread data branch and budget, and the link to the Tarn server. It ships inside the Tarn app, so customers never install it separately. Keeping our product in one plugin is the trick that lets us take Orca's updates cheaply: they own the app shell, we own the plugin, and the two meet at a small, documented interface. It also has a security benefit: the plugin declares what it can access (its own storage and the list of threads, nothing else), and the user approves that once.

**"Why fork instead of building our own?"** Orca gave us agent sessions, worktrees, diff review and a plugin API under MIT. Building that ourselves would have spent Phase 0 and Phase 1 on table stakes. We set fallback criteria up front (switch to T3 Code if a plugin couldn't carry thread data, add a panel or reach a server); Orca passed all three. Details: [ADR 0001](../adr/0001-ade-base.md).

**"What if Orca changes direction or disappears?"** Our code is isolated in one plugin, and every change to theirs is listed. We take their tagged releases, never their in-progress code, and can stop taking them at any time; the MIT licence means the code we have is ours to keep.

**"How do we make money if it's free?"** Phase 4: a managed control plane we operate inside the customer's cloud account, plus enterprise features (SCIM, compliance reporting) and support SLAs. Every agent, adapter and guardrail stays free to self-host.

**"Does it work with our Databricks today?"** Not yet. Phase 2 ships the Databricks adapter, designed to coexist first: import existing jobs and bundles as they are, then move workloads off at your pace.

**"Is it safe to let agents near our data?"** Not in Phase 0: nothing here touches data. The design is read-only by default, every write goes to a branch, a human reviews the data diff and cost, and everything is audit-logged. Those land in Phase 2.

**"Is it signed and production-ready?"** No. `v0.0.1` is an unsigned developer pre-release. Code signing and a permanent app ID come before 1.0.

**"Is 'Tarn' safe as a name?"** Usable but crowded; no blocking trademark found, though the USPTO and EU checks were not done on the offices' own search tools. Recorded in the [Phase 0 plan](../plans/phase-0.md#name-check-r7).

## Don't say

- Don't call the data branch or budget "working" or "enforced". They're stored per thread; enforcement is Phase 2.
- Don't promise Databricks cost savings figures. No customer has run a job through Tarn yet.
- Don't say "zero network traffic". Third-party version checks for agent CLIs remain (npm, GitHub).
- Don't say "fully rebranded". The CLI command, URL scheme and in-app copy still say Orca.
