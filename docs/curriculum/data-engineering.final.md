# Data Engineering (`de`) — FINAL curriculum

## Audience & scope
- Serves a complete beginner who has never built a pipeline, up to a 2-5 yr engineer facing a DE loop (SQL, Python, pipeline design, Spark, Kafka, modelling). Fresher definitional / "difference between X and Y" questions dominate B and I levels.
- No `de.*` content exists yet (only `domain.json`); every id is new, nothing to preserve or split. `softTarget.concepts` in `content/data-engineering/domain.json` should be lowered from 500 to ~120.
- SQL owns OLTP vs OLAP, star/snowflake, fact/dimension, grain, surrogate keys, SCD concepts, upsert, window functions, views, ACID (all referenced as exact `sql.*` ids). Core-CS/System-Design own CAP, sharding, scaling, caching, DLQ, rate limiting: not repeated here.
- Excluded: vendor catalogues, Hadoop/YARN/Hive internals, RDD minutiae, data mesh, SCD types 4-7, Airflow operator catalogues, cloud-service specifics (AWS domain), reverse ETL, ML feature stores.
- Tool versions are never taught; lessons teach "how it works today".

## Learning path
- M1 What is data engineering: the role, data, pipelines, batch vs streaming.
- M2 Data and file formats: CSV/JSON, row vs column, Parquet, Avro, schemas.
- M3 Storage architectures: warehouse, lake, lakehouse, table formats, medallion.
- M4 Ingestion and ETL/ELT: moving, cleaning and transforming data; full vs incremental.
- M5 Partitioning and layout: splitting data so queries read less.
- M6 Reliable pipelines: failures, idempotency, backfills, late data.
- M7 Change data and history: upsert, dedup, CDC, SCD2.
- M8 Spark: DataFrames, lazy evaluation, shuffle, joins, skew.
- M9 Kafka and messaging: logs, topics, partitions, consumer groups, delivery guarantees.
- M10 Stream processing: event time, windows, watermarks, state, Lambda/Kappa.
- M11 Orchestration: DAGs, Airflow, scheduling, retries.
- M12 Data quality, governance and observability.
- M13 Warehouse transformation and modelling (dbt, layering).
- M14 Performance, testing and design patterns.

Question level tags: F = fresher, M = mid, S = senior.

## Concepts
Columns: id | title | lvl | prereqs | anim (always yes) | question seeds | maps to existing (all —) | animation idea (ends with size tag S/M/L).

### M1 What is data engineering
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.what-is-data-engineering | What data engineering is | B | — | yes | What does a data engineer do? (F); How do data engineer, analyst and scientist differ? (F) | — | Raw data trucks arrive at a factory; engineer builds belts to analysts, scientists and apps [S] |
| de.structured-semi-structured-unstructured | Structured, semi-structured, unstructured data | B | de.what-is-data-engineering | yes | Difference between structured, semi-structured and unstructured data, with examples? (F) | — | Three bins: table rows, JSON blob, image/text; each item dragged into its bin [S] |
| de.data-sources-and-sinks | Sources and sinks | B | de.what-is-data-engineering | yes | What are common data sources for a pipeline? (F); What is a sink? (F) | — | Arrows from app DB, API, files, clicks flowing into a warehouse sink icon [S] |
| de.data-pipeline | What a data pipeline is | B | de.data-sources-and-sinks | yes | What is a data pipeline and what are its stages? (F) | — | A record travels through extract, clean, load boxes with a counter at each stage [M] |
| de.data-lifecycle | Data lifecycle: generate, ingest, store, transform, serve | B | de.data-pipeline | yes | Walk me through the data engineering lifecycle. (F); How do analysts consume your pipeline's output? (F) | — | Data dot moves along generate, ingest, store, transform, serve lane, each stage lighting up [M] |
| de.data-engineer-toolbox | The standard toolbox map (SQL, Python, Spark, Kafka, Airflow, warehouse) | B | de.data-lifecycle | yes | Which tools have you used for ingestion, processing, orchestration and storage? (F) | — | Pipeline stages as slots; tool icons (SQL, Spark, Kafka, Airflow) drop into the slot they serve [S] |
| de.data-serving-layer | Serving data: BI tools, APIs, reverse paths | I | de.data-lifecycle | yes | How do analysts consume the output of your pipeline? (F) | — | One gold table feeds a dashboard, an API and an ML job at the same time [S] |
| de.data-volume-velocity-variety | Volume, velocity, variety (the 3 Vs) | B | de.what-is-data-engineering | yes | What is big data and what are the 3 Vs? (F) | — | Three gauges grow: bucket size, flow rate, mix of shapes, until one laptop overflows [S] |
| de.batch-vs-streaming | Batch vs streaming processing | B | de.data-pipeline | yes | Difference between batch and stream processing? (F); Give a use case for each. (F) | — | Same events: accumulate into a nightly bucket vs flow one by one; compare result delay [M] |
| de.latency-vs-throughput | Latency vs throughput | B | de.batch-vs-streaming | yes | What is the difference between latency and throughput? (F) | — | Pipe animation: one item time-to-exit (latency) vs items per second (throughput) while widening the pipe [S] |

### M2 Data and file formats
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.csv-and-json | CSV and JSON | B | de.structured-semi-structured-unstructured | yes | CSV vs JSON: pros and cons? (F); Why is CSV a poor choice for big data? (F) | — | Same record shown as CSV line and JSON object; add a field and see which breaks [S] |
| de.schema-and-serialization | Schema and serialization/deserialization | B | de.csv-and-json | yes | What is serialization? (F); What is a schema and why does it matter? (F) | — | An object is packed into bytes, shipped, and unpacked using a schema as the key [S] |
| de.row-vs-column-storage | Row-oriented vs column-oriented storage | B | de.csv-and-json, sql.oltp-vs-olap | yes | Difference between row-based and columnar storage? (F); Why is columnar faster for analytics? (F) | — | Same table laid out row by row vs column by column on disk; a SUM(col) query highlights what is read [M] |
| de.parquet | Parquet | B | de.row-vs-column-storage | yes | What is Parquet and why is it popular? (F); Parquet vs CSV? (F) | — | A Parquet file zoomed into row groups and column chunks; query reads only needed chunks [M] |
| de.avro | Avro | I | de.schema-and-serialization, de.row-vs-column-storage | yes | What is Avro and how does it differ from Parquet? (F) | — | A record encoded with embedded schema header, compared to Parquet columns for streaming writes [S] |
| de.compression | Compression: gzip, snappy, zstd | I | de.parquet | yes | Why compress data? (F); Snappy vs gzip trade-off? (F) | — | Repeated values shrink into short codes; slider trades size against CPU time across gzip/snappy/zstd [S] |
| de.predicate-and-column-pushdown | Column pruning and predicate pushdown | I | de.parquet | yes | Why does selecting fewer columns make Parquet reads faster? (F); What is predicate pushdown? (M) | — | Query runs against Parquet; unneeded columns and row groups grey out using min/max stats [M] |
| de.schema-evolution | Schema evolution and compatibility | I | de.avro | yes | What happens when a source adds a column? (F); What is schema evolution? (M) | — | Source adds a column mid-stream; old reader vs new reader outcomes with compatible/breaking changes [M] |
| de.file-format-comparison | CSV vs JSON vs Parquet vs Avro: choosing | I | de.parquet, de.avro | yes | Compare CSV, JSON, Parquet and Avro. (F); Which format for streaming, which for analytics? (M) | — | Same dataset in four formats; bars for size, scan speed and schema support light up [M] |
| de.orc | ORC (and why Parquet usually wins) | I | de.parquet | yes | What is ORC and how does it compare with Parquet? (F); Parquet vs ORC? (M) | — | Two near-identical columnar file layouts side by side with ecosystem support meters [S] |

