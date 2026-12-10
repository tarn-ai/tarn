# Agentic data platform: target architecture

As of 2026-12-10. Living reference for the end goal of the application.

## Vision and principles

The product is a free, open-source, agentic-first control plane for data work. Teams run the same workflows they run in Databricks (notebooks, SQL, jobs, pipelines, ML), with AI agents as the primary way work gets done, on infrastructure they already own.

Design principles:

1. **Agentic-first.** Every workflow starts as a thread an agent can run. Humans review, approve and steer; they do not click through wizards.
2. **Bring your own model.** Any provider's API key, OpenAI's "Sign in with ChatGPT" partner program, local models (Ollama, vLLM), or an external agent (Claude Code, Codex, Gemini CLI). We never resell tokens.
3. **Control plane only.** We orchestrate the user's compute, warehouses, storage and catalogs. We never host their data or compute, so there is no DBU-style markup.
4. **Runs in the user's account.** The whole control plane is self-hostable, so metadata never leaves the user's environment either.
5. **Guardrails outside the model.** Safety is enforced by the platform (branches, approvals, budgets, audit), so a weak or compromised model cannot damage production.
6. **Free and open for good.** Apache 2.0 with a public no-relicense commitment. Agents, model choice and all safety controls stay free.

## System overview

```mermaid
flowchart TB
  subgraph bring["What you bring"]
    models["Your models<br/>API keys or local models"]
    ext["External agents<br/>Claude Code, Codex over ACP"]
  end
  subgraph build["What we build: open source, runs in your account"]
    ade["ADE (desktop and web)<br/>Threads, data-diff review, approvals"]
    runtime["Agent runtime<br/>Bots, model routing, sandboxed execution"]
    guard["Guardrails<br/>Policy, data branches, budgets, audit"]
    ctx["Context layer<br/>Lineage, catalog, MCP tool server"]
    sched["Scheduler<br/>Jobs, pipelines, background bots"]
    base["TypeScript API server · Python execution worker · Postgres metadata"]
  end
  subgraph infra["Your infrastructure (data plane)"]
    spark["Spark compute<br/>Databricks, EMR, K8s"]
    wh["Warehouses<br/>Snowflake, BigQuery"]
    store["Object storage<br/>S3, ADLS, GCS"]
    cat["Catalogs<br/>Iceberg, Glue, Unity"]
  end
  bring --> build
  build -- "Adapters: Spark Connect, ADBC, cloud APIs" --> infra
```

Users bring models and agents. The open-source control plane runs in their own account and reaches their existing infrastructure only through adapters, with every agent action passing the guardrails first. Core IP: the ADE, guardrails and the context layer.

## Scope: build, reuse, integrate

We build the ADE, the control plane and the adapters. Models, external agents and the user's infrastructure are integrated, never built. Our defensible IP is three things: guardrails (data branching and safe writes), data-specific bots and context, and the ADE experience.

| Area                   | Approach                            | Our part                                                           |
| ---------------------- | ----------------------------------- | ------------------------------------------------------------------ |
| ADE (desktop/web)      | Build, on a fork of Orca            | Data-specific views, review and approvals                          |
| Agent runtime and bots | Build, on existing parts            | Data bots, harness, sandbox orchestration                          |
| Guardrails             | Build                               | All of it: branching, policy, budgets, audit                       |
| Context layer          | Build the tools, reuse the plumbing | MCP tools and context assembly                                     |
| Scheduler              | Reuse an engine                     | Jobs as code, Databricks job import, bots that author and fix jobs |
| Adapters               | Build                               | Connect, auth, branch, cost, lineage per backend                   |
| Models                 | Integrate                           | Routing only                                                       |
| External agents        | Integrate                           | Host over ACP, expose tools over MCP                               |
| Data plane             | Integrate                           | Nothing; it belongs to the user                                    |

## ADE (agentic development environment)

