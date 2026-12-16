Data engineering job ads list many tools. Each standard tool does **one job** in the lifecycle (generate, ingest, store, transform, serve). Learn the job first; the tool's name follows.

Why care: "Which tools have you used for ingestion, processing and orchestration?" is a standard question. A clear answer maps each tool to its job.

**The map.**

```
job            tool             what it does
ingest         Kafka            keeps a stream of events in order; pipelines read them as they arrive
ingest         Python           scripts that call APIs and read files
store          warehouse, lake  warehouse: tables + fast SQL; lake: cheap raw files
transform      SQL              filter, join and sum tables, usually inside the warehouse
transform      Spark            runs one job on many machines when data is too big for one
serve          SQL              dashboards and analysts query the final tables
orchestrate    Airflow          runs the steps on a schedule, in order, retrying failures
```

- **SQL** (structured query language) is the language for asking questions of tables. It shows up twice, in transform and serve, which is why it is the single most important skill.
- **Python** is a general programming language. Data engineers use it as glue: fetching from APIs, reading odd file formats, writing custom checks.
- **Spark** is a processing engine. When a table is too big for one computer, Spark splits the work across many machines and combines the results.
- **Kafka** is an event log. Apps write events (clicks, payments) into it, it keeps them in order and on disk, and many pipelines can read them as they arrive.
- A **data warehouse** is a database built for analysis; a **data lake** is cheap storage for raw files.

**Airflow is the one people misplace.** It is an **orchestrator**: it decides when each step runs, in what order, and retries a step that fails. It does not process the data itself. When Airflow "runs the nightly transform", it starts a Spark job or a SQL query, and the heavy work happens in Spark or the warehouse.

**Tools change; jobs don't.** Many companies use different tools for the same jobs. If you know which job a tool does, you can place any new tool on the same map.

> Each tool does one job: Kafka and Python scripts ingest, a warehouse or lake stores, SQL and Spark transform, SQL serves, and Airflow orchestrates: it schedules and retries the others but does not process data itself.