### M3 Storage architectures
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.schema-on-read-vs-write | Schema-on-read vs schema-on-write | B | de.schema-and-serialization | yes | Difference between schema-on-read and schema-on-write? (F) | — | Messy file: write-time gate rejects bad rows vs read-time interpretation applied at query [S] |
| de.data-warehouse | Data warehouse (and data marts) | B | sql.oltp-vs-olap | yes | What is a data warehouse and how is it different from a database? (F); What is a data mart? (F) | — | Many source systems funnel into one tidy shelved warehouse; analyst query runs fast [M] |
| de.database-vs-data-warehouse | Operational database vs data warehouse | B | sql.oltp-vs-olap, de.data-warehouse | yes | Difference between a database and a data warehouse? (F); Why not run analytics on the production database? (F) | — | A heavy report query stalls checkout writes on the app DB; same query on the warehouse leaves the app untouched [M] |
| de.data-mart | Data mart | B | de.data-warehouse | yes | What is a data mart and how does it differ from a warehouse? (F) | — | Warehouse carved into small team-sized shelves (sales, finance), each shown with its own users [S] |
| de.data-lake | Data lake | B | de.schema-on-read-vs-write, de.parquet | yes | What is a data lake and a "data swamp"? (F); Data lake vs data warehouse? (F) | — | Raw files of all shapes pour into a lake; a swamp version shows undocumented mess [S] |
| de.lake-vs-warehouse | Data lake vs data warehouse | B | de.data-warehouse, de.data-lake | yes | Difference between data lake and data warehouse? (F); When would you use each? (F) | — | Same incoming data: raw files poured into a lake vs modelled into warehouse tables; two different questions answered [M] |
| de.object-storage | Object storage (S3-style) | B | de.data-lake | yes | What is object storage and how does it differ from a file system? (F) | — | Files in nested folders vs flat bucket of key-addressed objects; upload and get by key [S] |
| de.hdfs-and-hadoop-legacy | Hadoop, HDFS and MapReduce in one page | I | de.object-storage | yes | What is Hadoop and is it still used? (F); HDFS vs S3? (F) | — | A big file split into blocks across machines, MapReduce maps then reduces; modern S3 swap shown [M] |
| de.lakehouse | Data lakehouse | I | de.data-warehouse, de.data-lake | yes | What is a lakehouse and what problem does it solve? (F); Lake vs warehouse vs lakehouse? (F) | — | Lake files gain a transaction layer on top, so warehouse-style queries run on lake data [S] |
| de.table-formats | Open table formats (Delta, Iceberg, Hudi): ACID and time travel on files | I | de.lakehouse, de.parquet | yes | Parquet file vs Delta table? (F); What problem do table formats solve? (M) | — | Plain Parquet folder breaks on a failed write; a table-format log keeps commits atomic and allows time travel [M] |
| de.table-format-acid-snapshots | ACID, snapshots and time travel in table formats | A | de.table-formats, sql.acid-atomicity-consistency | yes | How does Delta/Iceberg give ACID on object storage? (S); What is time travel and when is it used? (M) | — | Commit log of snapshots; a writer failure leaves old snapshot visible, and a slider queries the table as of an earlier snapshot [M] |
| de.storage-compute-separation | Separation of storage and compute | I | de.object-storage, de.data-warehouse | yes | What does "separating storage and compute" mean and why does it matter? (F) | — | Compute clusters spin up and down over a fixed shared storage; coupled version must resize both [S] |
| de.mpp-warehouses | MPP warehouses: how queries run in parallel | I | de.data-warehouse | yes | What is an MPP database? (F); How does a warehouse scale a query? (M) | — | A query splits across nodes, each scans its slice, results merged at a leader [M] |
| de.medallion-architecture | Medallion layers: bronze, silver, gold | I | de.lakehouse | yes | What goes in bronze vs silver vs gold? (F) | — | A dirty record is promoted bronze to silver to gold, getting cleaner and more aggregated [M] |

### M4 Ingestion and ETL / ELT
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.etl | ETL: extract, transform, load | B | de.data-pipeline | yes | What is ETL? (F); Explain each stage with an example. (F) | — | Records pass through extract, transform (cleaned in the middle) then load into a warehouse [S] |
| de.elt | ELT (and ETL vs ELT) | B | de.etl, de.data-warehouse | yes | What is ELT and why has it become popular? (F); Difference between ETL and ELT? (F) | — | Same data: ETL transforms before loading vs ELT loads raw first then transforms inside the warehouse [M] |
| de.etl-vs-elt | ETL vs ELT: which and when | B | de.etl, de.elt | yes | Difference between ETL and ELT? (F); When would you still choose ETL? (M) | — | Decision flow: sensitive data to mask before load or tiny target points to ETL; big cheap warehouse points to ELT [S] |
| de.staging-area | Staging area / landing zone (and file drops) | B | de.etl, de.csv-and-json | yes | What is a staging area and why use one? (F); A daily file arrives late or twice: what do you do? (M) | — | File lands in a staging folder, gets checked, then is moved to the target; bad file stays isolated [S] |
| de.file-ingestion | Ingesting files (landing, naming, arrival, archiving) | B | de.staging-area, de.csv-and-json | yes | How do you handle a daily file drop that arrives late or twice? (F) | — | Landing folder gets files by date name; a duplicate is detected by name and archived instead of reprocessed [S] |
| de.data-transformation-basics | Common transformations: filter, join, aggregate, enrich | B | de.etl, sql.group-by | yes | What transformations do you typically apply in a pipeline? (F) | — | A table undergoes filter, join, aggregate, enrich with each step shown as before/after [M] |
| de.data-cleaning | Cleaning data: nulls, duplicates, types, outliers (and profiling) | B | de.data-transformation-basics | yes | How do you handle missing values and duplicates? (F); What is data profiling? (F) | — | Dirty table with nulls, dupes, wrong types gets fixed row by row, plus a profile summary panel [M] |
| de.data-profiling | Data profiling | B | de.data-cleaning | yes | What is data profiling? (F) | — | A scanner sweeps a column and fills a panel: null %, distinct count, min/max, top values [S] |
| de.full-vs-incremental-load | Full load vs incremental load | B | de.etl | yes | Difference between full and incremental load? (F); When is full load better? (M) | — | Full reload copies all 1M rows every night vs incremental copies only the 100 changed [S] |
| de.incremental-watermark-column | Incremental loads with a high-water mark | I | de.full-vs-incremental-load | yes | How do you load only new or changed rows? (F); What breaks if updated_at is unreliable? (S) | — | A high-water mark pointer advances over updated_at; an unreliable timestamp leaves a row behind [M] |
| de.api-ingestion | Ingesting from APIs (pagination, rate limits, retries) | I | de.data-sources-and-sinks | yes | How would you ingest data from a paginated REST API? (F); How do you handle rate limits? (M) | — | Paged API calls pull page 1,2,3; a 429 triggers backoff then continues [S] |
| de.database-ingestion | Ingesting from databases (snapshots, exports, read replicas) | I | de.data-sources-and-sinks, sql.inner-join | yes | How do you pull data from a production database without slowing it? (F) | — | Heavy query on primary vs snapshot or read replica export; production latency graph compared [S] |