The ADE is a fork of [Orca](https://github.com/stablyai/orca) (MIT), rebranded ([ADR 0001](adr/0001-ade-base.md)). Orca already provides agent sessions (terminal, ACP and chat), workspaces with git worktrees or plain folders, diff review, a web build and a versioned plugin API. Tarn is a hard fork from Orca `v1.4.304` ([ADR 0002](adr/0002-hard-fork.md)): Tarn's data-specific features are built into the app's own code, and Orca releases are no longer merged. A Tarn thread is an Orca workspace underneath.

Core concepts:

- **Thread** = one task. Each thread gets a git worktree for code **and** an isolated data branch for data, plus a compute budget.
- **Data-diff review.** Before anything merges, the reviewer sees row-level diffs, schema changes, downstream lineage impact and estimated cost. Line comments go back to the agent.
- **Approval gates.** Writes to production, schema changes and spend over budget wait for a human.
- **Background bots.** Scheduled or event-triggered agents (pipeline monitor, cost watcher, migration bot) report into threads.

Views to add: notebook panel, SQL editor, catalog browser, lineage graph, jobs and pipelines, run history, approvals inbox.

| Concern                     | Technology                                                                  |
| --------------------------- | --------------------------------------------------------------------------- |
| Shell                       | Electron + React + TypeScript (forked from Orca); same React app serves web |
| Code and SQL editing        | Monaco                                                                      |
| Notebook execution          | Jupyter kernel protocol via jupyter-server                                  |
| Result tables               | Glide Data Grid                                                             |
| Charts                      | Vega-Lite                                                                   |
| Lineage and pipeline graphs | React Flow                                                                  |

Stance: hard fork. The whole repository is Tarn; Orca is the fork point, and upstream fixes are ported by hand ([`upstream-watch.md`](upstream-watch.md)). See [ADR 0002](adr/0002-hard-fork.md) and [`plans/clean-fork.md`](plans/clean-fork.md).

## Control plane server

The control plane is one always-on, self-hosted service in the user's account; the ADE is its UI. It must exist because scheduled jobs and background bots cannot depend on a laptop being open.

It is split by language:

- **TypeScript (Node or Bun) API server.** Owns users, threads, agent sessions, approvals, policy decisions and the ADE's API. Shares types with the ADE.
- **Python execution worker.** Owns everything that touches data: adapters, SQL analysis, data diffs, branching operations. Most data tooling (Spark Connect clients, sqlglot, dbt, table-format libraries) is Python-first.

| Concern           | Technology                                                                        |
| ----------------- | --------------------------------------------------------------------------------- |
| Metadata store    | Postgres (threads, runs, audit, policies, lineage, embeddings)                    |
| Identity          | OIDC against the company's identity provider; Keycloak or Dex as optional default |
| Cloud credentials | Short-lived only: AWS STS, GCP and Azure workload identity                        |
| Secrets           | Cloud secret managers; OpenBao optional                                           |
| Packaging         | Docker Compose for small teams, Helm chart for Kubernetes                         |
| Telemetry         | OpenTelemetry, GenAI semantic conventions for agent traces                        |

## Agent runtime and bring your own model

Agents reach the platform two ways, and both pass through the same guardrails:

1. **Our bots** run in our own harness, on whatever model the user configures.
2. **External agents** (Claude Code, Codex, Gemini CLI, OpenCode) are hosted by the ADE over ACP and call our tools over MCP, under the user's own subscription or key.

| Concern                      | Technology                                                   |
| ---------------------------- | ------------------------------------------------------------ |
| Harness and provider routing | Vercel AI SDK (TypeScript); LiteLLM proxy as the alternative |
| Local models                 | Ollama, vLLM via OpenAI-compatible endpoints                 |
| Hosting external agents      | Agent Client Protocol (ACP) TypeScript SDK                   |
| Exposing our tools           | Official MCP TypeScript SDK                                  |
| Code sandbox                 | Containers hardened with gVisor, or Firecracker microVMs     |
| Stateful execution           | Jupyter kernels inside the sandbox                           |

Rules:

- Never reuse Claude Pro/Max subscription logins in our own harness; Anthropic forbids it and enforces it. Claude subscribers drive the platform by running the official Claude Code over ACP.
- Support OpenAI's official "Sign in with ChatGPT" program for partner tools.
- Policy can pin sensitive datasets to local models only.

Initial bots: data engineer (author and fix pipelines), analyst (SQL and notebooks), pipeline monitor, cost watcher, Databricks migration bot.

## Guardrails

Guardrails are the core IP: every agent action, from our bots or external agents, passes through them before it reaches the data plane. The design targets the failures already seen in the wild: Replit's agent deleting a production database (July 2025) and prompt injection through table rows leaking data via Supabase's MCP server (July 2025).

Every action follows the same path:

1. **Classify.** sqlglot parses the statement: read, write or DDL, which tables and columns.
2. **Authorize.** Policy (Cedar or OPA) decides by user, agent, dataset sensitivity and environment.
3. **Estimate.** Dry-run cost check against the thread's budget.
4. **Branch.** Writes go to the thread's data branch, never to production.
5. **Review.** Data diff, schema diff, lineage impact and cost are shown to a human.
6. **Apply.** Approved changes merge to production; every step is written to the audit log.

Default posture: read-only by default, writes only to branches, and outbound network or external sends blocked once a session has read sensitive data (the "lethal trifecta" rule).

| Concern                                           | Technology                                                   |
| ------------------------------------------------- | ------------------------------------------------------------ |
| SQL analysis, dialect translation, column lineage | sqlglot                                                      |
| Policy                                            | Cedar or OPA                                                 |
| Branch: Iceberg                                   | Branches and tags                                            |
| Branch: Delta                                     | Shallow clone                                                |
| Branch: Snowflake                                 | Zero-copy clone                                              |
| Branch: BigQuery                                  | Table clones and snapshots                                   |
| Branch: Postgres                                  | Neon branches                                                |
| Branch: fallback                                  | Per-thread dev schema                                        |
| Cost dry run                                      | BigQuery dry run, Snowflake EXPLAIN, Spark EXPLAIN COST      |
| Data diff                                         | reladiff, or our own on sqlglot                              |
| Audit                                             | Append-only Postgres table plus OpenTelemetry traces         |
| PII                                               | Column tags from the catalog drive masking and model pinning |

## Context layer

The context layer gives every agent, ours or external, the same rich view of the user's data estate through one MCP server. Context quality decides agent quality: on data benchmarks, well-scaffolded agent systems beat bare frontier models, and Databricks keeps its richest context inside its own agent.

MCP tools exposed:

- Schema and table search (catalog plus semantic search)
- Column-level lineage, upstream and downstream
- Sample rows and column profiles (respecting PII policy)
- Query and job run history, failures and logs
- Cost estimates and budget status
- Team conventions (AGENTS.md-style docs, metric definitions)

| Concern         | Technology                                                                  |
| --------------- | --------------------------------------------------------------------------- |
| Lineage         | OpenLineage events (emitted by Spark, dbt, Airflow), stored in our Postgres |
| Catalogs        | Clients for Iceberg REST, Unity Catalog API, AWS Glue API                   |
| Semantic search | pgvector in the metadata Postgres                                           |
| Tool server     | Official MCP TypeScript SDK                                                 |

## Scheduler and workflows

We do not build a new workflow engine. Temporal runs the control plane's durable work (agent runs, approvals that wait days for a human, retries), and user pipelines are defined as code in formats teams already use.

| Concern                  | Technology                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------- |
| Durable execution        | Temporal; DBOS if Postgres must be the only dependency                                            |
| Databricks compatibility | Import Databricks Asset Bundles YAML and Jobs definitions as-is                                   |
| Declarative pipelines    | Spark Declarative Pipelines (in Apache Spark 4.1), the open core of Databricks Lakeflow pipelines |
| Transformations          | dbt Core                                                                                          |
| Existing orchestrators   | Optional hand-off to the user's Airflow or Dagster                                                |

Task types: notebook, SQL, Python script, Spark job, declarative pipeline, dbt run, agent task. An agent task is a bot run on a schedule or trigger, with the same guardrails as an interactive thread.

## Adapters

Adapters are how the control plane reaches the user's data plane, and they are most of the ongoing engineering work. We target protocols over products where possible, so one adapter covers many vendors.

Every adapter implements the same contract:

1. **Connect and authenticate** with short-lived credentials.
2. **Execute** queries and jobs, returning results as Arrow.
3. **Branch** data for a thread, and merge or discard it.
4. **Estimate cost** before execution.
5. **Report lineage** as OpenLineage events.
6. **Provision and tear down** compute, where the backend supports it.

| Backend                                     | Technology                                                                                          |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Spark (Databricks, EMR, Dataproc, self-run) | Spark Connect                                                                                       |
| Databricks platform                         | Databricks SDK: Jobs API, SQL Statement Execution API, Unity Catalog API                            |
| Compute provisioning                        | EMR Serverless API, Dataproc Serverless API, Kubeflow Spark Operator on Kubernetes                  |
| Warehouses                                  | ADBC drivers (Snowflake, BigQuery, Postgres, Flight SQL); vendor clients where ADBC lacks a feature |
| Object storage                              | obstore or fsspec (S3, ADLS, GCS)                                                                   |

First three adapters: Databricks, Spark Connect on EMR or Kubernetes, and Snowflake or BigQuery. Ship them complete before going wide.

## Databricks strategy: coexist, then migrate

The Databricks adapter exists to get us in the door, not as a permanent first-class target. Most target users run Databricks today and will not rip it out to try something new.

Playbook:

1. **Land on top.** A team points the ADE at its existing workspace and gets our agents, model choice and guardrails on day one, with no migration.
2. **Show the bill.** Each job shows its DBU cost next to the estimated cost of the same job on the user's own Spark.
3. **Move one job at a time.** Because jobs run over Spark Connect, moving a job is a change of target, not a rewrite.
4. **Databricks becomes swappable compute.** Authoring, agents and scheduling live in our control plane.

Adapter scope: full read (notebooks, jobs, Asset Bundles, Unity Catalog metadata and grants), execution of existing jobs unchanged, and a one-click "move this job" path. The best experience is always on infrastructure the user fully owns.

Risks:

- Users may never move workloads, making us a better front end that still earns Databricks its DBUs.
- Databricks controls the API surface and can restrict it, or ship model choice and open agents natively.
- It is the hardest adapter to make feel native (clusters, Unity Catalog permissions, notebook formats).

## Security and deployment

Everything runs in the user's account: control plane, metadata, sandboxes and data. We operate no service in the data path, so data and metadata never leave the user's environment unless they choose a hosted model provider.

- **Identity.** Every human and every agent gets its own identity. Agents act with scoped, short-lived credentials, never a shared service account.
- **Least privilege.** Agents start read-only; write access is granted per thread, per branch.
- **Audit.** Every prompt, tool call, query, approval and merge is recorded append-only and exportable.
- **Model egress.** Policy decides which datasets may be sent to hosted models and which are pinned to local models.
- **MCP allowlist.** Only approved MCP servers may be connected to an agent session.

Free versus paid (all safety stays free):

| Free and open source                             | Paid (managed offering)                              |
| ------------------------------------------------ | ---------------------------------------------------- |
| Full self-hosted platform, all bots and adapters | Managed control plane run by us in the user's cloud  |
| SSO (OIDC/SAML), basic roles                     | SCIM provisioning, advanced access policies at scale |
| All guardrails, audit log, budgets               | Compliance reporting (SOC 2, HIPAA evidence)         |
| Community support                                | Support SLAs, multi-region managed runtime           |

## Roadmap

The platform ships in five phases. Each phase ends at a gate that must pass before the next starts, so later phases build on proven usage rather than plans.

```mermaid
flowchart TB
  p0["Phase 0 · Foundations<br/>Pick and fork the ADE, prove a Tarn extension layer on it"]
  p1["Phase 1 · Agentic ADE (standalone)<br/>Threads, notebooks and SQL, bring-your-own-model runtime, ACP agents; no data connections yet"]
  p2["Phase 2 · First connections and team control plane<br/>Databricks and Spark Connect adapters, server, scheduler, guardrails, data-diff review, approvals"]
  p3["Phase 3 · Migration and breadth<br/>Migration bot, move-this-job with cost comparison, warehouse adapter, pipelines and dbt"]
  p4["Phase 4 · Managed offering and enterprise<br/>Managed control plane in the customer's cloud, SCIM, compliance reporting, support SLAs"]
  p0 -- "Gate: extension layer works in the rebranded fork" --> p1
  p1 -- "Gate: threads run with own models and external agents; design partners use it daily" --> p2
  p2 -- "Gate: scheduled production jobs with approvals; one job runs off Databricks" --> p3
  p3 -- "Gate: one full workspace migration with validated outputs" --> p4
```

### Phase 0: Foundations

Proves Tarn can be built on a forked ADE without fighting it. Detailed plan: [`plans/phase-0.md`](plans/phase-0.md).

- Spike Orca (T3 Code as fallback); fork it from a stable release tag and rebrand it.
- A Tarn extension layer kept apart from upstream code: per-thread data metadata (data branch, budget), one stub data panel, one server endpoint.
- Public repo under Apache 2.0 with the no-relicense commitment and a contribution guide.

**Gate:** the extension layer works in the rebranded fork, with every change to upstream code a listed hook point. **Met 2026-12-10** ([`v0.0.1`](https://github.com/tarn-ai/tarn/releases/tag/v0.0.1)). The plugin approach was then replaced by a hard fork ([ADR 0002](adr/0002-hard-fork.md)); the Phase 0 thread metadata and Data panel are rebuilt natively in Phase 1.

### Phase 1: Agentic ADE (standalone)

The ADE works on its own: threads, agents and model choice, with no connection to any data platform yet.

- **ADE shell:** threads, agent sessions, notebook panel, SQL editor, result grid, diff review and approval views.
- **Thread data state:** per-thread data branch and compute budget, built into the app's workspace model (Phase 0 prototyped them as a plugin).
- **Agent runtime:** harness on the Vercel AI SDK, any API key, Ollama and vLLM.
- **External agents:** ACP hosting for Claude Code and Codex.
- **Execution:** sandboxed local Jupyter kernels.
- **Bots:** analyst and data engineer, working on local files and notebooks.
- Runs entirely on the user's machine.

**Gate:** threads run end to end with a user's own model and with an external agent, and design partners use the ADE daily.

### Phase 2: First connections and team control plane

The ADE connects to real data for the first time, through a control plane the team runs in its own account.

- **Control plane server:** Docker Compose and Helm packaging, OIDC login, per-agent identities, short-lived cloud credentials.
- **Databricks adapter v1:** Unity Catalog read, SQL Statement Execution, notebook import, runs on existing clusters.
- **Spark Connect adapter:** EMR or Kubernetes, including provisioning and teardown.
- **Scheduler:** Temporal (or DBOS), import of Databricks Asset Bundles and Jobs, notebook, SQL, Spark and agent task types.
- **Guardrails:** sqlglot classification, read-only by default, Cedar or OPA policy, per-backend branching (Delta shallow clone, Iceberg branches), cost dry runs and budgets, data-diff review, approvals inbox, audit log, the egress rule after sensitive reads.
- **Context:** MCP server with schema search, sample rows and query history; OpenLineage ingestion, lineage graph view, pgvector semantic search.
- **Bots:** pipeline monitor, cost watcher.

**Gate:** teams run scheduled production jobs through it with approvals, and at least one job runs on the team's own Spark instead of Databricks.

### Phase 3: Migration and breadth

Moving off Databricks becomes routine, and the platform reaches beyond Spark.

- **Migration bot:** assess a workspace, convert notebooks, jobs and Unity Catalog grants, then validate that outputs match.
- **"Move this job":** one-click retargeting with DBU cost shown against own-compute cost.
- **Warehouse adapter:** Snowflake or BigQuery over ADBC, with zero-copy or table clones for branching.
- **Pipelines:** Spark Declarative Pipelines and dbt Core task types, optional hand-off to existing Airflow or Dagster.
- **Compute breadth:** Dataproc Serverless and EMR Serverless provisioning.

**Gate:** a design partner completes a full workspace migration with validated outputs.

### Phase 4: Managed offering and enterprise

Revenue starts, without removing anything from the open-source product.

- Managed control plane, operated by us inside the customer's cloud account.
- SCIM provisioning, advanced access policies at scale, compliance reporting.
- Support SLAs and a multi-region managed runtime.

**Success test:** paying customers exist, and every agent, adapter and guardrail is still free to self-host.

## Open decisions and risks

- [x] Confirm Orca as the ADE base (T3 Code fallback) after the Phase 0 spike. Decided: Orca `v1.4.299`, see [ADR 0001](adr/0001-ade-base.md).
- [x] Diverge from upstream permanently, or contribute a plugin layer and stay compatible? Decided 2026-12-10: diverge. Hard fork from Orca `v1.4.304`, no upstream merges ([ADR 0002](adr/0002-hard-fork.md)); this replaced the Phase 0 plugin approach.
- [ ] Temporal or DBOS for durable execution (operational weight vs. Postgres-only)?
- [ ] Cedar or OPA for policy?
- [ ] Which warehouse is the third adapter: Snowflake or BigQuery?
- [ ] How much Databricks execution to support beyond import and the move-a-job path?

Risks to watch:

- Databricks opens Genie Code to any model and exposes its full context to external agents, narrowing our gap.
- Snowflake or Google open-sources a cross-engine agent harness.
- The adapter long tail outpaces the team; quality across three adapters matters more than breadth.
- Without upstream merges, Orca's fixes (security, agent CLI changes) reach Tarn only when ported by hand ([`upstream-watch.md`](upstream-watch.md)).
