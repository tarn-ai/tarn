# Databricks: Full Workflow Surface and AI/Agent Capabilities (as of Dec 2026)

Research date: 2026-12-07. Many third-party recaps of the June 15-18, 2026 Data + AI Summit (DAIS) disagree slightly on status labels; where only a recap is available it is flagged. Databricks renamed several products in 2026: "Databricks Assistant" is now **Genie Code** (GA March 11, 2026); Vector Search appears in docs as **AI Search (Vector Search)**; DLT became Lakeflow Declarative Pipelines and its open core is **Spark Declarative Pipelines (SDP)**; the AI Gateway is now **Unity AI Gateway / "Unity Gateway"**.

## 1. Core product surfaces and day-to-day workflows

### Takeaway

A competitor replicating "the same workflows" needs: interactive notebooks + SQL editor, a job orchestrator, declarative batch/streaming pipelines, managed ingestion connectors, serverless SQL warehouses + BI dashboards, a governance catalog with lineage/ACLs, open table formats (Delta + Iceberg), ML lifecycle (MLflow, serving, GPU compute), vector/hybrid search, a hosted app runtime, Git-based deploy-as-code (Asset Bundles/CLI), and now an operational Postgres (Lakebase). Databricks spent 2026 layering an agent ("Genie Code") across all of these surfaces and adding a no-code pipeline designer.

### Cited Findings

**Data engineering (Lakeflow)**