### M5 Partitioning and layout
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.partitioning | Partitioning data by a column (Hive-style folders) | B | de.parquet | yes | What is partitioning and why do it? (F); How would you partition sales data? (F) | — | One big table split into dt=2025-01-01 folders; Hive-style path tree built [S] |
| de.hive-style-paths | Hive-style directory layout (dt=2025-01-01/) | B | de.partitioning | yes | What does a partitioned folder structure look like? (F) | — | A path string dt=2025-01-01/region=EU/ unfolds into nested folders and a query reads the name to prune [S] |
| de.partition-pruning | Partition pruning | B | de.partitioning | yes | Why does filtering on the partition column make queries faster? (F) | — | Query WHERE dt=X lights only the matching folder; others stay dark [S] |
| de.choosing-partition-key | Choosing a partition key (cardinality) | I | de.partition-pruning | yes | What makes a good partition column? (F); Why is partitioning by user_id a bad idea? (M) | — | Three candidate keys: low-cardinality, ideal, user_id with millions of tiny folders [M] |
| de.bucketing | Bucketing (hashing rows into a fixed number of files) | I | de.partitioning | yes | Partitioning vs bucketing? (F) | — | Rows hashed by id into N bucket files; two tables bucketed alike join without a shuffle [M] |
| de.partitioning-vs-bucketing | Partitioning vs bucketing | I | de.choosing-partition-key, de.bucketing | yes | Difference between partitioning and bucketing? (F) | — | Same data: folders by date vs hash buckets by id; a join aligns buckets [M] |
| de.small-files-problem | The small files problem and compaction | I | de.partitioning, de.object-storage | yes | What is the small files problem and how do you fix it? (F); How do you compact files? (M) | — | Thousands of tiny files slow a scan, then a compaction job merges them into a few large ones [M] |
| de.compaction | Compaction and file sizing | A | de.small-files-problem, de.table-formats | yes | How do you compact files in a lake table? (S) | — | Many small files rewritten into target-size files while the old snapshot stays readable until swap [M] |
| de.clustering-and-sorting | Sorting and clustering data inside files (Z-order idea) | A | de.partition-pruning, de.predicate-and-column-pushdown | yes | Partitioning vs clustering? (M) | — | Unsorted files each overlap a filter range; after sorting, min/max stats let most files be skipped [M] |

### M6 Reliable pipelines
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.pipeline-failures | Why pipelines fail (late data, bad data, partial writes) | B | de.data-pipeline | yes | What can go wrong in a pipeline and how do you handle it? (F) | — | Pipeline run with injected faults: late file, bad row, half-written output, each with its remedy [M] |
| de.retries-and-timeouts | Retries, backoff and timeouts | I | de.pipeline-failures | yes | How do retries work and when are they dangerous? (F) | — | Failing call retried with growing backoff gaps; a retry of a non-idempotent write duplicates a row [M] |
| de.idempotency | Idempotent pipelines | I | de.full-vs-incremental-load | yes | What does idempotent mean for a pipeline? (F); What happens if a job runs twice? (F) | — | Job runs twice: non-idempotent doubles the totals, idempotent leaves them unchanged [M] |
| de.overwrite-vs-append | Overwrite vs append vs merge | I | de.idempotency | yes | Overwrite vs append? (F); How do you avoid duplicates on re-run? (M) | — | Re-run a load three ways: append duplicates, overwrite partition is stable, merge is stable [M] |
| de.atomic-writes-and-staging-swap | Atomic writes: write to temp, then swap | A | de.overwrite-vs-append | yes | How do you stop readers seeing half-written data? (S) | — | Writer fills a temp folder while readers see old data, then one rename flips the pointer [M] |
| de.backfill | Backfills and reprocessing | I | de.idempotency, de.partitioning | yes | What is a backfill? (F); How do you reprocess last month's data safely? (M) | — | Calendar of daily partitions; a bug fix reruns last 30 days one partition at a time [M] |
| de.checkpointing-and-restart | Checkpoints and restartability | I | de.pipeline-failures | yes | How does a pipeline resume after a failure? (F) | — | Pipeline crashes at step 3 of 5; restart resumes from saved checkpoint, not step 1 [S] |
| de.late-arriving-data | Late-arriving data (batch view) | I | de.incremental-watermark-column | yes | How do you handle late-arriving records? (F) | — | Event for Monday shows up on Wednesday; reprocess window picks it up and corrects totals [M] |
| de.sla-and-freshness | SLAs, SLOs and data freshness | I | de.pipeline-failures | yes | What is a data SLA? (F); How do you measure freshness? (M) | — | Freshness clock vs SLA line; a delayed run turns the dashboard badge red [S] |

