# Open-Source Building Blocks to Replicate Databricks (state as of Dec 2026)

Notes on method: 15 web search/fetch calls. Items under "Cited Findings" have a source from those searches. Items under "Inferences" that draw on background knowledge (pre-mid-2026) and were not re-checked this session are marked **[unverified-bg]**. Check those against the repo LICENSE and release pages before publishing.

## 1. Compute engines: which fit local vs. cluster execution?

### Takeaway

Apache Spark 4.1 is still the only OSS engine that covers the Databricks runtime surface: batch, streaming, SQL, Python, ML, and now declarative pipelines. Spark 4.1 shipped Spark Declarative Pipelines (SDP), the OSS core of Databricks' DLT/Lakeflow, and DataFusion Comet reached a stable 1.0 as a native drop-in accelerator for Spark, in the same space as Photon. For single-node work, DuckDB (plus DuckLake) and Polars are the natural fit. Trino covers interactive federated SQL at scale, and Ray covers Python/AI-heavy distributed work.

### Cited Findings

- Spark 4.1.0 (released Dec 2025) adds Spark Declarative Pipelines (SDP). You define datasets and queries, and Spark handles the execution graph, dependency ordering, parallelism, checkpoints, and retries. Tracked as SPARK-51727. — [Spark 4.1.0 release notes](https://spark.apache.org/releases/spark-release-4.1.0.html); [Databricks: Introducing Spark 4.1](https://www.databricks.com/blog/introducing-apache-sparkr-41)
- Sources disagree on SDP language support at launch. One Databricks DAIS session describes Scala, stateless operators, and Kafka first, with Python and stateful operators following. A later Databricks blog describes Python and SQL APIs for batch and streaming in 4.1. Patch releases up to 4.1.3 have added a Python client and SDP sinks. — [DAIS session](https://www.databricks.com/dataaisummit/session/repetition-reuse-evolution-apache-sparktm-declarative-pipelines); [Databricks blog on SDP](https://www.databricks.com/blog/spark-declarative-pipelines-why-data-engineering-needs-become-end-end-declarative); [pyspark/pipelines at v4.1.3 (mirror)](https://gitverse.ru/githubmirror/spark/tag/v4.1.3/python/pyspark/pipelines)
- Databricks itself rebranded DLT as "Lakeflow Spark Declarative Pipelines", so the managed product sits directly on the OSS API. — [Microsoft Learn: Lakeflow SDP release notes 2026](https://learn.microsoft.com/lv-lv/Azure/databricks/release-notes/dlt/2026)
- Apache DataFusion Comet 1.0.0 was released on 7 Aug 2026. It translates Spark physical plans into DataFusion (Rust) plans with no code changes. 1.0 accelerates all four Spark join operators, window functions, generators, sampling, and in-memory scans, and adds a fully native shuffle. It supports Spark 4.0+ with ANSI mode and native Iceberg scans. Comet adopted semver at 1.0. 1.1.0 (1 Oct 2026) and 1.2.0 (2 Nov 2026) followed. — [DataFusion blog: Comet 1.0.0](https://datafusion.apache.org/blog/2026/08/07/datafusion-comet-1.0.0); [DataFusion blog index](https://datafusion.apache.org/blog/); [Iceberg blog on Comet](https://iceberg.apache.org/blog/accelerating-iceberg-rust-development-with-datafusion-comet/)
- Apache Gluten (the Velox/ClickHouse-backed Spark accelerator, the alternative to Comet) graduated from the ASF Incubator alongside Polaris (press release 5 Mar 2026). — [ASF news](https://news.apache.org/foundation/entry/the-apache-software-foundation-graduates-two-open-source-projects-from-incubator)
- DuckLake v1.0 (13 Apr 2026) is described as a "production-ready lakehouse format specification built on SQL" with guaranteed backward compatibility. Its reference implementation is the `ducklake` extension in DuckDB v1.5.2. Metadata lives in a SQL database (Postgres, MySQL, SQLite, or DuckDB) rather than in files on object storage. It is MIT licensed, and data inlining is on by default. — [DuckDB blog: DuckLake 1.0](https://duckdb.org/2026/04/13/ducklake-10); [InfoQ](https://infoq.com/news/2026/05/ducklake-sql-catalog); [MotherDuck](https://motherduck.com/blog/announcing-ducklake-1-0-on-motherduck)
- A DuckLake 1.1 and DuckDB 2.0 in late 2026 are mentioned only by a single secondary source. — [i-scoop](https://www.i-scoop.eu/ducklake-1-1/) (unverified)

### Inferences

- **Local / single node:** DuckDB (MIT) is the default local SQL engine, and Polars (MIT) is the default local DataFrame engine. Spark Connect lets a thin PySpark client talk to either a local or a remote Spark server, which keeps notebook code the same across modes. Spark Connect has been GA since 3.4 and is the default architecture direction in 4.x **[unverified-bg]**. DataFusion (Apache 2.0) is the embeddable Rust engine. It suits building custom services, not end users.
- **Cluster:** Spark 4.1 + Comet (or Gluten) gives an OSS approximation of "Databricks Runtime + Photon". Trino (Apache 2.0) handles interactive BI SQL across Iceberg/Delta/Hive **[unverified-bg]**. Ray (Apache 2.0, Anyscale-backed) handles distributed Python, ML training, batch inference, and serving. Daft (Apache 2.0, Eventual) is a Rust multimodal DataFrame that runs locally or on Ray, and it is a good fit for AI/unstructured data **[unverified-bg]**.
- A plausible mode split: the local mode runs DuckDB/Polars plus an embedded Spark Connect server (local[*]), and the scale-out mode runs Spark on Kubernetes (Spark Operator) plus Trino plus a Ray cluster (KubeRay). The same Iceberg/Delta tables and catalog are shared by both.
- SDP is the most direct OSS replacement for DLT. Because Databricks' commercial product shares the API, pipeline code should be portable in both directions, which makes this a strategic choice for a "Databricks-compatible" OSS platform.

### Gaps

- No primary-source star counts or release cadence for Polars, Daft, Trino, or Ray this session. Pull from GitHub.
- Spark 4.2 or 5.0 status as of Dec 2026 is not verified.
- No independent 2026 benchmark comparing Comet and Gluten was found.

## 2. Table formats & catalogs: maturity and governance (RBAC, lineage)

### Takeaway

Iceberg plus an Iceberg REST catalog has become the interoperable default. Apache Polaris (TLP, Feb 2026) and Lakekeeper (Rust, OpenFGA-based authorization) are the strongest self-hostable options. Unity Catalog OSS is the only one that natively centres Delta and mirrors Databricks' API, but it is still an LF AI & Data _sandbox_ project and trails the managed product. DuckLake is the simplest option for single-node use or small teams.

### Cited Findings

- **Apache Polaris**: graduated to an ASF Top-Level Project on 18–19 Feb 2026 after incubation since Aug 2024. During incubation it shipped 6 releases with ~100 contributors and 2,800+ PRs closed. 1.4.0 (23 Apr 2026) added advanced multi-tenancy and streamlined deployment. — [Polaris blog](https://polaris.apache.org/blog/2026/02/19/apache-polaris-graduates-to-top-level-project/); [ASF press](https://news.apache.org/foundation/entry/the-apache-software-foundation-graduates-two-open-source-projects-from-incubator); [Snowflake: Polaris 1.4](https://www.snowflake.com/en/blog/engineering/apache-polaris-1-4-release/)
- Polaris governance features: principals, principal roles, catalog roles, external IdPs (Okta, Google), maturing OPA integration, credential vending (storage-scoped AWS creds and STS session tags in 1.4), and "Generic Tables" that register Delta and Hudi assets alongside Iceberg. It is a Quarkus JVM service. Polaris has no branching. — [Alex Merced, State of Iceberg Catalogs June 2026](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- **Lakekeeper** 0.12.0 (Apr 2026): a single Rust binary on PostgreSQL. It uses OpenFGA authorization by default, plus an OPA bridge for Trino and Cedar policy support. It emits audit events with exactly-once guarantees, supports OIDC and Kubernetes service-account auth, and does credential vending and remote signing for S3, GCS, and ADLS. It has no branching. It is most validated with Spark, PyIceberg, Trino, and StarRocks. Commercial "Lakekeeper Plus" comes from Vakamo, and Red Hat has certified it for OpenShift. — [same source](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- **Apache Gravitino**: TLP since June 2025, 1.2.0 on 13 Mar 2026. It is a federated "metadata lake" with a native Iceberg REST endpoint, a Table Maintenance Service, scan-planning offload, and Hudi and Paimon connectors. Docs lag features, and it is "heavy if you only need a catalog." — [same source](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- **Project Nessie** 0.107.5 (Apr 2026): git-style branches, tags, and cherry-picks, with Spark SQL 4.0 extensions. It has no fine-grained access control and no credential vending, and is usually paired with Polaris or OPA. — [same source](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- Contributor activity in the last 100 commits, as of Sept 2026: Gravitino ~23 people, Lakekeeper ~10, Nessie ~3. This comes from a Dremio blog, and Dremio has a vendor interest. — [Dremio blog](https://www.dremio.com/blog/choosing-an-apache-iceberg-catalog-polaris-gravitino-unity-lakekeeper-and-more)
- **Unity Catalog OSS**: open-sourced by Databricks in June 2024 under Apache 2.0 and contributed to LF AI & Data. The README still describes it as a _sandbox_ project. A secondary wiki lists 0.4.0 as the stable release (14 Feb 2026). The Spark connector has the Delta REST API, managed tables, and credential-scoped filesystem access on by default. It "trails" managed Databricks UC, and parity should not be assumed. — [Databricks: open sourcing UC](https://www.databricks.com/blog/open-sourcing-unity-catalog); [GitHub repo](https://github.com/unitycatalog/unitycatalog); [EverybodyWiki](https://en.everybodywiki.com/Unity_Catalog) (secondary); [State of Catalogs](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- At DAIS 2026, Databricks said the "Metrics" (semantic layer) feature is open source and available in Apache Spark and Unity Catalog OSS, and is Open Semantic Interchange (OSI) ready. — [Databricks: What's new in UC, DAIS 2026](https://www.databricks.com/blog/whats-new-unity-catalog-data-ai-summit-2026)
- The Iceberg JDBC catalog is not REST-based: no credential vending, no multi-table commits. It is suited to local development only. — [State of Catalogs](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- Rough selection heuristic from practitioners: Nessie for git-like versioning, and Polaris, Lakekeeper, or Gravitino for governance and multi-cloud. — [lakeFS blog](https://lakefs.io/blog/iceberg-rest-catalog-alternatives/); [Dremio blog](https://www.dremio.com/blog/choosing-an-apache-iceberg-catalog-polaris-gravitino-unity-lakekeeper-and-more)

### Inferences

- Table format: Delta Lake (Apache 2.0, LF) with UniForm, or Iceberg (Apache 2.0, ASF). Delta is the path of least friction for "Databricks compatibility". Iceberg has the broadest multi-engine support (Trino, DuckDB, Polars, Daft, StarRocks, Snowflake). Hudi and Paimon are niche, streaming-upsert-heavy choices **[unverified-bg]**. A reasonable default is **Iceberg tables + Iceberg REST catalog**, with optional UC OSS for Delta-first users.
- Catalog pick: **Lakekeeper** for a lightweight self-hosted platform (single binary, Postgres, best OSS RBAC via OpenFGA). **Polaris** for the most foundation-neutral and widely backed option (Snowflake, Dremio/SAP). **DuckLake** for single-node mode.
- None of the OSS catalogs matches Databricks UC's ABAC, row/column masking across engines, or built-in lineage. Lineage has to come from OpenLineage plus a metadata platform (see section 6). Fine-grained row/column policies are engine-enforced: Trino via OPA/Ranger, Spark via plugins.
- MinIO was the default S3-compatible store in OSS stacks, but it is no longer a safe default (see section 8). Use SeaweedFS, Garage, RustFS, or Ceph, or cloud object storage.

### Gaps

- Unity Catalog OSS 0.4 feature list and release cadence: GitHub not fetched.
- No authoritative Delta Lake 4.x release status for Dec 2026.
- Apache XTable (format translation) incubation status was not checked.

## 3. Orchestration / pipelines (Airflow 3, Dagster, Prefect, Kestra, dbt/SQLMesh, declarative)

### Takeaway

Airflow 3.x (Apache 2.0) is the safest neutral orchestrator. Dagster's asset model is closest to Databricks' "Lakeflow Jobs + pipelines" feel **[unverified-bg]**. Transformation-layer licensing has become simpler: after the Fivetran–dbt merger closed (1 Jun 2026), the Fusion engine runtime was relicensed to Apache 2.0 as "dbt Core v2.0". Some Fusion features still need a dbt login.

### Cited Findings

- Fivetran and dbt Labs merger: announced 13 Oct 2025 (all-stock) and closed 1 Jun 2026. George Fraser is CEO and Tristan Handy is President. — [Fivetran press](https://www.fivetran.com/press/fivetran-dbt-labs-complete-merger-to-create-the-data-infrastructure-for-trusted-ai-agents); [BusinessWire](https://www.businesswire.com/news/home/20260601514374/en/Fivetran-dbt-Labs-Complete)
- dbt licensing: the dbt-fusion repo moved into dbt-core and was relicensed to Apache 2.0 as **dbt Core v2.0** (alpha). Fusion was previously under ELv2, which bars hosted managed services. dbt 1.x stays Apache 2.0, and the company says it will maintain the OSS framework under Apache 2 "indefinitely". Caveats: the Fusion _binary_ has features that need authentication (a free login or a paid account), and the "dbt Core" naming no longer applies to every v2 distribution. — [dbt Licensing FAQ](https://www.getdbt.com/licenses-faq); [dbt Core v2 blog](https://docs.getdbt.com/blog/dbt-core-v2-is-here?version=1.13); [Original Fusion ELv2 post](https://www.getdbt.com/blog/new-code-new-license-understanding-the-new-license-for-the-dbt-fusion-engine); [Kestra commentary](https://kestra.io/resources/data/fivetran-dbt-merger-fusion-engine)
- Airflow 3.1.0 focused on human-in-the-loop workflows and the React UI (Calendar and Gantt views), and continued decoupling the Task SDK from core. 3.1.8 (10 Mar 2026) moved backfill permissions to a run-level access entity. Release notes for 3.3.1 exist, and 3.2 is planned to complete the Task SDK separation. Google Cloud's managed Airflow made 3.1 GA in May 2026. — [Airflow 3.1.0 blog](https://airflow.apache.org/blog/airflow-3.1.0/); [3.1.8 notes](https://airflow.apache.org/docs/apache-airflow/3.1.8/release_notes.html); [3.3.1 notes](https://airflow.apache.org/docs/apache-airflow/3.3.1/release_notes.html); [Airflow 3.x wiki](https://cwiki.apache.org/confluence/display/AIRFLOW/Airflow+3.x); [Google Cloud blog](https://cloud.google.com/blog/products/data-analytics/managed-apache-airflow-scaling-data-and-ai-workloads)
- Spark Declarative Pipelines is now part of OSS Spark (see section 1). — [Spark 4.1.0 notes](https://spark.apache.org/releases/spark-release-4.1.0.html)

### Inferences

- Recommended: **Dagster** (Apache 2.0) or **Airflow 3** for orchestration, **SDP** for Spark-native declarative ETL, and **dbt Core / SQLMesh** for SQL transformations. SQLMesh (Apache 2.0) was acquired by Fivetran in 2025, so both leading SQL transformation frameworks are now under one vendor **[unverified-bg]**. That is a concentration risk worth noting. Prefect (Apache 2.0) and Kestra (Apache 2.0, YAML-declarative) are viable alternatives **[unverified-bg]**.
- An "agentic" platform benefits from declarative definitions (SDP YAML/Python, dbt models, Kestra YAML, Dagster assets), because agents can generate and diff them.

### Gaps

- No 2026 Dagster, Prefect, or Kestra release or license news was found this session. Dagster search returned nothing.
- SQLMesh's post-acquisition status, and whether it was folded into dbt Core v2, was not verified.

## 4. Notebooks / IDE, SQL editors, BI/dashboards

### Takeaway

JupyterLab (BSD-3) remains the compatibility default. marimo (Apache 2.0, now owned by CoreWeave) is the best "Databricks-notebook-like" modern option: reactive, stored as Python files, with SQL cells. Superset (Apache 2.0) is the most permissive full BI tool. Metabase's AGPL license and Lightdash/Evidence's dbt coupling need license and fit checks.

### Cited Findings

- CoreWeave acquired Marimo Inc. (announced 30 Oct 2025, terms undisclosed). marimo will sit alongside Weights & Biases, and CoreWeave committed to keeping the notebook free and permissively licensed (Apache 2.0). — [CoreWeave press](https://coreweave.com/news/coreweave-acquires-marimo-to-unify-the-generative-ai-developer-workflow); [marimo blog](https://marimo.io/blog/joining-coreweave); [Simon Willison](https://simonwillison.net/2025/Oct/31/coreweave-acquires-marimo)

### Inferences

- Background knowledge, not re-verified this session **[unverified-bg]**:
  - JupyterLab/JupyterHub (BSD-3) gives multi-user notebooks on Kubernetes via Zero-to-JupyterHub.
  - Apache Zeppelin is low-activity and not recommended for new builds.
  - code-server (MIT) provides a browser VS Code.
  - Apache Superset (Apache 2.0) includes SQL Lab.
  - Metabase OSS is AGPL-3.0; embedding or SaaS use triggers obligations, and the enterprise features are commercial.
  - Evidence (MIT) does BI-as-code.
  - Lightdash (MIT core) is dbt-centric.
  - CloudBeaver and DBeaver CE (Apache 2.0) cover SQL editing.
- Platform UX recommendation: JupyterHub plus marimo as notebook kernels backed by Spark Connect and DuckDB, and Superset for dashboards and SQL Lab.

### Gaps

- No 2026 license or ownership changes were verified for Superset, Metabase, Lightdash, or Evidence.

## 5. ML lifecycle: MLflow 3, Feast, vector search, model serving

### Takeaway

MLflow 3 is the anchor. It is the same project Databricks uses, it now centres on GenAI tracing and evaluation, and it releases frequently (3.17 in Oct 2026, 3.18 latest). Feast covers feature stores. pgvector, LanceDB, and Qdrant cover vector search. vLLM plus KServe or Ray Serve covers serving.

### Cited Findings

- The MLflow 3 launch positioned tracing as the centerpiece: hierarchical execution visibility and auto-tracing for 20+ integrations. It removed MLflow Recipes as a breaking change. A TypeScript tracing SDK was added in 3.2. 3.10 focused on AI observability and evaluation. 3.17.0 shipped in Oct 2026, and 3.18.0 is listed as latest. — [MLflow 3 launch blog](https://mlflow.org/blog/mlflow-3-launch); [MLflow releases](https://mlflow.org/releases/); [CHANGELOG](https://raw.githubusercontent.com/mlflow/mlflow/master/CHANGELOG.md); [mlflow-users 3.10](https://groups.google.com/g/mlflow-users/c/_L02BxC1jqU)
- AWS SageMaker offers fully managed MLflow 3 (including 3.10), which shows broad adoption beyond Databricks. — [AWS ML blog](https://aws.amazon.com/blogs/machine-learning/streamlining-generative-ai-development-with-mlflow-v3-10-on-amazon-sagemaker-ai/)

### Inferences

- Background knowledge, not re-verified this session **[unverified-bg]**:
  - MLflow is Apache 2.0 (LF AI & Data).
  - Feast is Apache 2.0.
  - pgvector uses the PostgreSQL license.
  - LanceDB/Lance is Apache 2.0. The Lance format is a good fit as the "multimodal table" alongside Iceberg.
  - Qdrant is Apache 2.0.
  - vLLM is Apache 2.0 (PyTorch Foundation).
  - KServe is Apache 2.0 (CNCF).
  - Ray Serve is Apache 2.0.
  - BentoML is Apache 2.0.
- Mapping: Databricks Model Serving maps to KServe (Kubernetes) or Ray Serve with vLLM. Vector Search maps to pgvector (simple) or Qdrant/LanceDB (scale). Mosaic AI Agent Evaluation and tracing map to MLflow 3 GenAI. Feature Store maps to Feast on Iceberg/Delta with a Redis or Postgres online store.

### Gaps

- MLflow license and governance status was not re-confirmed this session; check the repo LICENSE.
- No 2026 release or licensing checks were done for Feast, Qdrant, LanceDB, vLLM, KServe, or BentoML.

## 6. Ingestion, lineage, observability

### Takeaway

For a truly free/OSI stack, use **dlt (Apache 2.0)** and **Debezium (Apache 2.0)**. Airbyte moved to ELv2 (source-available), and Meltano changed hands. For lineage, **OpenLineage** (spec) with **Marquez**, **OpenMetadata**, or **DataHub** is the OSS substitute for UC lineage. Amundsen is effectively dead.

### Cited Findings

- Airbyte moved its core from MIT to Elastic License 2.0. Self-hosting for your own pipelines is allowed, offering it as a managed service is not, so it is source-available, not OSI. Airbyte's own pages conflict on connector licensing: the docs say connectors are ELv2 (except the protocol), while the license FAQ says MIT. — [Airbyte: move to ELv2](https://airbyte.com/blog/move-to-elv2); [Airbyte docs: licenses](https://docs.airbyte.com/community/licenses/); [Airbyte license FAQ](https://airbyte.com/license-faq)
- dlt and Debezium are Apache 2.0. Meltano is MIT (built on Singer taps). Matatika acquired the Meltano project in Dec 2025 after Arch shut down. Bruin's ingestr uses the Functional Source License, converting to Apache 2.0 after 2 years. — [Bruin: best OSS ELT tools 2026](https://getbruin.com/blog/best-open-source-elt-tools-2026/); [datadriven.io](https://datadriven.io/open-source-etl-tools)
- OpenLineage is a lineage spec plus clients. OpenMetadata and DataHub are metadata platforms that can consume OpenLineage events. — [oneuptime 2026](https://oneuptime.com/blog/post/2026-09-08-choose-openlineage-datahub-openmetadata-column-lineage/view); [DEV](https://dev.to/gowthampotureddi/openlineage-openmetadata-open-standards-for-lineage-and-cataloging-133n)
- DataHub depends on Kafka, while OpenMetadata uses Airflow-based ingestion and is lighter to operate. DataHub's column-level lineage is in the OSS edition. One vendor (Atlan) reports OpenMetadata has overtaken DataHub in GitHub stars and lists DataHub v1.7.0.1 (Sept 2026). — [Atlan comparison](https://atlan.com/openmetadata-vs-datahub); [OvalEdge](https://www.ovaledge.com/blog/openmetadata-vs-datahub?hs_amp=true); [DataHub blog](https://datahub.com/?p=14893)
- Amundsen was reportedly archived on 10 Sep 2026 (single secondary source). — [daily.dev](https://daily.dev/posts/openmetadata-vs-datahub-vs-amundsen-vs-commercial-2026--upeyjiiqu.md)

### Inferences

- Lightweight mode: dlt in Python, OpenLineage events to Marquez (or skip). Scale-out mode: dlt plus Debezium/Kafka CDC, and OpenMetadata as the catalog/glossary/lineage UI (fewer moving parts than DataHub). Spark (OpenLineage Spark listener), Airflow, Dagster, and dbt all emit OpenLineage.
- Kafka itself stays Apache 2.0 at the ASF. The IBM–Confluent deal affects Confluent's commercial and community-licensed components (Schema Registry and others under the Confluent Community License), not Apache Kafka.

### Gaps

- No primary OpenMetadata, Marquez, or OpenLineage 2026 release notes were fetched.
- The Confluent Community License status after the IBM acquisition was not checked.

## 7. Deployment, existing OSS "Databricks alternative" bundles, and license pitfalls

### Takeaway

Several vendors already package "Spark + Iceberg + Kubernetes + catalog + notebooks" as a self-hosted Databricks alternative: Ilum, IOMETE, Stackable, and LakeSail/Sail. Almost all are open-core or proprietary on top of OSS parts. Consolidation has continued: Fivetran+dbt, IBM+Confluent, SAP+Dremio, and CoreWeave+marimo. License drift (MinIO, Airbyte, earlier the Fusion ELv2 period) is the main structural risk. A credible OSS platform should pick only OSI/foundation-governed components and keep swap points at open interfaces: Iceberg REST, Spark Connect, OpenLineage, and S3 API.

### Cited Findings

- Ilum: positioned as an on-prem/hybrid Kubernetes Databricks replacement and Hadoop/Cloudera successor, supporting Delta, Iceberg, Hudi, and Paimon. — [G2 Ilum](https://www.g2.com/products/ilum/discuss); [AlternativeTo](https://alternativeto.net/software/ilum/?p=2)
- IOMETE: a self-hosted lakehouse built on Iceberg, Spark, and Kubernetes, sold with flat-fee pricing as an alternative to compute credits (commercial). — [SourceForge IOMETE](https://www.sourceforge.net/software/product/iomete); [TrustRadius](https://www.trustradius.com/compare-products/databricks-lakehouse-platform-vs-iomete)
- Stackable: no results found this session.
- **IBM completed the Confluent acquisition** on 17 Mar 2026: $31/share cash, ~$11B enterprise value, announced Dec 2025. Day-one integrations include watsonx.data. — [IBM newsroom](https://newsroom.ibm.com/2026-03-17-ibm-completes-acquisition-of-confluent,-making-real-time-data-the-engine-of-enterprise-ai-and-agents)
- **SAP acquired Dremio**: announced 4 May 2026, closed around July 2026, price undisclosed, alongside Prior Labs. SAP says it will keep investing in Iceberg, Polaris, and Arrow. Forrester warns non-SAP Dremio customers lose platform neutrality. — [CIO](https://www.cio.com/article/4166881/sap-to-acquire-data-lakehouse-vendor-dremio.html); [Dremio newsroom](https://www.dremio.com/newsroom/sap-to-acquire-dremio-to-unify-sap-and-non-sap-data-to-power-agentic-ai/); [SiliconANGLE](https://siliconangle.com/2026/05/04/sap-acquires-dremio-prior-labs-enhance-tabular-ai-capabilities/); [Forrester](https://www.forrester.com/blogs/sap-is-targeting-the-ai-data-control-plane/); [vermoegenszentrum (completion)](https://www.vermoegenszentrum.ch/en/stock-exchange-and-markets/news/brief-sap-completes-acquisition-dremio)
- **Fivetran + dbt Labs** merger closed 1 Jun 2026. Fusion was relicensed from ELv2 to Apache 2.0 as dbt Core v2 (see section 3). — [Fivetran press](https://www.fivetran.com/press/fivetran-dbt-labs-complete-merger-to-create-the-data-infrastructure-for-trusted-ai-agents)
- **CoreWeave acquired marimo** (Oct 2025) and committed to keeping it permissively licensed. — [CoreWeave](https://coreweave.com/news/coreweave-acquires-marimo-to-unify-the-generative-ai-developer-workflow)
- Other 2026 catalog-space deals: Cyera acquired Ryft (Iceberg management) on 23 Apr 2026, and Snowflake acquired Natoma. — [State of Catalogs](https://dev.to/alexmercedcoder/the-state-of-apache-iceberg-catalogs-in-june-2026-265e)
- **MinIO**: the Community Edition admin UI was stripped in mid-2025, Docker images and binaries stopped in Oct 2025, and the repo entered maintenance mode in Dec 2025. One blog reports it was archived as "no longer maintained" in Feb 2026 (single source). No community fork had gained much traction. Commonly cited alternatives are SeaweedFS, Garage, RustFS, VersityGW, and Ceph/MicroCeph. — [Blocks & Files](https://blocksandfiles.com/2025/06/19/minio-removes-management-features-from-basic-community-edition-object-storage-code/); [InfoQ](https://infoq.com/news/2025/12/minio-s3-api-alternatives/); [It's FOSS](https://itsfoss.com/news/minio-moves-away-from-open-source/); [Vonng blog](https://blog.vonng.com/en/db/minio-resurrect/index.md); [Canonical MicroCeph](https://canonical.com/blog/microceph-why-its-the-superior-minio-alternative)

### Inferences

- **License pitfalls to avoid in a "free OSS" platform:**
  - Airbyte (ELv2).
  - MinIO (AGPL, and now unmaintained).
  - Metabase (AGPL, fine internally but risky to embed or redistribute) **[unverified-bg]**.
  - Confluent Community License components.
  - Redis (moved to RSAL/SSPL in 2024, then added AGPL in 2025; Valkey is the BSD fork) **[unverified-bg]**.
  - Ingestr (FSL).
  - Any "auth-gated" dbt Fusion features.
  - Prefer ASF, LF, or CNCF-governed projects: Spark, Iceberg, Polaris, Gravitino, DataFusion, Airflow, Superset, Kafka, Delta, UC OSS, MLflow, KServe.
- **Kubernetes building blocks** **[unverified-bg]**: Kubeflow Spark Operator (Apache 2.0), Apache Kyuubi (multi-tenant Spark SQL gateway), KubeRay, Trino Helm chart, Zero-to-JupyterHub, Strimzi (Kafka), CloudNativePG (Postgres for catalog and metadata), Keycloak (OIDC), OpenFGA/OPA (authorization). Apache Amoro handles Iceberg/Paimon table maintenance (compaction, expiry), the OSS equivalent of Databricks predictive optimization.
- **Lessons from bundles:** these products differentiate on integrated identity and governance, a unified UI, autoscaling/cost control, and table maintenance, not on engines. That is where an OSS platform has to invest its own glue code.

#### Proposed reference architecture (synthesis)

| Databricks capability          | Lightweight single-node mode                                       | Scale-out mode (Kubernetes)                                          |
| ------------------------------ | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Storage                        | Local FS or any S3 (SeaweedFS/Garage)                              | S3/GCS/ADLS or Ceph RGW/SeaweedFS                                    |
| Table format                   | DuckLake (MIT) or Iceberg                                          | Iceberg v3 (Delta via UC OSS optional)                               |
| Catalog / governance           | DuckLake SQL catalog (Postgres/SQLite) or Lakekeeper single binary | Lakekeeper (OpenFGA) or Apache Polaris; Keycloak OIDC; OPA for Trino |
| Runtime (DBR)                  | DuckDB + Polars; Spark Connect local server                        | Spark 4.1 on Spark Operator + Comet; Kyuubi gateway                  |
| Photon                         | DuckDB/DataFusion                                                  | DataFusion Comet 1.x (or Gluten)                                     |
| DBSQL warehouse                | DuckDB                                                             | Trino (+ OPA)                                                        |
| Lakeflow Declarative Pipelines | SDP on local Spark, or dbt Core / SQLMesh on DuckDB                | SDP on cluster Spark; dbt Core v2                                    |
| Lakeflow Jobs                  | Dagster/Airflow standalone (or cron)                               | Airflow 3 / Dagster on K8s                                           |
| Lakeflow Connect               | dlt                                                                | dlt + Debezium/Kafka (Strimzi)                                       |
| Notebooks                      | marimo / JupyterLab                                                | JupyterHub + marimo, Spark Connect kernels                           |
| AI/BI dashboards               | Evidence or Superset (single container)                            | Superset                                                             |
| MLflow                         | MLflow (SQLite backend)                                            | MLflow (Postgres + object store)                                     |
| Model serving                  | vLLM / Ollama local                                                | KServe or Ray Serve + vLLM (KubeRay)                                 |
| Vector search                  | pgvector or LanceDB embedded                                       | Qdrant or pgvector (CloudNativePG)                                   |
| Feature store                  | Feast (local)                                                      | Feast (Redis/Valkey online store)                                    |
| Lineage / catalog UI           | OpenLineage → Marquez                                              | OpenLineage → OpenMetadata                                           |
| Predictive optimization        | DuckLake auto-maintenance                                          | Apache Amoro / Gravitino Table Maintenance                           |

### Gaps

- Stackable, LakeSail/Sail, and Onehouse product details were not verified this session. Onehouse is a commercial Hudi-based service, not OSS **[unverified-bg]**.
- Apache Amoro maturity and adoption were not verified.
- No r/dataengineering threads were retrieved, because the search tool did not surface Reddit.
- GitHub star counts and release cadence for all projects were not gathered (no GitHub API calls). Pull them for the adoption column.