- Lakeflow Connect: 100+ managed ingestion connectors, GA, including community-built connectors (DAIS 2026) — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- ZeroBus Ingest: managed push ingestion, GA, >10 GB/s table throughput, sub-5s latency; Kafka-compatible APIs in beta — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Spark Declarative Pipelines with Real-Time Mode GA, latency as low as 5 ms without a separate Flink engine — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Lakeflow Designer GA: no-code, AI-assisted pipeline builder that generates SDP code — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Lakeflow Jobs (formerly Workflows): serverless orchestration, 50+ external system integrations, GA — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- SDP handles execution graph, dependency ordering, parallelism, checkpoints and retries; Python and SQL APIs; batch and streaming — [Spark 4.1.0 release notes](https://spark.apache.org/releases/spark-release-4.1.0.html); [Databricks donation PR](https://www.databricks.com/company/newsroom/press-releases/databricks-donates-declarative-pipelines-apache-sparktm-open-source)

**SQL / BI / real-time**

- Serverless SQL warehouses sized 2X-Small (4 DBU/h) through 2X-Large (144 DBU/h); X-Small 6, Small 12, Medium 24, Large 40, X-Large 80 — [Databricks pricing docs (AWS)](https://docs.databricks.com/aws/resources/pricing)
- Lakehouse//RT: new real-time SQL warehouse type on Delta and Iceberg, Beta since June 16, 2026, powered by new "Reyden" engine (Beta) — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Genie Code is said to generate multi-page AI/BI dashboards; an MVP calls it "doing an amazing job with dashboarding" — [Databricks blog: Introducing Genie Code](https://databricks.com/blog/introducing-genie-code); [Databricks community MVP posts](https://community.databricks.com/t5/mvp-articles/bd-p/MVP-ARTICLES)
- Azure Databricks Excel Add-in in public preview — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

**Governance / storage (Unity Catalog, Delta, Iceberg)**

- Unity Catalog additions at DAIS 2026: Business Glossary (preview, coming soon), Domains (public preview), Metrics (core features public preview), managed Iceberg v3 tables GA unifying Delta and Iceberg data files at storage layer — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Unity Catalog now registers agents, tools and models alongside data ("Agent Registry") — [Databricks Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)
- OpenSharing (announced June 10, 2026): Linux Foundation-hosted superset of Delta Sharing extending to AI assets and on-prem sources — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

**Operational DB (Lakebase)**

- Lakebase: serverless Postgres on lake storage, autoscaling and scale-to-zero; DAIS 2026 added GA cross-cloud/cross-region DR, ~500ms git-style branching; Lakebase Search (Beta) hybrid vector + full-text in Postgres, 1B+ vector indexes; LTAP (single-copy OLTP+analytics, rows to columnar Delta/Iceberg) announced "coming soon" — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Lakebase exceeded $100M run-rate revenue (Aug 2026) — [Databricks press release](https://www.databricks.com/company/newsroom/press-releases/databricks-grows-80-yoy-surpasses-7b-revenue-run-rate-scales)

**ML / AI**

- AI Runtime: serverless GPU compute with multi-node support, public preview — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Genie Code for ML (public preview) integrates with MLflow, model serving, Unity Catalog; does training, evaluation, MLflow experiment tracking, endpoint health checks, trace analysis — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/); [Introducing Genie Code](https://databricks.com/blog/introducing-genie-code)
- AI Search (Vector Search) indexes exposed via MCP and billed at AI Search pricing — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)
- Document Intelligence GA: SQL AI functions `ai_parse_document`, `ai_extract`, `ai_classify` — [Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)

**Apps / DevOps**

- Databricks Apps: App Spaces, Serverless Micro Apps (GA/new at DAIS 2026); Genie App Builder private preview — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Agents deploy to Databricks Apps with horizontal autoscaling — [Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)
- Genie Code CLI built-in skills cover Databricks CLI, Unity Catalog, Declarative Automation/Asset Bundles (DABs), Lakeflow pipelines, UC metric views — [DEV Community (third-party)](https://dev.to/saurabhanilagrawal/databricks-genie-code-cli-v051-ga-vs-cursor-claude-code-copilot-codex-omnigent-genie-one-7ob)

**Adjacent vertical products (DAIS 2026)**

- LakeBridge (free AI warehouse migration, GA), CustomerLake (agentic CDP, GA), Lakewatch (agentic SIEM, GA), intent to acquire Panther — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

**Scale**

- > $7B revenue run-rate, >80% YoY growth, $190B valuation after $5B round (Aug 13, 2026); Lakehouse (DBSQL) at $1.5B run-rate growing >100%; FCF positive for FY2025 — [Databricks press release](https://www.databricks.com/company/newsroom/press-releases/databricks-grows-80-yoy-surpasses-7b-revenue-run-rate-scales)
- AI products crossed $1.4B run-rate (Feb 2026, older figure) — [PR Newswire Feb 2026](https://tools.prnewswire.com/en-us/live/20823/release/20260209EN83222)

### Inferences

- Minimum viable "same workflow" surface for a competitor: (1) notebook + SQL editor with an embedded agent, (2) jobs DAG orchestrator, (3) declarative pipelines (SDP is now Apache-licensed, so this can be built on directly), (4) ingestion connectors, (5) SQL engine + dashboards, (6) catalog with permissions/lineage over Delta/Iceberg, (7) MLflow tracking/serving, (8) deploy-as-code CLI/bundles. Lakebase, Apps, SIEM, CDP are newer expansions, not core daily workflows.
- The DBSQL ($1.5B run-rate) and data-engineering surfaces are the money engine; AI products are a growing but smaller share.

### Gaps

- No authoritative per-surface usage data ("which are most heavily used"); Databricks only discloses product run-rates for DBSQL, Lakebase and aggregate AI products. Ranking above is inference.
- Most DAIS 2026 status labels come from the Flexera recap (page truncated partway through Day 2); not every label was cross-checked against docs.

## 2. What Databricks' AI/agent features actually do, and model choice

### Takeaway

Databricks now has two AI layers: (a) **first-party agents it runs for you** (Genie Code for builders, Genie One/Genie Agents for business users, Genie ZeroOps for operations) where Databricks picks and routes the models; and (b) **Agent Bricks**, a platform to build your own agents with any model (OpenAI, Anthropic, Gemini, Qwen, Kimi, Grok) and any harness (LangGraph, CrewAI, Claude Code SDK, OpenAI Agents SDK). Bring-your-own-model is supported for agents you build, but there is no documented way to plug your own model/API key or local model into Genie Code itself; external coding agents are instead routed through Databricks' gateway (`ug claude`).

### Cited Findings

**Genie Code (formerly Databricks Assistant)**

- GA March 11, 2026; panel in notebooks, SQL editor, Lakeflow Pipelines editor; builds pipelines, debugs failures, generates multi-page dashboards, plans multi-step tasks across notebooks/dashboards/Lakeflow, finds datasets via UC metadata, ML training/eval with MLflow; "background agents" listed as coming soon at launch — [Introducing Genie Code](https://databricks.com/blog/introducing-genie-code)
- Models: "routes tasks across multiple models", frontier LLMs, OSS or custom Databricks-hosted models; no BYO model mentioned — [Introducing Genie Code](https://databricks.com/blog/introducing-genie-code)
- Vendor benchmark: 77.1% vs 32.1% for "a leading coding agent using Databricks MCP servers" on internal data-science tasks (unverified, vendor-run) — [Introducing Genie Code](https://databricks.com/blog/introducing-genie-code)
- Docs: works as an autonomous agent by default; "not intended to be a general-purpose programming assistant", aimed at code that runs on Databricks compute; recommend reviewing code because it "can sometimes make mistakes" — [Databricks docs: Use Genie Code](https://docs.databricks.com/aws/en/notebooks/use-databricks-assistant)
- Earlier "Data Science Agent" (Assistant agent mode, beta 2025): explores data, runs code, fixes errors from one prompt; with user approval searches tables, edits notebooks, runs cells, reads outputs (older, 2025) — [Databricks docs: DS agent](https://docs.databricks.com/aws/en/notebooks/ds-agent); [Databricks blog](https://www.databricks.com/blog/introducing-databricks-assistant-data-science-agent)
- Older FAQ explicitly: "Can I bring my own API key for my model or host my own models? Not at this time." (pre-2026; no newer source reverses it for Genie Code) — [Databricks Assistant FAQ](https://docs.databricks.com/en/notebooks/notebook-assistant-faq)
- Personalization (June 1, 2026): global instructions; auto-reads repo AGENTS.md / CLAUDE.md; Markdown skills (user folder + admin-shared `Workspace/.assistant/skills/`), can auto-generate a skill from a completed workflow; MCP servers (managed, external via UC, custom on Apps) admin-gated; managed OAuth for Google Drive/SharePoint/GitHub in beta. Limitation: instructions are global, not per-language/task — [Databricks blog: Personalizing Genie Code](https://www.databricks.com/blog/personalizing-genie-code-instructions-skills-memory-and-mcp)
- MCP only supported in Genie Code Agent mode — [Databricks docs: Connect Genie Code to MCP](https://docs.databricks.com/aws/en/assistant/mcp)
- Genie Code CLI (`genie`, v0.5.1 "GA" per third party, Nov 2026): terminal agent preloaded with Databricks skills; runs on Databricks models under a unified Genie budget, no API keys needed; `genie mcp add`; `/import` of Cursor configs. `ug claude`, `ug codex`, `ug copilot` launch those third-party agents with inference routed through Unity Gateway — [DEV Community (third-party, no official doc cited)](https://dev.to/saurabhanilagrawal/databricks-genie-code-cli-v051-ga-vs-cursor-claude-code-copilot-codex-omnigent-genie-one-7ob); [Databricks community thread](https://community.databricks.com/t5/genie-hub/what-is-genie-code-cli-and-when-should-i-use-it/td-p/178322)
- Third-party guide says Genie Code uses Azure OpenAI, OpenAI-on-Databricks and Anthropic-on-Databricks hosted models, but docs don't name specific Claude versions — [ChatForest guide](https://chatforest.com/builders-log/databricks-genie-code-agentic-data-engineering-mcp-builder-guide/)

**Genie family (business users / ops)**

- Genie One (GA, web/iOS/Android): unified agentic interface for business users connected to 50+ enterprise apps; finds a Genie Agent or data asset, writes/runs SQL, cites sources; $10/month free tokens per user — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/); [DEV Community](https://dev.to/saurabhanilagrawal/databricks-genie-code-cli-v051-ga-vs-cursor-claude-code-copilot-codex-omnigent-genie-one-7ob)
- Genie Agents (GA): save a Genie One conversation as reusable shareable agent; Genie Ontology (preview): auto-built knowledge graph/"living context graph" (OntoRank) — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Genie ZeroOps (preview) / ZeroOps for ML (public preview): monitors pipelines/models, root-causes and proposes fixes requiring human approval — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Genie in Teams / M365 Copilot: Beta — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

**Agent Bricks / Mosaic AI Agent Framework (build-your-own)**

- Models: OpenAI, Anthropic, Gemini, Qwen, Kimi; Grok via SpaceX/xAI partnership; custom models via prompt optimization, fine-tuning, RL on AI Runtime; claims a custom RL data agent competitive with Opus/Sonnet on internal Genie tasks at lower cost — [Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)
- Harnesses: LangGraph, Agno, CrewAI, Claude Code SDK, OpenAI Agents SDK; 100k+ agents built; 1+ quadrillion tokens/yr — [Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)
- Managed agent memory on Lakebase; Databricks Sandbox (isolated microVMs, downscoped UC access) for code exec/subagents; Agent Tools (governed search; doc-search subagent "3x faster"); traces stored in lakehouse with Lakewatch PII alerts; contextual policies in SQL (Python "soon") with human-approval gates — [Agent Bricks DAIS 2026 blog](https://www.databricks.com/blog/agent-bricks-dais-2026)
- Omnigent: open-source (Apache 2.0) "meta-harness" orchestrating multiple agent harnesses (Claude Code, Codex, Cursor, Pi); managed version in Beta — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/); [DEV Community](https://dev.to/saurabhanilagrawal/databricks-genie-code-cli-v051-ga-vs-cursor-claude-code-copilot-codex-omnigent-genie-one-7ob)
- Unity AI Gateway GA: spend caps/budgets per user/group, smart routing, contextual security policies, MCP registry, MLflow tracing; existing Databricks commits can pay for OpenAI/Anthropic/Gemini tokens; described as open-sourced into Unity Catalog/MLflow — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- Free Edition expanded to include Genie Code, serverless GPUs, Lakebase, Agent Bricks, Lakeflow Designer; >500k users — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

### Inferences

- Model choice exists, but always mediated by Databricks (hosted endpoints or the Unity Gateway billing/governance layer). The strategic play is to own the governance + billing chokepoint for tokens, not the model. A truly BYO-key / local-model (e.g. Ollama) agent is not documented anywhere for Genie Code.
- Databricks has already conceded that users want Claude Code/Codex/Cursor: `ug claude`, Omnigent, AGENTS.md/CLAUDE.md support. The differentiation it claims is context (UC metadata, Genie Ontology) and governance, not the harness.
- Gap for an agentic-first OSS competitor: (1) agent that runs with any model incl. local, user's own keys, no platform token markup; (2) agent-native from the start (Databricks bolts agents onto notebook/UI-first surfaces); (3) portable, open governance/context layer not tied to DBUs; (4) self-hostable everything (Genie Code, Genie Ontology, ZeroOps, Sandbox are proprietary).

### Gaps

- No official doc found listing the exact models behind Genie Code, nor a current statement on BYO keys for it (the "not at this time" FAQ predates 2026).
- Genie Code pricing (the "unified Genie budget") not found in primary sources.
- Exact GA/preview status of Agent memory, Sandbox, Agent Registry not stated in the primary blog.

## 3. MCP support and limitations

### Takeaway

Databricks is heavily MCP-oriented: it hosts governed "system.ai" MCP servers (Genie One, DBSQL, web search, sandbox, plus Slack/GitHub/Atlassian/Google/M365 connectors), legacy workspace MCP endpoints (Genie, Vector/AI Search, SQL, UC functions), registers external MCP servers in Unity Catalog, hosts custom MCP on Apps, and ships a Docs MCP server + agent skills for external coding agents. Much is still Beta/Preview and governance coverage is uneven.

### Cited Findings

- Unity Gateway MCPs at `https://<workspace>/ai-gateway/mcp-services/<name>`: `system.ai.genie_one_mcp` (GA), `system.ai.dbsql` (Beta), `system.ai.web_search` (Beta), `system.ai.sandbox` (Beta); external services `system.ai.slack/github/atlassian/asana/google_drive/google_calendar/gmail/microsoft_365` — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)
- Workspace endpoints (Public Preview): Genie Agent, AI Search index, Databricks SQL, UC functions — these bypass Unity Gateway so grants/policies/guardrails don't apply — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)
- Limitations: web_search unavailable in HIPAA/BAA workspaces; sandbox network egress not guaranteed (no reliable package installs/API calls); web_search & sandbox unavailable to consumer-access-only users; Beta MCPs need account admin to enable "Enhanced Unity Gateway" preview — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)
- External MCP registration (MCP Services): no SQL DDL (`CREATE MCP SERVICE` not available); only external servers registrable; no exclusion patterns in tool filtering; external connections use shared credentials for all users; only in Model Serving regions; Unity Catalog Global Search doesn't surface MCP Services — [Databricks MCP Services docs](https://docs.databricks.com/aws/en/agents/mcp/mcp-services); [External MCP servers](https://docs.databricks.com/aws/en/ai-gateway/register-mcp-service)
- Claude Code, Codex, Cursor listed as clients for Unity Gateway MCPs — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)
- AI Dev Kit (Field Engineering, GitHub) gives Claude Code/Cursor an MCP server + skills; its skills are now deprecated in favor of "Databricks agent skills" installed via `databricks aitools install`; a Docs MCP server adds Databricks docs to any coding agent — [AI Dev Kit GitHub](https://github.com/databricks-solutions/ai-dev-kit); [Databricks agent skills docs](https://docs.databricks.com/agent-skills/); [Databricks Docs MCP server](https://developers.databricks.com/docs/tools/ai-tools/docs-mcp-server)
- Pricing for MCP calls: UC functions billed at serverless compute, DBSQL at DBSQL pricing, AI Search at its pricing — [Databricks managed MCP docs](https://docs.databricks.com/aws/en/generative-ai/mcp/managed-mcp)

### Inferences

- External agents get Databricks _tools_ via MCP but Databricks claims its own Genie Code beats them 77% vs 32% — i.e., Databricks keeps the best context (ontology, internal tools) inside its first-party agent. A competitor whose context layer is fully exposed via open MCP to any agent would be a clear differentiator.
- Two-tier governance (Gateway vs. bypassing workspace endpoints) and shared credentials on external MCPs are real enterprise gaps.

### Gaps

- No independent reports found on MCP reliability/latency or on the custom-MCP-on-Apps experience.

## 4. Common user complaints

### Takeaway

Persistent themes: cost unpredictability and DBU markup, slow classic cluster startup, lock-in via exit costs, opaque pricing estimates, and complex configuration. Evidence for AI-assistant quality complaints is thin; most available commentary is vendor/MVP content.

### Cited Findings

- G2 reviewer: Databricks needs more accountability for pricing accuracy; advises being "very cautious" with pricing estimates; G2 rates perceived cost "$$$$" — [G2 Databricks pricing/reviews](https://www.g2.com/products/databricks/pricing)
- Costs climb when jobs run long or clusters are mis-sized; autoscaling config is unintuitive; AWS Marketplace reviewer calls it expensive — [AWS Marketplace reviews](https://aws.amazon.com/marketplace/reviews/reviews-list/prodview-7kp23k3gswpfq?page=2); [G2 review](https://www.g2.com/survey_responses/databricks-review-13181721)
- Reddit r/databricks "What do you dislike about Databricks?" (Oct 2024, older): a user computed DBUs as ~600% markup over raw cloud VM cost (unverified); VM charges begin at provisioning before cluster usable — [r/databricks thread via redlib](https://redlib.hackliberty.org/r/databricks/comments/1g4eqao/what_do_you_dislike_about_databricks/ls45wff/?context=3) (could not be fetched directly; from search snippet)
- Cluster startup: G2 reviewer says waiting for clusters breaks small dev iterations; community thread reports job compute taking 20-35 min vs normal 5-6 min — [Databricks community thread](https://community.databricks.com/t5/data-engineering/databricks-cluster-random-slow-start-times/m-p/79405)
- Lock-in framed as exit cost; Sacra describes high switching costs — [Sacra](https://sacra.com/chat/h/209b7ba3-ca63-4ea4-8a09-2af959ab6fa1)
- Practitioner analysis: poor fit for small startups without existing Databricks spend — [Enterprise DNA](https://enterprisedna.co/resources/blog/practitioner-databricks-ai)
- HN: user asking for cheaper Databricks alternatives — [HN comment](https://sveltekit-hacker-news-pwa.vercel.app/item/44960345)
- Genie Code: MVP warns permissions/environment boundaries matter once assistant takes actions; another notes simple edits "almost free" but heavier agentic actions incur compute cost — [Databricks community MVP articles](https://community.databricks.com/t5/mvp-articles/practical-observations-on-working-with-databricks-genie-code/td-p/151803)
- CEO Ghodsi admitted DBRX training cluster cost ~$20M of which only ~$4M went to the actual run (June 16, 2026) — [Newcomer](https://www.newcomer.co/p/databricks-ceo-ali-ghodsi-a-costly)

### Inferences

- Cost opacity + agent token spend layered on DBUs is a natural wedge for a BYO-model OSS platform ("pay your model provider directly, no markup").
- Serverless reduces startup complaints but increases cost-predictability concerns.

### Gaps

- Could not retrieve current (2026) Reddit r/dataengineering or r/databricks threads directly; HN coverage of Databricks complaints in 2026 not found. Specific complaints about Genie Code quality from end users not found—only vendor/MVP content.
- Notebook UX complaints not sourced in this round.

## 5. Pricing model and open-source pieces

### Takeaway

Pricing is DBU-based (per-second consumption, multiplier per SKU/size, plus cloud VM cost on classic compute; serverless bundles infra). List rates roughly $0.30/DBU classic jobs, ~$0.35-0.47 serverless jobs/pipelines, ~$0.70 serverless SQL (Premium, varies by cloud/region). Open source pieces: Delta Lake, MLflow, Unity Catalog OSS, Spark Declarative Pipelines (in Spark 4.1), Delta Sharing → OpenSharing, Omnigent, LTAP Writer (coming), and parts of Unity AI Gateway.

### Cited Findings

- Serverless SQL ~$0.70/DBU incl. cloud instance cost; serverless jobs/pipelines $0.45 (Azure) with other guides citing $0.35 (AWS)/$0.47 (Azure); classic Jobs Compute $0.30/DBU Premium — [Databricks answers](https://answers.databricks.com/does-serverless-pricing-work); [Activepieces 2026 guide](https://www.activepieces.com/blog/databricks-pricing-dbu-rates-and-costs-2026-guide); [Azure Databricks pricing docs](https://learn.microsoft.com/en-us/azure/databricks/resources/pricing)
- Serverless Jobs and Serverless Lakeflow Declarative Pipelines at 1X multiplier — [Databricks pricing docs](https://docs.databricks.com/aws/resources/pricing)
- Unity Gateway budgets per group/user; Databricks commitments usable for OpenAI/Anthropic/Gemini tokens; Genie One $10/user/month free tokens — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)
- SDP donated June 11, 2025 (SPIP-51727), shipped in Apache Spark 4.1.0, available in DBR 18.0 — [Databricks press release](https://www.databricks.com/company/newsroom/press-releases/databricks-donates-declarative-pipelines-apache-sparktm-open-source); [Spark 4.1.0 release](https://spark.apache.org/releases/spark-release-4.1.0.html)
- Omnigent Apache 2.0; OpenSharing at Linux Foundation; LTAP Writer Library open source "coming soon"; Unity AI Gateway "open sourced as part of Unity Catalog and MLflow" — [Flexera recap](https://www.flexera.com/blog/perspectives/databricks-data-ai-summit-2026/)

### Inferences

- The OSS stack (Spark+SDP, Delta/Iceberg, UC OSS, MLflow, Omnigent) is enough for a competitor to assemble the engine/format/catalog/ML layers; the proprietary moats are Photon/Reyden engines, serverless ops, Genie Code/Ontology/ZeroOps, Lakeflow Connect connectors, and the AI/BI + Genie UX.

### Gaps

- Unity Catalog OSS and MLflow 3 current-version details not verified in this round (known from prior knowledge only: UC OSS open-sourced June 2024, MLflow 3 released June 2025 — unverified here).
- Official Databricks list-price page not fetched; dollar figures are from third-party guides plus Databricks answers page.
- Model Serving / Genie token per-unit pricing not found.