### M7 Change data and history
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.upsert-merge | Upsert / MERGE in pipelines | B | sql.upsert, de.overwrite-vs-append | yes | What is an upsert? (F); Write a MERGE statement. (M) | — | Incoming rows matched against target by key: matches update, new keys insert [M] |
| de.scd-type-1 | SCD Type 1 (overwrite) | B | sql.slowly-changing-dimensions | yes | What is SCD Type 1 and what do you lose? (F) | — | Customer changes city; the row is overwritten in place and history disappears [S] |
| de.scd-type-3 | SCD Type 3 (previous-value column) | I | sql.slowly-changing-dimensions | yes | SCD Type 1 vs 2 vs 3? (F) | — | Row gets current_city and previous_city columns shifting on change; second change loses the oldest [S] |
| de.deduplication | Deduplicating records (ROW_NUMBER, keys) | B | sql.row-number, de.data-cleaning | yes | How do you remove duplicates in SQL or Spark? (F); Keep only the latest record per key? (M) | — | Rows with duplicate keys ranked by ROW_NUMBER over updated_at; only rank 1 survives [M] |
| de.change-data-capture | Change data capture (CDC) | I | de.database-ingestion | yes | What is CDC and why use it? (F); CDC vs full reload? (F) | — | Row changes in source DB flow as an ordered change log to the target, vs repeated full copy [M] |
| de.cdc-methods | CDC methods: timestamp, triggers, log-based | I | de.change-data-capture | yes | Log-based vs query-based CDC? (F); What is a database transaction log? (M) | — | Three lanes: timestamp polling, triggers, log tailing, each catching or missing a delete [M] |
| de.cdc-event-shape | CDC events, deletes and applying them downstream | I | de.cdc-methods, de.upsert-merge | yes | How are deletes represented in CDC? (F); Soft vs hard delete? (F) | — | Insert, update (before/after), delete events applied to target table step by step [M] |
| de.soft-vs-hard-deletes | Soft vs hard deletes in pipelines | I | de.cdc-event-shape | yes | How do you propagate deletes downstream? (M); Soft vs hard delete? (F) | — | Delete in source: hard delete removes the target row, soft delete flips is_deleted and keeps history [S] |
| de.scd-type-2-implementation | Building an SCD Type 2 dimension (validity dates, is_current) | I | sql.slowly-changing-dimensions, sql.natural-vs-surrogate-key, de.upsert-merge | yes | Which columns do you add for SCD Type 2? (F); How do you query as-of a date? (M) | — | Customer moves city; old row closes with end date, new row opens with is_current; as-of query picks right row [M] |
| de.scd-merge-implementation | Loading SCD2 incrementally with MERGE | A | de.scd-type-2-implementation, de.change-data-capture | yes | How would you load a Type 2 dimension incrementally? (S) | — | Daily change batch runs a two-step MERGE: close changed current rows then insert new versions [M] |
| de.late-arriving-dimensions | Late-arriving dimensions and unknown members | A | de.scd-type-2-implementation, sql.star-schema | yes | How do you load a fact whose dimension row has not arrived yet? (S) | — | Fact points to a placeholder Unknown dimension row; when the real row arrives the fact is re-keyed [M] |

### M8 Spark
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.spark-what-and-why | What Spark is and why it exists | B | de.data-volume-velocity-variety, de.hdfs-and-hadoop-legacy | yes | What is Apache Spark? (F); Why is Spark faster than MapReduce? (F) | — | One huge file processed by one laptop crawling vs split across many workers finishing together [M] |
| de.spark-vs-mapreduce | Spark vs Hadoop MapReduce | B | de.spark-what-and-why, de.hdfs-and-hadoop-legacy | yes | Why is Spark faster than Hadoop MapReduce? (F) | — | Multi-step job: MapReduce writes to disk between every step, Spark keeps intermediates in memory [M] |
| de.spark-architecture | Driver, executors, cluster manager (and deploy modes) | B | de.spark-what-and-why | yes | Explain Spark architecture. (F); Client vs cluster mode? (F) | — | Driver sends tasks to executors via a cluster manager; results return [M] |
| de.spark-deploy-modes | Client vs cluster mode, local mode | I | de.spark-architecture | yes | Client mode vs cluster mode? (F) | — | Driver location moves between your laptop and the cluster; closing the laptop kills one and not the other [S] |
| de.pandas-vs-spark | When pandas is enough and when you need Spark | I | de.spark-what-and-why | yes | Pandas vs PySpark? (F); What happens when data does not fit in memory? (M) | — | Data size slider: memory bar of pandas overflows past threshold while Spark spreads out [S] |
| de.dataframe | DataFrames, Datasets and Spark SQL | B | de.spark-architecture, sql.select-from | yes | What is a DataFrame in Spark? (F); Can you run SQL in Spark? (F) | — | A DataFrame with named columns flows through select/filter, with the same logic shown in SQL [M] |
| de.spark-sql | Spark SQL and temp views | B | de.dataframe | yes | Can you run SQL in Spark? How? (F) | — | A DataFrame registered as a temp view; same query written in SQL and DataFrame API gives the same plan [S] |
| de.transformations-vs-actions | Transformations vs actions | B | de.dataframe | yes | Difference between transformation and action? (F); Give examples. (F) | — | Chain of transformations builds a plan silently; one action triggers the run [M] |
| de.lazy-evaluation | Lazy evaluation | B | de.transformations-vs-actions | yes | What is lazy evaluation and why does Spark use it? (F) | — | Plan grows step by step with no work; action fires and optimised plan skips unused steps [M] |
| de.dag-stages-tasks | Jobs, stages and tasks | I | de.lazy-evaluation | yes | How does Spark turn code into jobs, stages and tasks? (M); What is a DAG in Spark? (F) | — | Code becomes a job, split into stages at shuffles, split into tasks per partition [M] |
| de.rdd | RDDs | I | de.lazy-evaluation | yes | What is an RDD? (F); RDD vs DataFrame vs Dataset? (F) | — | Immutable partitioned collection transformed step by step; compared with DataFrame that has named columns [M] |
| de.spark-fault-tolerance | Lineage and fault tolerance | I | de.rdd, de.dag-stages-tasks | yes | How does Spark recover from a lost partition? (M); What is lineage? (F) | — | An executor dies, lost partition recomputed by replaying its lineage chain from the source [M] |
| de.narrow-vs-wide | Narrow vs wide transformations | I | de.dag-stages-tasks | yes | Narrow vs wide transformation? (F) | — | Partitions map one-to-one (narrow) vs fan-in across all partitions (wide) [S] |
| de.shuffle | The shuffle | I | de.narrow-vs-wide | yes | What is a shuffle and why is it expensive? (F); Which operations trigger a shuffle? (M) | — | Rows regroup across machines by key over the network; time and disk bar grow [M] |
| de.spark-memory-and-spill | Executor memory, spill and out-of-memory errors | A | de.spark-architecture, de.shuffle | yes | Why does a Spark job hit OOM? (M); What is spill? (S) | — | Executor memory bar fills from a big shuffle partition; overflow spills to disk, then crashes with OOM [M] |
| de.spark-partitions | Spark partitions, repartition vs coalesce | I | de.dag-stages-tasks, de.shuffle | yes | What is a partition in Spark? (F); Difference between repartition and coalesce? (F) | — | Data split into partitions assigned to cores; too few leaves cores idle, too many adds overhead [M] |
| de.repartition-vs-coalesce | repartition vs coalesce | I | de.spark-partitions | yes | Difference between repartition and coalesce? (F) | — | 8 partitions: coalesce merges neighbours without a shuffle; repartition reshuffles evenly into any count [M] |
| de.cache-persist | cache vs persist | I | de.lazy-evaluation | yes | Difference between cache and persist? (F); When should you not cache? (M) | — | Dataframe reused by two actions: recomputed twice vs cached once in memory [S] |
| de.catalyst-and-tungsten | Catalyst optimizer and reading explain() | I | de.lazy-evaluation | yes | What does the Catalyst optimizer do? (F); How do you read explain()? (M) | — | Logical plan rewritten (filter pushed down) into an optimised physical plan shown via explain [M] |
| de.spark-read-write-modes | Reading and writing: schema inference, save modes, partitionBy | B | de.dataframe, de.partitioning | yes | What are Spark save modes (append, overwrite, ignore, error)? (F) | — | Writing to an existing path under four save modes with outcomes shown [S] |
| de.spark-udfs | UDFs and why built-ins are faster | I | de.dataframe, de.catalyst-and-tungsten | yes | What is a UDF? (F); What is its cost? (M) | — | Built-in function stays inside optimiser; a UDF is a black box row-by-row crossing a language boundary [M] |
| de.spark-joins-basic | Joins in Spark and why they shuffle | I | de.shuffle, sql.inner-join | yes | How does a join work in Spark? (F) | — | Two tables shuffled by join key to the same partitions, then matched [M] |
| de.broadcast-join | Broadcast join vs sort-merge join | I | de.spark-joins-basic | yes | What is a broadcast join and when do you use it? (F) | — | Small table copied to every executor, no shuffle of big table, vs sort-merge shuffling both [M] |
| de.data-skew | Data skew and salting | A | de.shuffle, de.broadcast-join | yes | What is data skew and how do you fix it? (M); What is salting? (S) | — | One partition holds a hot key and stalls; salting spreads it across tasks [M] |
| de.spark-aqe | Adaptive query execution | A | de.catalyst-and-tungsten, de.data-skew | yes | What is AQE and what does it change at runtime? (S) | — | Plan starts with static choices; runtime stats make it switch to broadcast join and split a skewed partition [M] |

