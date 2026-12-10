# Competitive Landscape: Agentic / AI-First Data Platforms and Data-Engineering Agents (as of Dec 2026)

Research date: 2026-12-07. Positioning target: "an open-source, agentic-first, bring-your-own-model (BYOM) Databricks alternative." GitHub star counts were pulled live from the GitHub API on 2026-12-07 (see the repo URLs cited).

## Incumbent platforms' agent features (Databricks, Snowflake, Google, Microsoft, AWS, MotherDuck) and BYO-model support

### Takeaway

Every major platform shipped GA data agents in 2025-2026: chat/analytics agents, coding/data-engineering agents, and MCP endpoints. In all of them the platform's own agent runs on a model the vendor picks: Claude for Snowflake, Gemini for Google, GPT for Microsoft Fabric, and Databricks-provided models for Genie Code. BYOM exists only one level down, in developer frameworks (Databricks Agent Bricks, Azure Foundry) or by having external agents such as Claude Code or Cursor call the platform over MCP. The incumbents are also opening outward: Databricks open-sourced Omnigent, and Snowflake ships Cortex Code as an MCP server and a Claude Code plugin. That weakens "open/MCP" as a differentiator on its own.

### Cited Findings

**Databricks**

- Agent Bricks is the developer platform where you can "bring your own agent code and model", use any framework or harness, and switch models without rewriting the agent. — [Databricks docs: What is Agent Bricks?](https://docs.databricks.com/aws/en/agents/concepts/)
- Genie Code (the data-engineering/coding agent) does not appear to support BYOM. A community thread says it is not exposed as BYOM, and the Genie Code CLI uses Databricks-provided models. One third-party source says the Genie Code CLI went GA on 2026-11-18 and the Agent Bricks CLI entered beta on 2026-09-29. These dates are unverified against Databricks release notes. — [Brickster: Agent Bricks CLI vs Genie Code CLI](https://www.brickster.ai/articles/agent-bricks-cli-vs-genie-code-cli-vs-unity-gateway-cli); [Databricks Community: Genie code customization](https://community.databricks.com/t5/data-engineering/genie-code-customization/td-p/158697)
- Genie spaces were renamed "Genie Agents" in July 2026. — [noeldcosta.com Genie/Agent Bricks guide](https://noeldcosta.com/databricks-genie-agent-bricks/)
- Data + AI Summit 2026 (June):
  - Databricks open-sourced **Omnigent** (Apache 2.0), an orchestration layer for multi-model, multi-framework agents. A hosted version is in managed beta.
  - It announced **LTAP**, a unified transactional plus analytical architecture.
  - It announced **OpenSharing**, a Linux Foundation project that evolves Delta Sharing to cover agent skills, models, and unstructured data.
    — [SecurityBrief](https://securitybrief.co.uk/story/databricks-launches-open-source-omnigent-for-ai-agents); [Brickster Newsletter #6](https://www.brickster.ai/newsletter/2026-06-16-omnigent-data-ai-summit); [LetsDataScience](https://letsdatascience.com/news/databricks-introduces-opensharing-for-agentic-data-9fa1f755)
- Databricks' valuation is reported as $134B (Series L, Feb 2026). — [Data Workers Agentic DE Index Q4 2026](https://dataworkers.io/agentic-data-engineering-index/)
- Databricks Field Engineering maintains an "AI dev kit" for coding agents, with about 2.0k GitHub stars. — [GitHub databricks-solutions/ai-dev-kit](https://github.com/databricks-solutions/ai-dev-kit)

**Snowflake**

- Snowflake Intelligence and Cortex Agents went GA in November 2025.
  - Snowflake Intelligence is available to more than 12,000 organizations.
  - Before GA, more than 1,000 customers had deployed over 15,000 agents.
  - It reportedly runs on Claude, and Anthropic's president co-keynoted Summit 2026.
    — [ChatForest Summit 26 recap](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/) (secondary source)
- Cortex Code, Snowflake's coding agent:
  - The CLI went GA in February 2026, and Cortex Code in Snowsight went GA on 2026-03-09.
  - It reportedly reached more than 50% of Snowflake customers by April 2026.
  - It ships as a CLI, a VS Code extension (private preview), a Claude Code plugin (preview), an MCP server, and through Agent Client Protocol (ACP) in more than 30 editors.
    — [Snowflake release note 2026-03-09](https://docs.snowflake.com/en/release-notes/2026/other/2026-03-09-cortex-code-snowsight-ga); [ChatForest recap](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/)
- Cortex Agents release timeline:
  - Coding Agent GA on 2026-08-26.
  - Code execution tool GA on 2026-10-05.
  - Cortex Agents and MCP servers in Native Apps GA on 2026-08-07.
  - Sandboxed code and file tools become default on every Cortex Agents request from 2026-12-09; admins can defer until 2027-02-20.
    — [Snowflake release notes: Coding Agent GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-08-26-cortex-agents-coding-agent-ga); [code execution GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-10-05-cortex-agents-code-execution-tool-ga); [Native Apps agents/MCP GA](https://docs.snowflake.com/en/release-notes/2026/other/2026-08-07-native-apps-agents-mcp-ga); [Superpower Daily](https://superpowerdaily.com/posts/snowflake-will-give-every-cortex-ai-agent-request-code-running-tools-by-default)
- Acquisitions and integration:
  - Snowflake acquired TensorStax, a data-engineering-agent startup, in February 2026. — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)
  - It also acquired Natoma, an MCP gateway. — [ChatForest recap](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/)
  - Openflow, its managed NiFi integration service with a BYOC data plane, is GA on AWS, Azure, and GCP. — [ChatForest recap](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/)
- The Snowflake-Labs MCP repo has about 300 stars, and its last push was in May 2026. That suggests Snowflake's focus moved to the managed and Cortex Code MCP. — [GitHub Snowflake-Labs/mcp](https://github.com/Snowflake-Labs/mcp)

**Google (BigQuery / Dataplex)**

- BigQuery Data Engineering Agent:
  - Previewed on 2025-11-04 and went GA on 2026-04-22.
  - Works in BigQuery pipelines and Dataform.
  - Uses Dataplex metadata for data-quality assertions and PII column encryption.
  - Integrated BigQuery Graph context in October 2026.
    — [Google Cloud blog](https://cloud.google.com/blog/products/data-analytics/exploring-the-data-engineering-agent-in-bigquery); [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes); [ecorpit comparison](https://ecorpit.com/bigquery-data-engineering-agent-vs-dbt-dataform-2026/)
- The Data Science Agent (Colab Enterprise and BigQuery) is reported GA in a release note, but other entries still say Preview. — [BigQuery release notes](https://docs.cloud.google.com/bigquery/docs/release-notes)
- Dataplex was rebranded "Knowledge Catalog" at Next 2026 and repositioned as the context backend for agents. — [Rittman Analytics Next 2026 recap](https://blog.rittmananalytics.com/google-next-2026-whats-new-for-looker-bigquery-data-platforms-and-agentic-analytics-732cb3c1aa1b?gi=9727dfc16e74)
- The Data Engineering Agent's model is Gemini, with no BYOM. — [Datus comparison](https://datus.ai/blog/what-is-data-engineering-agent-2026/)
- Google's open-source MCP Toolbox for Databases (Apache-2.0) has about 17.2k stars and is very active. It is the strongest vendor open-source MCP server for databases. — [GitHub googleapis/mcp-toolbox](https://github.com/googleapis/mcp-toolbox)

**Microsoft Fabric**

- Fabric data agents can be called from Azure AI Foundry agents over MCP. The model is chosen on the Foundry side. — [MS Learn: Fabric IQ tool in Foundry](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/tools/fabric-iq)
- Fabric IQ business context is being brought into Microsoft 365 Copilot. Copilot in Power BI questions answered through Fabric data agents are being retired in favour of Copilot Studio, M365 Copilot, and MCP endpoints. — [Microsoft blog 2026-09-28](https://blogs.microsoft.com/blog/2026/09/28/new-microsoft-data-innovations-unlock-what-only-your-business-knows/); [The New Stack](https://thenewstack.io/microsoft-fabric-agent-context/)
- Fabric data agent docs say the standard runtime moves to a Microsoft-selected GPT model ("GPT-5.6 Terra"). No customer BYOM is documented for the data agent itself. This is from a search summary of MS docs and was not directly verified. — [Copilot in Fabric overview](https://learn.microsoft.com/fabric/get-started/copilot-fabric-overview)

**AWS**

- Amazon SageMaker Data Agent:
  - Launched at re:Invent 2025 in SageMaker Unified Studio serverless notebooks.
  - Added to the Query Editor (NL-to-SQL and query debugging) in March 2026.
  - Added charting, Snowflake data sources, and materialized views in March/April 2026.
  - Added IAM Identity Center domains in May 2026.
  - Added business-context grounding in June 2026.
    — [AWS: Introducing SageMaker Data Agent (Nov 2025)](https://aws.amazon.com/about-aws/whats-new/2025/11/amazon-sagemaker-data-agent-analytics-ai-ml-development); [Query Editor (Mar 2026)](https://aws.amazon.com/about-aws/whats-new/2026/03/amazon-sagemaker-data-agent-query-editor); [IdC (May 2026)](https://aws.amazon.com/about-aws/whats-new/2026/05/amazon-sagemaker-data-agent-idc/)
- No BYOM is documented, and I found no re:Invent 2026 data-agent announcements (see Gaps).

**MotherDuck**

- The remote MCP server at api.motherduck.com/mcp lets agents:
  - run SQL,
  - create "Dives" (interactive visualizations; public preview Feb 2026; embedding included on Business plans),
  - manage "Flights" (scheduled Python jobs).
    MotherDuck also publishes "Agent Skills". Its model-agnostic posture is that any MCP client can drive it. — [MotherDuck MCP docs](https://motherduck.com/docs/sql-reference/mcp/); [Introducing Embedded Dives](https://motherduck.com/blog/introducing-embedded-dives/); [MCP to Agent Skills](https://motherduck.com/blog/motherduck-agent-skills/)
- The local DuckDB/MotherDuck MCP server (MIT) has about 550 stars. — [GitHub motherduckdb/mcp-server-motherduck](https://github.com/motherduckdb/mcp-server-motherduck)

### Inferences

- Incumbents are converging on the same three-layer pattern:
  - a governed catalog or "context layer" (Unity Catalog, Horizon/Polaris, Knowledge Catalog, Fabric IQ),
  - a first-party agent on a vendor-chosen model,
  - MCP/ACP endpoints so external agents can come in.
- The remaining lock-in is the compute plus catalog plus billing, not the agent UI. A BYOM pitch therefore has to be about control of cost, data residency, and model choice for the platform's own agents, not just "works with Claude Code".
- Likely incumbent responses to an OSS agentic-first entrant:
  - Databricks: open-source more pieces (Omnigent, Unity Catalog OSS, OpenSharing) and use Agent Bricks for BYOM.
  - Snowflake: deepen the Anthropic partnership and make Cortex Code ubiquitous across editors.
  - Google: commoditize with the free MCP Toolbox.
  - All of them: bundle agent features into compute pricing, so the agent feels "free".

### Gaps

- No official pricing found for Cortex Code, Genie Code, the BigQuery DE Agent, or the SageMaker Data Agent; most seem bundled into compute or credits.
- Could not confirm whether Snowflake Cortex Agents let customers select non-Snowflake-hosted models (Cortex supports multiple hosted models, but true BYOM endpoints are unverified).
- No re:Invent 2026 (early Dec 2026) data-agent announcements were found; the search returned only 2025 to mid-2026 items.
- Microsoft "GPT-5.6 Terra" naming comes from a search-engine summary and was not verified on the page.

## Startups building AI data engineers / data agents: positioning, funding, traction

### Takeaway

The startup field is crowded but fragmented, and most players are thin layers on top of someone else's warehouse.

- Pipeline/DE agents: Upriver, Alkera, Ascend, Altimate, Datus, Data Workers.
- Analytics/BI agents: Hex, nao, Wren AI, Julius, Fabi, Omni.
- Agent-safe compute/lakehouse: Bauplan, Tower.

Only Hex has raised a large 2026 round ($100M at $1.2B). An independent-ish index from September 2026 grades no vendor above autonomy L3 on documented evidence. Several 2024-25 data-agent startups have already pivoted away: Ardent, Velum, Mica.

### Cited Findings

**Hex**

- Raised $100M at a $1.2B valuation on 2026-10-27, led by Peak XV and 137 Ventures. The round came with Hex 4.0, which was rebuilt as agent-first.
- Hex is used by more than 2,500 companies, and it raised $70M in May 2025.
  — [WOWTALE](https://en.wowtale.net/2026/10/30/235778/); [usagepricing.com](https://www.usagepricing.com/blueprint/activity/hex-2026-10-27-100m-funding-round); [Crypto Briefing](https://cryptobriefing.com/hex-100-million-series-d-ai-agents/)

**Upriver**

- $14M seed (June 2026) from Valley Capital Partners and Hetz Ventures.
- Its agent connects to Snowflake, Databricks, BigQuery, Airflow, and dbt, and it builds, validates, and repairs pipelines. It is proprietary and SOC 2 Type 2.
  — [The Next Web](https://thenextweb.com/news/upriver-14m-seed-ai-data-engineering); [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)

**Alkera**

- YC S26 data-engineering agent (CLI and IDE, column-level lineage, "living knowledge base").
- Claims #1 on DataAgentBench at 83.28%.
- Pricing tiers: $0, $50, $250, and custom. It is proprietary.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [extruct YC S26 list](https://www.extruct.ai/data-room/ycombinator-companies-s26/)

**Altimate AI**

- Builds dbt pipelines, migrations, and warehouse optimization.
- Raised $2M (2022 Form D).
- The `altimate-code` harness is MIT-licensed with about 825 stars and describes itself as an "open-source agentic data engineering harness … 100+ tools".
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [GitHub AltimateAI/altimate-code](https://github.com/AltimateAI/altimate-code)

**Datus**

- Apache-2.0 open-source data-engineering agent with a "Context Engine" (stores SQL, schemas, semantics, and past questions) and a semantic compiler.
- Multi-model (BYOM). Interfaces are CLI, chat, API, and a hosted Studio. It supports Snowflake, StarRocks, BigQuery, DuckDB, and Postgres.
- About 1.97k stars.
  — [Datus blog](https://datus.ai/blog/what-is-data-engineering-agent-2026/); [GitHub Datus-ai/Datus-agent](https://github.com/Datus-ai/Datus-agent)

**Data Workers**

- "Agentic data platform" with an Apache-2.0 community core (11 agents, 160+ MCP tools). It runs inside Claude Code, Cursor, Codex CLI, and other MCP clients, so it is effectively BYOM.
- Pricing: free core, a $7,500 pilot, and plans from $1,000/mo. Only 12 stars, so early stage.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)

**nao Labs**

- Open-source "agentic BI" / text-to-SQL that is self-hosted with your own API key.
- Raised about $500K (July 2025). About 2.06k stars.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [GitHub getnao/nao](https://github.com/getnao/nao)

**Wren AI**

- Open-core GenBI on an open context engine. Last known funding was a $3.5M pre-A (2022).
- Pricing: Free, $179/mo, and $559/mo. About 18.5k stars.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [GitHub Canner/WrenAI](https://github.com/Canner/WrenAI)

**Ascend.io**

- Agent "Otto" plus DataOps agents, with a Developer Plan launched October 2025.
- Usage-based pricing in Ascend Credits (1 credit = 2 vCPU-hours). Reported tiers run from $35 to $225/mo, with Team/Business at $750 to $1,500/mo. Sources disagree.
- Proprietary; the community repo has only 6 stars.
  — [EIN Presswire](https://www.einpresswire.com/article/855593710/ascend-io-launches-agentic-data-engineering-developer-plan-opens-free-access-to-ai-native-data-platform); [Ascend blog](https://www.ascend.io/blog/ascend-io-introduces-industry-first-dataops-agents-automating-data-pipeline-operations-with-ai); [G2](https://www.g2.com/products/ascend-io-ascend-io/reviews); [FitGap](https://us.fitgap.com/products/027619/ascend-io)

**Bauplan**

- "Agentic lakehouse": Iceberg on S3, serverless SQL/Python, and git-style data branching, so agent writes happen on branches and merge only after deterministic verification.
- Its MCP server is MIT-licensed and in beta.
- It has strong research output (arXiv papers on "proof-carrying" agents and trustworthy AI in the agentic lakehouse). The SDK repo has about 31 stars.
  — [Bauplan MCP post](https://bauplanlabs.com/post/bauplans-mcp-server); [arXiv 2510.09567](https://arxiv.org/html/2510.09567v1); [arXiv 2511.16402](https://arxiv.org/html/2511.16402); [Bauplan agent docs](https://docs.bauplanlabs.com/agents/overview)

**Tower.dev**

- "Next generation compute platform for the post-modern data stack." The CLI is MIT-licensed with about 42 stars. No 2026 funding was found.
  — [GitHub tower/tower-cli](https://github.com/tower/tower-cli)

**Recce**

- AI review agent for dbt PRs with an Apache-2.0 core (about 484 stars).
- Raised $4M (April 2025). Team plan is $250/mo.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [GitHub DataRecce/recce](https://github.com/DataRecce/recce)

**Adjacent observability, quality, and catalog vendors adding agents**

- Validio: $30M Series A (March 2026).
- Monte Carlo: troubleshooting agent; $236M raised in total.
- Atlan: Context Engineering Studio.
- Ataccama: ONE AI Agent.
- Datafold: migration agent and MCP.
- OpenMetadata/Collate: repositioned as an "Open Context Layer"; Apache-2.0, about 16k stars.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/); [GitHub OpenMetadata](https://github.com/open-metadata/OpenMetadata)

**Pivots and failures**

- Ardent AI pivoted to Postgres branching for coding agents; its DE-Bench is AGPL.
- Velum Labs (YC W26) pivoted to a model router.
- Mica AI (YC S24) pivoted to agent governance.
  — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)

**Other agents**

- Zeit (autonomous data engineer for business systems): about $5.8M raised, seed in September 2026. The source is an aggregator and is unverified. — [search summary; aggregator listing, unverified](https://newmarketpitch.com/blogs/news/agentic-ai-top-startups-fundraising)
- Corelayer (YC W26): AI production engineer that monitors data and infrastructure. — [Corelayer](https://www.corelayer.com/news/corelayer-y-combinator-launch-2026)
- OSSUS: self-healing data infrastructure. — [extruct YC S26](https://www.extruct.ai/data-room/ycombinator-companies-s26/)
- Actioneer claims #1 on DABstep with no public run record, and says it can run on open-source models on-prem. — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)

**Autonomy grading**

- The Data Workers Index (2026-09-09, 21 vendors, six-level autonomy scale) found nobody graded L4/L5 on documented evidence. Caveat: the publisher grades itself, so it has a conflict of interest. — [Data Workers Index](https://dataworkers.io/agentic-data-engineering-index/)

### Inferences

- Almost no startup is building the whole platform: storage, compute, catalog, orchestration, and agents, open source, with BYOM. They are either:
  - agents on top of incumbents (Upriver, Alkera, Altimate, Datus, Data Workers), which keeps them dependent on Snowflake/Databricks and exposed to bundled first-party agents; or
  - proprietary agent-safe compute (Bauplan, Tower, Ascend, MotherDuck).
- Bauplan is the closest conceptual competitor: an agent-native lakehouse with branching and verification. But it is closed-source SaaS with a small OSS footprint.
- The pivots and the "no L4" finding suggest standalone agent-wrapper companies are fragile, which is consistent with incumbents bundling.

### Gaps

- No 2026 funding data found for Bauplan, Tower, Definite, Datacoves, Paradime, Keebo, Fabi.ai, Julius AI, Omni, Moonlit, Genesis Computing, or Vanna's company. These were not individually searched due to the tool-call budget.
- TensorStax acquisition terms are undisclosed.
- Alkera's DataAgentBench claim is self-reported.

## Open-source agentic data projects and the MCP ecosystem for data

### Takeaway

Open-source activity clusters in three places:

- text-to-SQL / GenBI: Vanna about 23.8k stars, Wren AI about 18.5k, PandasAI about 24k but stale since Oct 2025;
- agent-friendly notebooks: marimo, about 24k;
- database MCP servers: Google MCP Toolbox, about 17.2k.

Open-source data-engineering agents remain small: Datus about 2k, nao about 2k, Altimate-code about 0.8k, dbt-mcp about 0.6k. No credible, integrated "open-source Databricks plus agents" project exists. The OSS lakehouse components (Spark, DuckDB, Iceberg, Delta, Unity Catalog OSS, DataFusion, Lakekeeper) are mature but un-agentified and not packaged together.

### Cited Findings

GitHub stars and activity, from the GitHub API on 2026-12-07:

- **Text-to-SQL / BI agents:**
  - Vanna: 23.8k, MIT; last push 2026-02-02, so activity is slowing. — [vanna-ai/vanna](https://github.com/vanna-ai/vanna)
  - Wren AI: 18.5k; active. — [Canner/WrenAI](https://github.com/Canner/WrenAI)
  - PandasAI: 24.0k; last push 2025-10, so stale. — [sinaptik-ai/pandas-ai](https://github.com/sinaptik-ai/pandas-ai)
  - Lightdash ("Agentic BI"): 6.3k. — [lightdash](https://github.com/lightdash/lightdash)
  - Rill ("BI for humans and agents"): 3.0k. — [rilldata/rill](https://github.com/rilldata/rill)
  - Cube (semantic layer "for AI"): 21.4k. — [cube-js/cube](https://github.com/cube-js/cube)
  - Superset: 75.8k. — [apache/superset](https://github.com/apache/superset)
- **Notebooks:** marimo, 24.0k, Apache-2.0, very active. — [marimo-team/marimo](https://github.com/marimo-team/marimo)
- **DE agents:**
  - Datus: 2.0k. — [Datus-ai/Datus-agent](https://github.com/Datus-ai/Datus-agent)
  - nao: 2.1k. — [getnao/nao](https://github.com/getnao/nao)
  - altimate-code: 825. — [AltimateAI/altimate-code](https://github.com/AltimateAI/altimate-code)
  - Bruin (pipelines with SQL/Python and quality checks): 1.8k. — [bruin-data/bruin](https://github.com/bruin-data/bruin)
- **Orchestration:**
  - Airflow: 47.9k. — [apache/airflow](https://github.com/apache/airflow)
  - Dagster: 16.5k. — [dagster-io/dagster](https://github.com/dagster-io/dagster)
  - Kestra: 30.5k. — [kestra-io/kestra](https://github.com/kestra-io/kestra)
  - dlt: 6.2k. — [dlt-hub/dlt](https://github.com/dlt-hub/dlt)
- **Engines rebranding "for agents":**
  - Databend: 9.5k, "Data Agent Ready Warehouse". — [databendlabs/databend](https://github.com/databendlabs/databend)
  - Apache Doris: 16.3k, "for AI agents". — [apache/doris](https://github.com/apache/doris)
  - DuckDB: 43.9k. — [duckdb/duckdb](https://github.com/duckdb/duckdb)
  - Spark: 44.8k. — [apache/spark](https://github.com/apache/spark)
  - DataFusion: 9.8k. — [apache/datafusion](https://github.com/apache/datafusion)
- **Catalogs:**
  - Unity Catalog OSS: 3.6k. — [unitycatalog/unitycatalog](https://github.com/unitycatalog/unitycatalog)
  - Lakekeeper (Iceberg REST, Rust): 1.5k. — [lakekeeper/lakekeeper](https://github.com/lakekeeper/lakekeeper)
  - DataHub ("Context Platform"): 13.1k. — [datahub-project/datahub](https://github.com/datahub-project/datahub)
  - OpenMetadata: 16.0k. — [open-metadata/OpenMetadata](https://github.com/open-metadata/OpenMetadata)
- **Agent sandboxes:** E2B, 15.2k. — [e2b-dev/E2B](https://github.com/e2b-dev/E2B)

MCP servers:

- Google MCP Toolbox for Databases: 17.2k. — [googleapis/mcp-toolbox](https://github.com/googleapis/mcp-toolbox)
- dbt MCP: 626, Apache-2.0, active. — [dbt-labs/dbt-mcp](https://github.com/dbt-labs/dbt-mcp)
- MotherDuck/DuckDB MCP: 547. — [motherduckdb/mcp-server-motherduck](https://github.com/motherduckdb/mcp-server-motherduck)
- Snowflake-Labs MCP: 302, last push May 2026. — [Snowflake-Labs/mcp](https://github.com/Snowflake-Labs/mcp)
- Databricks ai-dev-kit: 2.0k. — [databricks-solutions/ai-dev-kit](https://github.com/databricks-solutions/ai-dev-kit)
- Bauplan MCP: MIT, beta. — [Bauplan](https://bauplanlabs.com/post/bauplans-mcp-server)
- MotherDuck remote MCP. — [MotherDuck docs](https://motherduck.com/docs/sql-reference/mcp/)
- Snowflake also offers managed MCP via Cortex Code. — [ChatForest](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/)

Other:

- Databricks Omnigent is an Apache-2.0 multi-model agent orchestration layer. — [SecurityBrief](https://securitybrief.co.uk/story/databricks-launches-open-source-omnigent-for-ai-agents)
- "Open-source Databricks alternative" searches surface modular stacks rather than integrated agentic products: Stackable (Kubernetes operators, on-prem), Spice (Rust SQL plus LLM inference), and Apache Doris. — [Stackable](https://stackable.tech/en/blog/on-prem-open-source-databricks-alternative/); [opensourcedrop](https://www.opensourcedrop.com/alternative-to/databricks)

### Inferences

- MCP for data is mostly read- and query-oriented: SQL execution, metadata, and semantic layer.
- Gaps in the MCP ecosystem:
  - safe write paths (branching, dry-run, rollback);
  - cost guardrails (query budgets);
  - cross-system lineage-aware actions (change a dbt model, then validate downstream);
  - one unified server spanning ingest, transform, orchestrate, and serve.
    Bauplan's branch-and-verify model and Snowflake's sandboxed code tools hint at where this is going.
- The Airflow and Dagster AI features were not directly researched here, but neither repo positions itself as agent-first.
- The open-source opportunity is integration: an opinionated, agent-native stack built on Iceberg/Delta, DuckDB/DataFusion/Spark, Unity Catalog or Lakekeeper, and dlt/dbt, with first-class branching and MCP. The individual pieces are commodity.

### Gaps

- Chat2DB repo stats could not be retrieved (the repo moved or was renamed).
- Airflow 3 and Dagster ("Dagster+ AI"/Compass) agent features were not researched in detail.
- LangChain SQL agent usage figures were not found. LangChain itself has 150k stars and now brands as "The agent engineering platform". — [langchain-ai/langchain](https://github.com/langchain-ai/langchain)
- Quality evaluations of individual MCP servers (security, write support) were not found.

## Evidence of demand and practitioner sentiment

### Takeaway

Demand for AI in data work is real and mainstream. Most analytics code is now AI-generated, according to the dbt 2026 survey, and Gartner names agentic data management a top 2026 trend. But trust and governance lag badly. Practitioners favour deterministic validation, branching, and human-in-the-loop over autonomous agents. That makes "safe autonomy", meaning verifiable, reversible agent actions, a stronger demand signal than "more autonomy".

### Cited Findings

- dbt Labs, 2026 State of Analytics Engineering:
  - Released 2026-04-14; 363 respondents, 73% of them practitioners.
  - Headline: "AI-driven acceleration is outpacing trust and governance". Most practitioners now generate the majority of their analytics code with AI.
  - Data quality, ownership, and governance challenges are largely unchanged.
    — [dbt Labs press release](https://www.getdbt.com/blog/new-dbt-labs-report-finds-ai-driven-acceleration-is-outpacing-trust-and-governance); [report page](https://www.getdbt.com/resources/state-of-analytics-engineering-2026)
- A third-party chart of the dbt report shows 72% prioritise AI-assisted coding versus only 24% AI pipeline management. — [koji.so chart](https://www.koji.so/visuals/state-of-analytics-engineering-2026-survey-chart) (secondary)
- Gartner:
  - Agentic data management is a top D&A trend for 2026, and "Predicts 2026" says agentic AI's data requirements can only be met if data management itself is supported by AI agents. — [Gartner abstracts](https://www.gartner.com/en/documents/7437962)
  - By 2030, 50% of organizations will use autonomous agents to turn governance policies into machine-verifiable data contracts. — [Gartner press release 2026-03-11](https://www.gartner.com/en/newsroom/press-releases/2026-03-11-gartner-announces-top-predictions-for-data-and-analytics-in-2026)
  - Data streaming for agentic AI will exceed 60% adoption by 2028, up from under 15% in 2025, and ungoverned agent decisions are flagged as a risk. — [Gartner 2026-06-16](https://gartner.com/en/newsroom/press-releases/2026-06-16-gartner-identifies-the-top-trends-for-data-and-analytics)
  - An October 2026 abstract warns that vendor agentic marketing obscures the gap between prototype demos and governed production deployments. — [Gartner abstracts](https://www.gartner.com/en/documents/8524909)
- Practitioner sentiment:
  - A New Stack post-mortem: an LLM "validator agent" let extraction errors poison a vector store. Replacing it with deterministic Pydantic and SQL checks stopped the poisoning and cut API costs 50%. — [The New Stack](https://thenewstack.io/silent-llm-hallucination-loop/)
  - VentureBeat argues agents are "confidently wrong" because of weak data engineering (freshness, lineage), not bad prompts. — [VentureBeat](https://venturebeat.com/data/ai-agents-arent-confidently-wrong-because-of-bad-context-theyre-wrong-because-of-bad-data-engineering)
- Adoption signals:
  - Cortex Code at more than 50% of Snowflake customers within about 2 months, and 15k+ Snowflake Intelligence agents pre-GA. — [ChatForest](https://chatforest.com/builders-log/snowflake-summit-26-recap-intelligence-ga-cortex-code-openflow-agentic-data-stack/)
  - Datus reports a deployment where self-service analytics rose from 15% to 60% and ad-hoc query time fell from 30 minutes to 3. This is vendor-reported. — [Datus](https://datus.ai/blog/what-is-data-engineering-agent-2026/)

### Inferences

- The demand gap sits between "AI writes my code" (adopted) and "AI runs my pipelines" (only 24% prioritise it, and trust is low). A platform that makes agent actions verifiable addresses the stated blocker rather than the hype: branches, tests, diffs, dry-run cost estimates, audit logs.
- BYOM and open source speak to governance and cost concerns: data residency, no per-seat agent markup, and on-prem or open models. Direct survey evidence for BYOM demand specifically was not found.

### Gaps

- No r/dataengineering or Hacker News thread data was retrieved; the search returned only articles.
- No Stack Overflow 2026 survey data or Forrester data was retrieved.
- No quantitative survey on willingness to pay for, or preference for, BYOM or open-source data platforms was found.

## Benchmarks for data agents and frontier-model performance

### Takeaway

Text-to-SQL in single, well-documented warehouses is approaching saturation: Spider 2.0-Snow tops out at about 96.7%, from agent systems rather than bare models. Realistic multi-source, multi-step data-agent tasks remain far from solved. On the DAB benchmark, the best frontier agent reaches about 57% pass@1. dbt/ELT-style engineering tasks are also low, with Spider 2.0-DBT topping out at about 65.6. This gap is the technical white space.

### Cited Findings

- Spider 2.0-Snow:
  - Genloop "Sentinel Agent v2 Pro" scores 96.70% (observed 2026-10-16), and Native mini 96.53%.
  - QUVI-3 + Gemini-3-pro scores 94.15.
  - Critics note thin method disclosure, a leaderboard repo whose last commit was in July, and Snowflake-specific tasks, so "not solved".
    — [Genloop](https://genloop.ai/blogs/genloop-is-1-on-spider-2.0); [nl2sql.ai on disclosure gap](https://www.nl2sql.ai/news/genloop-spider2-snow-9670-method-disclosure-gap); [nl2sql.ai leaderboard audit](https://www.nl2sql.ai/news/spider2-live-leaderboard-public-repo-audit-gap)
- Spider 2.0-Lite: the top score is about 76.23 (DecisionX at 71.84 was #2 in April 2026). Spider 2.0-DBT: the top score is about 65.6. — [CXOToday](https://cxotoday.com/media-coverage/bengalurus-decisionx-ranks-2-globally-on-spider-2-0-lite-the-worlds-hardest-enterprise-reasoning-benchmark/); [blocksize.hr overview](https://ai.blocksize.hr/blog/en/text-to-sql-ai-data-agents-benchmarks-2026) (secondary)
- Anthropic models are reportedly the most frequent named models among top Spider 2.0 systems. — [blocksize.hr](https://ai.blocksize.hr/blog/en/text-to-sql-ai-data-agents-benchmarks-2026) (secondary)
- The Spider2 GitHub repo has about 0.9k stars. — [xlang-ai/Spider2](https://github.com/xlang-ai/Spider2)
- DAB ("Can AI Agents Answer Your Data Questions?"):
  - 54 queries, 12 datasets, 4 DBMSs.
  - The earlier version had the best model (Gemini 3 Pro) at 38% pass@1.
  - The EMNLP 2026 version has the best agent (GPT-5.5) at 57% pass@1, with no agent above 70% pass@5 and the patents dataset never solved.
    — [HF paper page](https://huggingface.co/papers/2603.20576); [EMNLP 2026 proceedings](https://aclanthology.org/2026.emnlp-main.1872.pdf)
- DABstep (mid-2025): state-of-the-art agents reached only 14.55% on Hard tasks at launch. — [arXiv 2506.23719](https://arxiv.org/pdf/2506.23719); [HF blog](https://huggingface.co/blog/dabstep)
- Lakehouse-agent research: Bauplan's "Skill issues" paper covers data-centric optimization of lakehouse agents. — [arXiv 2606.01185](https://arxiv.org/html/2606.01185v1)

### Inferences

- Vendors increasingly market benchmark #1 claims, many of them self-reported:
  - Alkera: DataAgentBench 83.28%;
  - Actioneer: DABstep;
  - Genloop: Spider2-Snow.
    An OSS platform could differentiate by publishing reproducible eval harnesses, for example running Spider 2.0-DBT, ELT-Bench, or DAB against any BYO model.
- The strong showing of agent systems over bare models suggests that context engineering decides accuracy: catalogs, semantic layers, past-query memory. The model matters less. That supports BYOM: the platform's value is context and safety, not the model.

### Gaps

- No current ELT-Bench or DA-Code leaderboard numbers were retrieved.
- No recent BIRD leaderboard top score was retrieved.
- DABstep's current (2026) leaderboard top score was not retrieved.

---

### Cross-cutting white-space summary (inference, built from the sections above)

1. **No integrated open-source agentic lakehouse.** Incumbents are proprietary. Startups are wrappers or closed SaaS (Bauplan, Ascend, Tower, MotherDuck). The OSS components are mature but unassembled.
2. **BYOM for the platform's native agents.** All incumbents fix their own agent to a vendor model (Claude, Gemini, GPT, or Databricks-hosted). BYOM exists only in developer frameworks or through external MCP clients.
3. **Safe write-path autonomy:** data branching, verified merges, dry-run cost estimates, rollback, and audit. This is the practitioners' stated blocker, and no one has delivered it open-source end to end.
4. **Reproducible open evals** of data agents across models.
5. **Main risks:**
   - incumbents bundle agents "free" into compute;
   - Databricks keeps open-sourcing layers (Omnigent, Unity Catalog, OpenSharing);
   - Google's free MCP Toolbox commoditizes connectivity;
   - several data-agent startups have already pivoted.