### M9 Kafka and messaging
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.message-queue-vs-log | Message queue vs event log | B | de.batch-vs-streaming | yes | What is a message queue? (F); Queue vs log (RabbitMQ vs Kafka)? (M) | — | Queue deletes a message once read; log keeps it and consumers track their own place [M] |
| de.pub-sub | Publish/subscribe | B | de.message-queue-vs-log | yes | What is pub/sub? (F) | — | One publisher message fans out to several subscribers independently [S] |
| de.dead-letter-queue | Dead-letter queues and poison messages | I | de.retries-and-timeouts, de.pub-sub | yes | What is a DLQ? (F); How do you handle a bad message? (M) | — | A message fails three retries and is moved to a side queue so the main flow keeps moving [M] |
| de.kafka-fundamentals | What Kafka is | B | de.pub-sub | yes | What is Kafka and what is it used for? (F) | — | Producers write to Kafka cluster, consumers read at their own pace, data replayable [M] |
| de.kafka-topics-partitions | Topics and partitions | B | de.kafka-fundamentals | yes | What is a topic and a partition? (F); Why partition a topic? (F) | — | A topic splits into ordered partitions; messages routed and appended [M] |
| de.kafka-offsets | Offsets | B | de.kafka-topics-partitions | yes | What is an offset? (F); Who stores consumer offsets? (M) | — | Offset pointer moves along a partition log; consumer restart resumes from committed offset [S] |
| de.kafka-producer | Producers, keys and partition choice | I | de.kafka-topics-partitions | yes | What is a producer? (F); How does a producer choose a partition? (M) | — | Producer hashes key to choose partition; same key always same partition, order kept [M] |
| de.kafka-consumer-groups | Consumers and consumer groups | I | de.kafka-offsets | yes | What is a consumer group? (F); What happens if consumers outnumber partitions? (M) | — | Partitions split among group members; adding consumer redistributes; extras sit idle [M] |
| de.kafka-vs-rabbitmq | Kafka vs RabbitMQ / SQS | I | de.message-queue-vs-log, de.kafka-consumer-groups | yes | Kafka vs RabbitMQ? (F) | — | Same workload: broker routes and deletes per message vs log retained and replayed by offset [M] |
| de.kafka-brokers-replication | Brokers, replication, leader and ISR | I | de.kafka-topics-partitions | yes | What is a broker? (F); What is the replication factor? (F); What is the ISR? (M) | — | Partition leader on one broker with followers; leader dies, an in-sync follower takes over [M] |
| de.kafka-retention-compaction | Retention and log compaction | I | de.kafka-topics-partitions | yes | How long does Kafka keep data? (F); What is log compaction? (M) | — | Old segments expire by time; compacted topic keeps only latest value per key [M] |
| de.delivery-semantics | At-most-once, at-least-once, exactly-once | I | de.kafka-offsets | yes | Explain delivery semantics. (F); What does at-least-once mean for duplicates? (F) | — | Send/ack timeline with a lost ack: at-most-once loses, at-least-once duplicates, exactly-once dedups [M] |
| de.kafka-connect-schema-registry | Kafka Connect and Schema Registry | I | de.kafka-fundamentals, de.schema-evolution | yes | What is Kafka Connect? (F); Why use a schema registry? (M) | — | Connector moves DB rows into topic; registry checks each message schema before accepting [S] |
| de.kafka-rebalance-lag | Consumer rebalancing and lag | A | de.kafka-consumer-groups | yes | What is consumer lag? (F); What triggers a rebalance? (M) | — | Consumer joins or dies, partitions pause and reassign; lag bar grows then shrinks [M] |
| de.exactly-once-end-to-end | At-least-once + idempotent sink = effectively once | A | de.idempotency, de.delivery-semantics | yes | How do you get exactly-once results? (S) | — | Duplicate delivery hits an idempotent sink keyed by id and result stays correct [M] |

### M10 Stream processing
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.stream-processing-basics | Stream processing: events, stateless vs stateful | I | de.batch-vs-streaming | yes | What is stream processing? (F); Stateless vs stateful operations? (M) | — | Events flow through stateless filter vs a stateful running count [S] |
| de.event-time-vs-processing-time | Event time vs processing time | I | de.stream-processing-basics | yes | Event time vs processing time? (F) | — | Events carry timestamps, arrive out of order; the two clocks drawn on parallel axes [M] |
| de.windowing | Windows: tumbling, sliding, session | I | de.event-time-vs-processing-time | yes | Tumbling vs sliding window? (F); What is a session window? (M) | — | Same event stream cut into tumbling, sliding and session windows with counts [M] |
| de.spark-structured-streaming | Spark Structured Streaming basics | I | de.dataframe, de.stream-processing-basics | yes | What is Structured Streaming? (F); Micro-batch vs continuous? (S) | — | Stream treated as an unbounded table; each micro-batch appends rows and updates result [M] |
| de.lambda-vs-kappa | Lambda vs Kappa architecture | I | de.stream-processing-basics | yes | What is Lambda architecture? (F); Lambda vs Kappa? (M) | — | Lambda: batch and speed paths merge in a serving layer; Kappa: one stream path with replay [M] |
| de.watermarks-late-events | Watermarks and late events | A | de.windowing | yes | What is a watermark? (M); What happens to events after the watermark? (S) | — | Watermark line trails max event time; a late event inside it is counted, beyond it is dropped [M] |
| de.stream-state-and-checkpoint | State stores and checkpointing | A | de.stream-processing-basics, de.checkpointing-and-restart | yes | How does a streaming job keep state across restarts? (S) | — | Running counts in a state store snapshotted; crash restores from checkpoint [M] |
| de.stream-joins | Stream-stream and stream-table joins | A | de.windowing, de.stream-state-and-checkpoint | yes | How do you join two streams? (S) | — | Two event streams buffered in state within a time window until matching keys meet; table join is a lookup [M] |
| de.flink-vs-spark-streaming | Flink vs Spark Streaming (true vs micro-batch) | A | de.spark-structured-streaming | yes | Flink vs Spark Streaming? (M) | — | Same events: Spark collects tiny batches before running, Flink processes each event as it arrives; latency lines compared [M] |

### M11 Orchestration
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.what-is-orchestration | What orchestration is (and why cron isn't enough) | B | de.data-pipeline | yes | What is workflow orchestration? (F); Why not just use cron? (F) | — | Cron scripts fail silently vs orchestrator sees dependencies, retries and alerts [S] |
| de.dag | DAGs: tasks and dependencies | B | de.what-is-orchestration | yes | What is a DAG and why acyclic? (F) | — | Tasks as nodes with arrows; run order resolves, a cycle is rejected [M] |
| de.airflow-architecture | Airflow components: scheduler, executor, workers, metadata DB | I | de.dag | yes | Explain Airflow architecture. (F) | — | Scheduler reads DAG, queues tasks to executor, workers run them, metadata DB updated [M] |
| de.airflow-operators-tasks | Operators, tasks, sensors and XCom | I | de.airflow-architecture | yes | Operator vs task vs task instance? (F); What is a sensor? (F); What is XCom and what are its limits? (M) | — | Operator template instantiated into tasks; sensor waits; XCom passes small value [M] |
| de.airflow-xcom-and-data | Passing data between tasks (XCom) and what not to do | I | de.airflow-operators-tasks | yes | What is XCom and why not pass big data through it? (F) | — | Task passes a small value via metadata DB; a large dataframe overloads it, so a file path is passed instead [S] |
| de.airflow-scheduling | Schedules, logical date, catchup and event triggers | I | de.airflow-architecture, de.backfill | yes | What is catchup/backfill in Airflow? (F); What is the logical (execution) date? (M) | — | Calendar of runs with logical date vs actual run time; catchup fills missed dates [M] |
| de.event-vs-time-triggers | Time-based vs event-based triggering | I | de.airflow-scheduling | yes | How do you trigger a pipeline when a file arrives? (M); Scheduled vs event-driven run? (F) | — | Clock-driven run at 02:00 misses a late file; sensor or event trigger starts the moment it lands [S] |
| de.airflow-retries-and-trigger-rules | Retries, failure handling, trigger rules | I | de.airflow-operators-tasks, de.retries-and-timeouts | yes | How do you handle task failures in Airflow? (F); What are trigger rules? (M) | — | A failed task retries then fails; downstream behaviour under all_success vs all_done [M] |
| de.orchestration-alternatives | Airflow vs Prefect/Dagster/cloud schedulers (one page) | I | de.dag | yes | Name another orchestrator besides Airflow. (F); Airflow vs Dagster? (M) | — | One workflow expressed as task-centric Airflow DAG vs asset-centric graph in Dagster [S] |
| de.idempotent-dags | Designing idempotent, parameterised DAGs | A | de.airflow-scheduling, de.idempotency | yes | How do you make an Airflow DAG idempotent? (M) | — | A DAG run for date D rerun twice writes the same partition via parameterised date [M] |

### M12 Data quality, governance and observability
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.data-quality-basics | Data quality dimensions (accuracy, completeness, consistency, timeliness, uniqueness) | B | de.data-cleaning | yes | What are the dimensions of data quality? (F); How do you ensure data quality? (F) | — | Five quality dimensions as a checklist stamped on a sample table with defects [S] |
| de.data-validation-checks | Validation checks in pipelines (not null, unique, ranges, row counts) | I | de.data-quality-basics | yes | What checks do you add to a pipeline? (F); Fail the pipeline or quarantine rows? (M) | — | Rows pass through checks (not null, range, unique); failing rows go to quarantine [M] |
| de.reconciliation | Reconciliation: row counts, checksums, source vs target | I | de.data-validation-checks | yes | How do you verify the target matches the source? (F) | — | Source and target counts and checksums compared side by side; mismatch flagged [S] |
| de.data-observability | Monitoring, alerting and observability | I | de.sla-and-freshness | yes | How do you monitor pipelines? (F) | — | Dashboard of freshness, volume, failures with an alert firing on a drop [S] |
| de.data-lineage | Data lineage | I | de.data-pipeline | yes | What is data lineage and why does it matter? (F) | — | A column traced back through tables to its sources; a change highlights downstream impact [M] |
| de.metadata-and-catalog | Metadata and data catalogs | B | de.data-lake | yes | What is metadata? (F); What is a data catalog? (F) | — | Tables get descriptions, owners and tags in a searchable catalog panel [S] |
| de.data-governance | Data governance and security basics (ownership, access, encryption) | B | de.metadata-and-catalog | yes | What is data governance? (F); How do you secure data in a lake? (F) | — | Roles request access to a dataset; policy gates allow or deny and log [S] |
| de.security-basics | Access control, encryption at rest/in transit | B | de.data-governance | yes | How do you secure data in a lake? (F) | — | Data travels encrypted over the wire and is stored encrypted; a role without grant is refused [S] |
| de.pii-masking-and-compliance | PII, masking, GDPR-style deletion | I | de.data-governance | yes | What is PII and how do you protect it in a pipeline? (F) | — | Name and email columns masked or hashed; a deletion request propagates to all copies [M] |
| de.data-contracts | Data contracts and schema checks | A | de.schema-evolution, de.data-validation-checks | yes | What is a data contract? (M) | — | Producer proposes schema change; contract check blocks a breaking one before consumers break [M] |

### M13 Warehouse transformation and modelling
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.dbt-what-and-why | What dbt is | I | de.elt, sql.select-from | yes | What is dbt and where does it fit? (F); Does dbt do extract or load? (F) | — | SQL select files compile into tables inside the warehouse, only the T of ELT [S] |
| de.dbt-models-and-ref | Models, ref() and the dependency graph | I | de.dbt-what-and-why | yes | What is a dbt model? (F); What does ref() do? (F) | — | Models referencing each other via ref() build a dependency graph run in order [M] |
| de.dbt-materializations | Materializations: view, table, incremental, ephemeral | I | de.dbt-models-and-ref, sql.views | yes | Table vs view vs incremental in dbt? (F) | — | Same model built as view, table, incremental; storage and run-cost compared [M] |
| de.dbt-tests-and-docs | dbt tests, sources and docs | I | de.dbt-models-and-ref, de.data-validation-checks | yes | How do you test data in dbt? (F) | — | Tests run after a model; failure stops downstream; docs site generated [S] |
| de.layered-modelling | Staging, intermediate, marts layering | I | de.dbt-models-and-ref, de.medallion-architecture, sql.star-schema | yes | How do you structure a warehouse project? (F) | — | Raw sources flow staging to intermediate to marts, each layer with its job [M] |
| de.one-big-table-vs-star | Wide/flat tables vs star schema in the warehouse | A | sql.star-schema, de.layered-modelling | yes | Why denormalise for analytics? (M) | — | A query joins five star tables vs reads one wide table; size and join cost compared [M] |
| de.data-vault-intro | Data Vault in one page | A | de.layered-modelling | yes | What is Data Vault? (M) | — | Hubs, links and satellites built from one customer-order example, change added as new satellite row [M] |
| de.metrics-and-semantic-layer | Metrics and the semantic layer | A | de.layered-modelling | yes | What is a semantic layer? (M) | — | Two dashboards compute revenue differently; a shared metric definition makes both agree [M] |
| de.master-data-and-golden-record | Master data and entity resolution | A | de.deduplication | yes | What is master data management? (M) | — | Three customer records from different systems matched and merged into one golden record [M] |
| de.dbt-incremental-and-snapshots | dbt incremental models and snapshots | A | de.dbt-materializations, de.scd-type-2-implementation | yes | How do dbt snapshots implement SCD2? (M) | — | Incremental run adds only new rows; snapshot closes and opens SCD2 rows [M] |

### M14 Performance, testing and design patterns
| id | title | lvl | prereqs | anim | question seeds | maps | animation idea |
|---|---|---|---|---|---|---|---|
| de.query-cost-and-pruning-in-warehouses | Why a warehouse query is slow or expensive (scan size, clustering) | I | de.predicate-and-column-pushdown, de.partition-pruning, de.data-warehouse | yes | How do you speed up a slow warehouse query? (F) | — | Bytes-scanned meter drops as filters, partitions and column selection are applied [M] |
| de.cost-management | Controlling pipeline cost (storage tiers, lifecycle, right-sizing) | A | de.storage-compute-separation | yes | How would you cut pipeline cost? (S) | — | Cost bar breakdown; moving cold data to cheap tier, expiring old data, shrinking the cluster each lowers it [M] |
| de.testing-pipelines | Testing pipelines (unit, data tests, staging env) | I | de.data-validation-checks | yes | How do you test a data pipeline? (F) | — | Test pyramid: unit test a transform, data test output, run on staging copy [S] |
| de.ci-cd-for-data | CI/CD and version control for pipelines | I | de.testing-pipelines | yes | How do you deploy pipeline code safely? (F) | — | Pull request triggers tests, then deploy to prod; a failure blocks the merge [S] |
| de.design-batch-pipeline | Designing a batch pipeline end to end | A | de.idempotent-dags, de.incremental-watermark-column, de.medallion-architecture, de.backfill | yes | Design a daily sales pipeline. (S) | — | Daily sales pipeline assembled block by block: ingest, bronze, silver, gold, schedule, alerts [L] |
| de.design-streaming-pipeline | Designing a streaming pipeline end to end | A | de.watermarks-late-events, de.exactly-once-end-to-end | yes | Design a clickstream pipeline. (S) | — | Clickstream flows app, Kafka, stream job with windows, sink; failure points annotated [L] |

## Cut list (after override)
- Still excluded as owned elsewhere: surrogate vs natural keys (`sql.natural-vs-surrogate-key`), fact table grain (`sql.grain-of-a-fact-table`), view vs materialized view (`sql.views`), scaling up vs out (`sd.vertical-vs-horizontal-scaling`), CAP (`sd.cap-and-pacelc`), NoSQL types (`sd.nosql-families`, `sd.sql-vs-nosql`), sharding vs partitioning (`sd.sharding`, `sql.partitioning`), caching layers (`sd.what-is-caching`), backpressure (`sd.backpressure`). The thin question items for these stay below.
- Still excluded as trivia/buzzwords: Hadoop/YARN/Hive internals, Pig, Sqoop, Oozie, RDD API minutiae, Hudi/Delta feature matrices, SCD types 4-7, Airflow operator catalogues and version differences, specific cloud services (AWS domain), data mesh/fabric, reverse ETL, feature stores, Spark config catalogues, generic pandas/SQL topics.

## Counts
- Total concepts: **160** (M1 10, M2 10, M3 14, M4 12, M5 9, M6 9, M7 11, M8 25, M9 15, M10 9, M11 10, M12 10, M13 10, M14 6).
- By level: B 55, I 80, A 25.
- Anim yes: 160 (100%).

## Questions-only items
| slug | question |
|---|---|
| de.q.data-engineer-vs-analyst-vs-scientist | How do data engineer, data analyst and data scientist roles differ? |
| de.q.batch-vs-stream-usecases | Give use cases where batch is right and where streaming is right. |
| de.q.parquet-vs-avro-vs-csv | When would you choose Parquet, Avro, JSON or CSV? |
| de.q.row-vs-columnar | Row-oriented vs column-oriented formats: when is each better? |
| de.q.cache-vs-persist | cache vs persist? |
| de.q.groupbykey-vs-reducebykey | groupByKey vs reduceByKey, which is better and why? |
| de.q.map-vs-flatmap | map vs flatMap in Spark? |
| de.q.partitioning-vs-sharding | Partitioning vs sharding vs replication? |
| de.q.fact-vs-dimension-in-etl | How do facts and dimensions differ and which loads first? (cross-reference SQL) |
| de.q.scd-types-compared | SCD Type 1 vs 2 vs 3? |
| de.q.kafka-partition-vs-consumer-group | What is the relationship between partitions and consumers in a group? |
| de.q.at-least-once-vs-exactly-once | At-least-once vs exactly-once? |
| de.q.airflow-dag-vs-task-vs-operator | DAG vs task vs operator? |
| de.q.airflow-vs-cron | Why use Airflow instead of cron? |
| de.q.view-vs-materialized-view | View vs materialized view? |
| de.q.dbt-view-vs-table-vs-incremental | dbt materialisations compared? |
| de.q.delta-vs-parquet | Delta table vs plain Parquet? |
| de.q.hdfs-vs-s3 | HDFS vs S3 (object storage)? |
| de.q.olap-vs-oltp-in-pipelines | Why separate OLTP and OLAP systems? (cross-reference SQL) |
| de.q.data-quality-practices | How do you ensure data quality in a pipeline? |
| de.q.handle-duplicates-late-data | How do you handle duplicates and late data? |
| de.q.slow-spark-job | A Spark job is slow, how do you investigate? |
| de.q.sql-vs-nosql | SQL vs NoSQL? |
| de.q.vertical-vs-horizontal-scaling | Vertical vs horizontal scaling? |
| de.q.cap-theorem | What is the CAP theorem? |

## Cross-domain id requests
- SQL dependencies (checked present): sql.oltp-vs-olap, sql.group-by, sql.inner-join, sql.select-from, sql.upsert, sql.row-number, sql.views, sql.star-schema, sql.slowly-changing-dimensions, sql.natural-vs-surrogate-key, sql.acid-atomicity-consistency.
- System-design references `de.kafka-fundamentals` and `de.change-data-capture` (both exist). AWS depends on: de.data-lake, de.parquet, de.etl, de.batch-vs-streaming.

## Review notes
- Cap: draft had 168 concepts (B 60, I 83, A 25); cut to 118 (B 42, I 65, A 11), anim yes 59 (50%, was 56%; many draft "yes" on pure-explanation items flipped to no: sources/sinks, cleaning, retries, overwrite-vs-append, CDC methods/events, narrow-vs-wide, cache-persist, pub/sub, producers, Lambda/Kappa, dbt intro/models, validation, MPP, storage-compute, checkpointing).
- Merges (near-duplicates): ETL/ELT/ETL-vs-ELT into etl + elt; data-mart and DB-vs-warehouse into data-warehouse; compaction into small-files; file-ingestion into staging-area; RDD + fault-tolerance; Spark SQL into DataFrame; repartition/coalesce into spark-partitions; Airflow XCom and event triggers folded into operators and scheduling; CDC deletes folded into cdc-event-shape; security-basics folded into governance; profiling into cleaning.
- De-duplication against other domains: SCD intro/1/3, surrogate keys, fact grain, views-vs-materialized-views now point at `sql.*` (exact ids checked against sql.draft.md, replacing the guessed ones). Scaling, CAP, sharding, caching, DLQ, backpressure removed (system-design/CS own them) and kept as question-only items where they are stock fresher questions.
- Demoted to question-only: ORC, file-format comparison, latency vs throughput, lake vs warehouse, RDD vs DataFrame, repartition vs coalesce, Kafka vs RabbitMQ, Spark vs MapReduce, client vs cluster mode, Airflow alternatives, UDF cost, OOM, Flink vs Spark Streaming, DLQ.
- Level fixes: `de.object-storage` and `de.data-lake` kept B; `de.kafka-rebalance-lag` set A; exactly-once moved after delivery-semantics (prereq order); M12 (quality) now precedes M13 (dbt) so `dbt-tests-and-docs` prerequisites come earlier. `de.cdc-intro` renamed `de.change-data-capture` and `de.kafka-what-and-why` renamed `de.kafka-fundamentals` to match ids already used by the system-design draft. `de.olap-cubes-and-mpp` renamed `de.mpp-warehouses`.
- Fresher fit: every B and I concept has at least one F-tagged seed (verified by script); seeds that were mid/senior-only in the draft (Kafka producer/rebalance, catalyst, API ingestion, Spark partitions) now lead with an F question. A concepts (11) keep senior seeds and are limited to skew, SCD2 MERGE, rebalance/lag, exactly-once, watermarks, streaming state, idempotent DAGs, dbt snapshots, data contracts, and the two design concepts.
- Top ~30 fresher/junior DE questions coverage check: role of a DE and DE vs analyst/scientist (what-is-data-engineering + q); ETL vs ELT; 3 Vs; batch vs stream; structured vs unstructured; CSV vs Parquet vs Avro; row vs column; data lake vs warehouse vs lakehouse; OLTP vs OLAP (sql); star/snowflake, fact/dimension (sql); SCD types (sql + scd-type-2-implementation + q); partitioning vs bucketing; full vs incremental load; idempotency; backfill; dedup in SQL/Spark; CDC; schema evolution; medallion; Spark architecture; RDD vs DataFrame; transformation vs action; lazy evaluation; narrow vs wide; shuffle; cache vs persist; repartition vs coalesce; broadcast join; skew; Kafka topics/partitions/offsets/consumer groups; delivery semantics; Kafka vs RabbitMQ; Airflow DAG/operators/scheduling/catchup; Airflow vs cron; dbt basics; data quality; handling late data. All covered.
- DAG check: scripted; every DE prerequisite is either an earlier DE row or an exact id in sql.draft.md; no cycles.


## Override revision
Owner overrides (no concept cap, 100% animated, size tags) applied.
- Restored from the draft (cut/merged/demoted only for the 120 cap or the 60% animation target): `de.data-engineer-toolbox`, `de.data-serving-layer`, `de.latency-vs-throughput`, `de.file-format-comparison`, `de.orc`, `de.database-vs-data-warehouse`, `de.data-mart`, `de.lake-vs-warehouse`, `de.table-format-acid-snapshots`, `de.etl-vs-elt`, `de.file-ingestion`, `de.hive-style-paths`, `de.compaction`, `de.clustering-and-sorting`, `de.atomic-writes-and-staging-swap`, `de.soft-vs-hard-deletes`, `de.scd-type-1`, `de.scd-type-3`, `de.spark-sql`, `de.rdd`, `de.spark-fault-tolerance`, `de.repartition-vs-coalesce`, `de.spark-udfs`, `de.spark-deploy-modes`, `de.spark-vs-mapreduce`, `de.spark-memory-and-spill`, `de.spark-aqe`, `de.kafka-vs-rabbitmq`, `de.dead-letter-queue`, `de.stream-joins`, `de.flink-vs-spark-streaming`, `de.airflow-xcom-and-data`, `de.event-vs-time-triggers`, `de.orchestration-alternatives`, `de.one-big-table-vs-star`, `de.data-vault-intro`, `de.metrics-and-semantic-layer`, `de.master-data-and-golden-record`, `de.cost-management`, `de.security-basics`, `de.data-profiling`.
- Replaced `de.rdd-and-lineage` by the two draft concepts `de.rdd` and `de.spark-fault-tolerance`.
- Newly added: `de.late-arriving-dimensions` (A), `de.bucketing` (I, was only a comparison question).
- Question items that became concepts were removed from Questions-only; genuine Q&A items remain.
- Every row now has anim=yes and an `animation idea` ending in a size tag (S/M/L). No row is `[L]` except the two end-to-end design walkthroughs, each a single assembled diagram.
- Final counts: total 160, B 55, I 80, A 25; anim yes = 160.
