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
Columns: id | title | lvl | prereqs | anim | question seeds | maps to existing (all —).

### M1 What is data engineering
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.what-is-data-engineering | What data engineering is | B | — | no | What does a data engineer do? (F); How do data engineer, analyst and scientist differ? (F) | — |
| de.structured-semi-structured-unstructured | Structured, semi-structured, unstructured data | B | de.what-is-data-engineering | no | Difference between structured, semi-structured and unstructured data, with examples? (F) | — |
| de.data-sources-and-sinks | Sources and sinks | B | de.what-is-data-engineering | no | What are common data sources for a pipeline? (F); What is a sink? (F) | — |
| de.data-pipeline | What a data pipeline is | B | de.data-sources-and-sinks | yes | What is a data pipeline and what are its stages? (F) | — |
| de.data-lifecycle | Data lifecycle: generate, ingest, store, transform, serve | B | de.data-pipeline | no | Walk me through the data engineering lifecycle. (F); How do analysts consume your pipeline's output? (F) | — |
| de.data-volume-velocity-variety | Volume, velocity, variety (the 3 Vs) | B | de.what-is-data-engineering | no | What is big data and what are the 3 Vs? (F) | — |
| de.batch-vs-streaming | Batch vs streaming processing | B | de.data-pipeline | yes | Difference between batch and stream processing? (F); Give a use case for each. (F) | — |

### M2 Data and file formats
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.csv-and-json | CSV and JSON | B | de.structured-semi-structured-unstructured | no | CSV vs JSON: pros and cons? (F); Why is CSV a poor choice for big data? (F) | — |
| de.schema-and-serialization | Schema and serialization/deserialization | B | de.csv-and-json | no | What is serialization? (F); What is a schema and why does it matter? (F) | — |
| de.row-vs-column-storage | Row-oriented vs column-oriented storage | B | de.csv-and-json, sql.oltp-vs-olap | yes | Difference between row-based and columnar storage? (F); Why is columnar faster for analytics? (F) | — |
| de.parquet | Parquet | B | de.row-vs-column-storage | yes | What is Parquet and why is it popular? (F); Parquet vs CSV? (F) | — |
| de.avro | Avro | I | de.schema-and-serialization, de.row-vs-column-storage | no | What is Avro and how does it differ from Parquet? (F) | — |
| de.compression | Compression: gzip, snappy, zstd | I | de.parquet | no | Why compress data? (F); Snappy vs gzip trade-off? (F) | — |
| de.predicate-and-column-pushdown | Column pruning and predicate pushdown | I | de.parquet | yes | Why does selecting fewer columns make Parquet reads faster? (F); What is predicate pushdown? (M) | — |
| de.schema-evolution | Schema evolution and compatibility | I | de.avro | yes | What happens when a source adds a column? (F); What is schema evolution? (M) | — |

### M3 Storage architectures
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.schema-on-read-vs-write | Schema-on-read vs schema-on-write | B | de.schema-and-serialization | no | Difference between schema-on-read and schema-on-write? (F) | — |
| de.data-warehouse | Data warehouse (and data marts) | B | sql.oltp-vs-olap | yes | What is a data warehouse and how is it different from a database? (F); What is a data mart? (F) | — |
| de.data-lake | Data lake | B | de.schema-on-read-vs-write, de.parquet | yes | What is a data lake and a "data swamp"? (F); Data lake vs data warehouse? (F) | — |
| de.object-storage | Object storage (S3-style) | B | de.data-lake | yes | What is object storage and how does it differ from a file system? (F) | — |
| de.hdfs-and-hadoop-legacy | Hadoop, HDFS and MapReduce in one page | I | de.object-storage | no | What is Hadoop and is it still used? (F); HDFS vs S3? (F) | — |
| de.lakehouse | Data lakehouse | I | de.data-warehouse, de.data-lake | no | What is a lakehouse and what problem does it solve? (F); Lake vs warehouse vs lakehouse? (F) | — |
| de.table-formats | Open table formats (Delta, Iceberg, Hudi): ACID and time travel on files | I | de.lakehouse, de.parquet | yes | Parquet file vs Delta table? (F); What problem do table formats solve? (M) | — |
| de.storage-compute-separation | Separation of storage and compute | I | de.object-storage, de.data-warehouse | no | What does "separating storage and compute" mean and why does it matter? (F) | — |
| de.mpp-warehouses | MPP warehouses: how queries run in parallel | I | de.data-warehouse | no | What is an MPP database? (F); How does a warehouse scale a query? (M) | — |
| de.medallion-architecture | Medallion layers: bronze, silver, gold | I | de.lakehouse | yes | What goes in bronze vs silver vs gold? (F) | — |

### M4 Ingestion and ETL / ELT
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.etl | ETL: extract, transform, load | B | de.data-pipeline | yes | What is ETL? (F); Explain each stage with an example. (F) | — |
| de.elt | ELT (and ETL vs ELT) | B | de.etl, de.data-warehouse | yes | What is ELT and why has it become popular? (F); Difference between ETL and ELT? (F) | — |
| de.staging-area | Staging area / landing zone (and file drops) | B | de.etl, de.csv-and-json | no | What is a staging area and why use one? (F); A daily file arrives late or twice: what do you do? (M) | — |
| de.data-transformation-basics | Common transformations: filter, join, aggregate, enrich | B | de.etl, sql.group-by | no | What transformations do you typically apply in a pipeline? (F) | — |
| de.data-cleaning | Cleaning data: nulls, duplicates, types, outliers (and profiling) | B | de.data-transformation-basics | no | How do you handle missing values and duplicates? (F); What is data profiling? (F) | — |
| de.full-vs-incremental-load | Full load vs incremental load | B | de.etl | yes | Difference between full and incremental load? (F); When is full load better? (M) | — |
| de.incremental-watermark-column | Incremental loads with a high-water mark | I | de.full-vs-incremental-load | yes | How do you load only new or changed rows? (F); What breaks if updated_at is unreliable? (S) | — |
| de.api-ingestion | Ingesting from APIs (pagination, rate limits, retries) | I | de.data-sources-and-sinks | no | How would you ingest data from a paginated REST API? (F); How do you handle rate limits? (M) | — |
| de.database-ingestion | Ingesting from databases (snapshots, exports, read replicas) | I | de.data-sources-and-sinks, sql.inner-join | no | How do you pull data from a production database without slowing it? (F) | — |

### M5 Partitioning and layout
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.partitioning | Partitioning data by a column (Hive-style folders) | B | de.parquet | yes | What is partitioning and why do it? (F); How would you partition sales data? (F) | — |
| de.partition-pruning | Partition pruning | B | de.partitioning | yes | Why does filtering on the partition column make queries faster? (F) | — |
| de.choosing-partition-key | Choosing a partition key (cardinality) | I | de.partition-pruning | no | What makes a good partition column? (F); Why is partitioning by user_id a bad idea? (M) | — |
| de.partitioning-vs-bucketing | Partitioning vs bucketing | I | de.choosing-partition-key | no | Difference between partitioning and bucketing? (F) | — |
| de.small-files-problem | The small files problem and compaction | I | de.partitioning, de.object-storage | yes | What is the small files problem and how do you fix it? (F); How do you compact files? (M) | — |

### M6 Reliable pipelines
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.pipeline-failures | Why pipelines fail (late data, bad data, partial writes) | B | de.data-pipeline | no | What can go wrong in a pipeline and how do you handle it? (F) | — |
| de.retries-and-timeouts | Retries, backoff and timeouts | I | de.pipeline-failures | no | How do retries work and when are they dangerous? (F) | — |
| de.idempotency | Idempotent pipelines | I | de.full-vs-incremental-load | yes | What does idempotent mean for a pipeline? (F); What happens if a job runs twice? (F) | — |
| de.overwrite-vs-append | Overwrite vs append vs merge | I | de.idempotency | no | Overwrite vs append? (F); How do you avoid duplicates on re-run? (M) | — |
| de.backfill | Backfills and reprocessing | I | de.idempotency, de.partitioning | yes | What is a backfill? (F); How do you reprocess last month's data safely? (M) | — |
| de.checkpointing-and-restart | Checkpoints and restartability | I | de.pipeline-failures | no | How does a pipeline resume after a failure? (F) | — |
| de.late-arriving-data | Late-arriving data (batch view) | I | de.incremental-watermark-column | yes | How do you handle late-arriving records? (F) | — |
| de.sla-and-freshness | SLAs, SLOs and data freshness | I | de.pipeline-failures | no | What is a data SLA? (F); How do you measure freshness? (M) | — |

### M7 Change data and history
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.upsert-merge | Upsert / MERGE in pipelines | B | sql.upsert, de.overwrite-vs-append | yes | What is an upsert? (F); Write a MERGE statement. (M) | — |
| de.deduplication | Deduplicating records (ROW_NUMBER, keys) | B | sql.row-number, de.data-cleaning | yes | How do you remove duplicates in SQL or Spark? (F); Keep only the latest record per key? (M) | — |
| de.change-data-capture | Change data capture (CDC) | I | de.database-ingestion | yes | What is CDC and why use it? (F); CDC vs full reload? (F) | — |
| de.cdc-methods | CDC methods: timestamp, triggers, log-based | I | de.change-data-capture | no | Log-based vs query-based CDC? (F); What is a database transaction log? (M) | — |
| de.cdc-event-shape | CDC events, deletes and applying them downstream | I | de.cdc-methods, de.upsert-merge | no | How are deletes represented in CDC? (F); Soft vs hard delete? (F) | — |
| de.scd-type-2-implementation | Building an SCD Type 2 dimension (validity dates, is_current) | I | sql.slowly-changing-dimensions, sql.surrogate-keys-in-warehouses, de.upsert-merge | yes | Which columns do you add for SCD Type 2? (F); How do you query as-of a date? (M) | — |
| de.scd-merge-implementation | Loading SCD2 incrementally with MERGE | A | de.scd-type-2-implementation, de.change-data-capture | yes | How would you load a Type 2 dimension incrementally? (S) | — |

### M8 Spark
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.spark-what-and-why | What Spark is and why it exists | B | de.data-volume-velocity-variety, de.hdfs-and-hadoop-legacy | yes | What is Apache Spark? (F); Why is Spark faster than MapReduce? (F) | — |
| de.spark-architecture | Driver, executors, cluster manager (and deploy modes) | B | de.spark-what-and-why | yes | Explain Spark architecture. (F); Client vs cluster mode? (F) | — |
| de.pandas-vs-spark | When pandas is enough and when you need Spark | I | de.spark-what-and-why | no | Pandas vs PySpark? (F); What happens when data does not fit in memory? (M) | — |
| de.dataframe | DataFrames, Datasets and Spark SQL | B | de.spark-architecture, sql.select-from | yes | What is a DataFrame in Spark? (F); Can you run SQL in Spark? (F) | — |
| de.transformations-vs-actions | Transformations vs actions | B | de.dataframe | yes | Difference between transformation and action? (F); Give examples. (F) | — |
| de.lazy-evaluation | Lazy evaluation | B | de.transformations-vs-actions | yes | What is lazy evaluation and why does Spark use it? (F) | — |
| de.rdd-and-lineage | RDDs, lineage and fault tolerance | I | de.lazy-evaluation | yes | What is an RDD? (F); RDD vs DataFrame? (F); How does Spark recover a lost partition? (M) | — |
| de.dag-stages-tasks | Jobs, stages and tasks | I | de.lazy-evaluation | yes | How does Spark turn code into jobs, stages and tasks? (M); What is a DAG in Spark? (F) | — |
| de.narrow-vs-wide | Narrow vs wide transformations | I | de.dag-stages-tasks | no | Narrow vs wide transformation? (F) | — |
| de.shuffle | The shuffle | I | de.narrow-vs-wide | yes | What is a shuffle and why is it expensive? (F); Which operations trigger a shuffle? (M) | — |
| de.spark-partitions | Spark partitions, repartition vs coalesce | I | de.dag-stages-tasks, de.shuffle | yes | What is a partition in Spark? (F); Difference between repartition and coalesce? (F) | — |
| de.cache-persist | cache vs persist | I | de.lazy-evaluation | no | Difference between cache and persist? (F); When should you not cache? (M) | — |
| de.catalyst-and-tungsten | Catalyst optimizer and reading explain() | I | de.lazy-evaluation | no | What does the Catalyst optimizer do? (F); How do you read explain()? (M) | — |
| de.spark-read-write-modes | Reading and writing: schema inference, save modes, partitionBy | B | de.dataframe, de.partitioning | no | What are Spark save modes (append, overwrite, ignore, error)? (F) | — |
| de.spark-joins-basic | Joins in Spark and why they shuffle | I | de.shuffle, sql.inner-join | yes | How does a join work in Spark? (F) | — |
| de.broadcast-join | Broadcast join vs sort-merge join | I | de.spark-joins-basic | yes | What is a broadcast join and when do you use it? (F) | — |
| de.data-skew | Data skew and salting | A | de.shuffle, de.broadcast-join | yes | What is data skew and how do you fix it? (M); What is salting? (S) | — |

### M9 Kafka and messaging
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.message-queue-vs-log | Message queue vs event log | B | de.batch-vs-streaming | yes | What is a message queue? (F); Queue vs log (RabbitMQ vs Kafka)? (M) | — |
| de.pub-sub | Publish/subscribe | B | de.message-queue-vs-log | no | What is pub/sub? (F) | — |
| de.kafka-fundamentals | What Kafka is | B | de.pub-sub | yes | What is Kafka and what is it used for? (F) | — |
| de.kafka-topics-partitions | Topics and partitions | B | de.kafka-fundamentals | yes | What is a topic and a partition? (F); Why partition a topic? (F) | — |
| de.kafka-offsets | Offsets | B | de.kafka-topics-partitions | yes | What is an offset? (F); Who stores consumer offsets? (M) | — |
| de.kafka-producer | Producers, keys and partition choice | I | de.kafka-topics-partitions | no | What is a producer? (F); How does a producer choose a partition? (M) | — |
| de.kafka-consumer-groups | Consumers and consumer groups | I | de.kafka-offsets | yes | What is a consumer group? (F); What happens if consumers outnumber partitions? (M) | — |
| de.kafka-brokers-replication | Brokers, replication, leader and ISR | I | de.kafka-topics-partitions | yes | What is a broker? (F); What is the replication factor? (F); What is the ISR? (M) | — |
| de.kafka-retention-compaction | Retention and log compaction | I | de.kafka-topics-partitions | no | How long does Kafka keep data? (F); What is log compaction? (M) | — |
| de.delivery-semantics | At-most-once, at-least-once, exactly-once | I | de.kafka-offsets | yes | Explain delivery semantics. (F); What does at-least-once mean for duplicates? (F) | — |
| de.kafka-connect-schema-registry | Kafka Connect and Schema Registry | I | de.kafka-fundamentals, de.schema-evolution | no | What is Kafka Connect? (F); Why use a schema registry? (M) | — |
| de.kafka-rebalance-lag | Consumer rebalancing and lag | A | de.kafka-consumer-groups | yes | What is consumer lag? (F); What triggers a rebalance? (M) | — |
| de.exactly-once-end-to-end | At-least-once + idempotent sink = effectively once | A | de.idempotency, de.delivery-semantics | yes | How do you get exactly-once results? (S) | — |

### M10 Stream processing
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.stream-processing-basics | Stream processing: events, stateless vs stateful | I | de.batch-vs-streaming | no | What is stream processing? (F); Stateless vs stateful operations? (M) | — |
| de.event-time-vs-processing-time | Event time vs processing time | I | de.stream-processing-basics | yes | Event time vs processing time? (F) | — |
| de.windowing | Windows: tumbling, sliding, session | I | de.event-time-vs-processing-time | yes | Tumbling vs sliding window? (F); What is a session window? (M) | — |
| de.spark-structured-streaming | Spark Structured Streaming basics | I | de.dataframe, de.stream-processing-basics | yes | What is Structured Streaming? (F); Micro-batch vs continuous? (S) | — |
| de.lambda-vs-kappa | Lambda vs Kappa architecture | I | de.stream-processing-basics | no | What is Lambda architecture? (F); Lambda vs Kappa? (M) | — |
| de.watermarks-late-events | Watermarks and late events | A | de.windowing | yes | What is a watermark? (M); What happens to events after the watermark? (S) | — |
| de.stream-state-and-checkpoint | State stores and checkpointing | A | de.stream-processing-basics, de.checkpointing-and-restart | yes | How does a streaming job keep state across restarts? (S) | — |

### M11 Orchestration
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.what-is-orchestration | What orchestration is (and why cron isn't enough) | B | de.data-pipeline | no | What is workflow orchestration? (F); Why not just use cron? (F) | — |
| de.dag | DAGs: tasks and dependencies | B | de.what-is-orchestration | yes | What is a DAG and why acyclic? (F) | — |
| de.airflow-architecture | Airflow components: scheduler, executor, workers, metadata DB | I | de.dag | yes | Explain Airflow architecture. (F) | — |
| de.airflow-operators-tasks | Operators, tasks, sensors and XCom | I | de.airflow-architecture | no | Operator vs task vs task instance? (F); What is a sensor? (F); What is XCom and what are its limits? (M) | — |
| de.airflow-scheduling | Schedules, logical date, catchup and event triggers | I | de.airflow-architecture, de.backfill | yes | What is catchup/backfill in Airflow? (F); What is the logical (execution) date? (M) | — |
| de.airflow-retries-and-trigger-rules | Retries, failure handling, trigger rules | I | de.airflow-operators-tasks, de.retries-and-timeouts | no | How do you handle task failures in Airflow? (F); What are trigger rules? (M) | — |
| de.idempotent-dags | Designing idempotent, parameterised DAGs | A | de.airflow-scheduling, de.idempotency | yes | How do you make an Airflow DAG idempotent? (M) | — |

### M12 Data quality, governance and observability
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.data-quality-basics | Data quality dimensions (accuracy, completeness, consistency, timeliness, uniqueness) | B | de.data-cleaning | no | What are the dimensions of data quality? (F); How do you ensure data quality? (F) | — |
| de.data-validation-checks | Validation checks in pipelines (not null, unique, ranges, row counts) | I | de.data-quality-basics | no | What checks do you add to a pipeline? (F); Fail the pipeline or quarantine rows? (M) | — |
| de.reconciliation | Reconciliation: row counts, checksums, source vs target | I | de.data-validation-checks | no | How do you verify the target matches the source? (F) | — |
| de.data-observability | Monitoring, alerting and observability | I | de.sla-and-freshness | no | How do you monitor pipelines? (F) | — |
| de.data-lineage | Data lineage | I | de.data-pipeline | yes | What is data lineage and why does it matter? (F) | — |
| de.metadata-and-catalog | Metadata and data catalogs | B | de.data-lake | no | What is metadata? (F); What is a data catalog? (F) | — |
| de.data-governance | Data governance and security basics (ownership, access, encryption) | B | de.metadata-and-catalog | no | What is data governance? (F); How do you secure data in a lake? (F) | — |
| de.pii-masking-and-compliance | PII, masking, GDPR-style deletion | I | de.data-governance | no | What is PII and how do you protect it in a pipeline? (F) | — |
| de.data-contracts | Data contracts and schema checks | A | de.schema-evolution, de.data-validation-checks | no | What is a data contract? (M) | — |

### M13 Warehouse transformation and modelling
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.dbt-what-and-why | What dbt is | I | de.elt, sql.select-from | no | What is dbt and where does it fit? (F); Does dbt do extract or load? (F) | — |
| de.dbt-models-and-ref | Models, ref() and the dependency graph | I | de.dbt-what-and-why | no | What is a dbt model? (F); What does ref() do? (F) | — |
| de.dbt-materializations | Materializations: view, table, incremental, ephemeral | I | de.dbt-models-and-ref, sql.views | yes | Table vs view vs incremental in dbt? (F) | — |
| de.dbt-tests-and-docs | dbt tests, sources and docs | I | de.dbt-models-and-ref, de.data-validation-checks | no | How do you test data in dbt? (F) | — |
| de.layered-modelling | Staging, intermediate, marts layering | I | de.dbt-models-and-ref, de.medallion-architecture, sql.star-schema | no | How do you structure a warehouse project? (F) | — |
| de.dbt-incremental-and-snapshots | dbt incremental models and snapshots | A | de.dbt-materializations, de.scd-type-2-implementation | yes | How do dbt snapshots implement SCD2? (M) | — |

### M14 Performance, testing and design patterns
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.query-cost-and-pruning-in-warehouses | Why a warehouse query is slow or expensive (scan size, clustering) | I | de.predicate-and-column-pushdown, de.partition-pruning, de.data-warehouse | no | How do you speed up a slow warehouse query? (F) | — |
| de.testing-pipelines | Testing pipelines (unit, data tests, staging env) | I | de.data-validation-checks | no | How do you test a data pipeline? (F) | — |
| de.ci-cd-for-data | CI/CD and version control for pipelines | I | de.testing-pipelines | no | How do you deploy pipeline code safely? (F) | — |
| de.design-batch-pipeline | Designing a batch pipeline end to end | A | de.idempotent-dags, de.incremental-watermark-column, de.medallion-architecture, de.backfill | no | Design a daily sales pipeline. (S) | — |
| de.design-streaming-pipeline | Designing a streaming pipeline end to end | A | de.watermarks-late-events, de.exactly-once-end-to-end | no | Design a clickstream pipeline. (S) | — |

## Cut list (from the draft)
- Merged into other concepts: `de.data-engineer-toolbox` (into data-lifecycle), `de.latency-vs-throughput` (question-only), `de.orc`, `de.file-format-comparison` (question-only), `de.data-mart` and `de.database-vs-data-warehouse` (into data-warehouse + `sql.oltp-vs-olap`), `de.lake-vs-warehouse` (into data-lake + question), `de.etl-vs-elt` (into elt), `de.file-ingestion` (into staging-area), `de.data-serving-layer` (into data-lifecycle), `de.hive-style-paths` (into partitioning), `de.compaction` (into small-files), `de.table-format-acid-snapshots` (into table-formats), `de.spark-sql`, `de.rdd`+`de.spark-fault-tolerance`, `de.spark-deploy-modes` (into the merged concepts above).
- Owned elsewhere: `de.surrogate-vs-natural-keys`, `de.fact-table-grain-de`, `de.views-vs-materialized-views` (SQL); `de.scd-intro`, `de.scd-type-1`, `de.scd-type-3` (SQL `sql.slowly-changing-dimensions`; comparison kept as question); `de.scaling-vertical-vs-horizontal`, `de.cap-theorem-for-data`, `de.sharding-vs-partitioning`, `de.nosql-types`, `de.caching-layers`, `de.dead-letter-queue`, `de.backpressure` (system-design / sql.sql-vs-nosql).
- Dropped as senior-only or rare: `de.atomic-writes-and-staging-swap`, `de.clustering-and-sorting`, `de.spark-memory-and-spill`, `de.spark-aqe`, `de.spark-udfs`, `de.stream-joins`, `de.flink-vs-spark-streaming`, `de.orchestration-alternatives`, `de.event-vs-time-triggers`, `de.one-big-table-vs-star`, `de.data-vault-intro`, `de.metrics-and-semantic-layer`, `de.master-data-and-golden-record`, `de.cost-management`, `de.data-profiling` (into data-cleaning), `de.spark-vs-mapreduce`, `de.kafka-vs-rabbitmq` (question-only).

## Counts
- Total concepts: 118 (M1 7, M2 8, M3 10, M4 9, M5 5, M6 8, M7 7, M8 17, M9 13, M10 7, M11 7, M12 9, M13 6, M14 5). Under the 120 cap.
- By level: B 42, I 65, A 11. Anim yes: 59 (50%), no: 59.

## Questions-only items
| slug | question |
|---|---|
| de.q.etl-vs-elt-difference | What is the difference between ETL and ELT? |
| de.q.lake-vs-warehouse-vs-lakehouse | Compare a data lake, a data warehouse and a lakehouse. |
| de.q.data-engineer-vs-analyst-vs-scientist | How do data engineer, data analyst and data scientist roles differ? |
| de.q.batch-vs-stream-usecases | Give use cases where batch is right and where streaming is right. |
| de.q.latency-vs-throughput | Latency vs throughput: what is the difference? |
| de.q.parquet-vs-avro-vs-csv | When would you choose Parquet, Avro, JSON or CSV? |
| de.q.parquet-vs-orc | Parquet vs ORC? |
| de.q.row-vs-columnar | Row-oriented vs column-oriented formats: when is each better? |
| de.q.rdd-vs-dataframe | RDD vs DataFrame vs Dataset? |
| de.q.repartition-vs-coalesce | repartition vs coalesce? |
| de.q.cache-vs-persist | cache vs persist? |
| de.q.groupbykey-vs-reducebykey | groupByKey vs reduceByKey, which is better and why? |
| de.q.map-vs-flatmap | map vs flatMap in Spark? |
| de.q.spark-vs-hadoop | Why is Spark faster than Hadoop MapReduce? |
| de.q.client-vs-cluster-mode | Spark client mode vs cluster mode? |
| de.q.spark-udf-cost | What is a UDF and why are built-in functions faster? |
| de.q.spark-oom | Why does a Spark executor run out of memory? |
| de.q.partitioning-vs-bucketing | Partitioning vs bucketing? |
| de.q.partitioning-vs-sharding | Partitioning vs sharding vs replication? |
| de.q.fact-vs-dimension-in-etl | How do facts and dimensions differ and which loads first? (cross-reference SQL) |
| de.q.scd-types-compared | SCD Type 1 vs 2 vs 3? |
| de.q.kafka-vs-rabbitmq | Kafka vs RabbitMQ / SQS? |
| de.q.kafka-partition-vs-consumer-group | What is the relationship between partitions and consumers in a group? |
| de.q.at-least-once-vs-exactly-once | At-least-once vs exactly-once? |
| de.q.dead-letter-queue | What is a dead-letter queue and how do you handle a poison message? |
| de.q.airflow-dag-vs-task-vs-operator | DAG vs task vs operator? |
| de.q.airflow-vs-cron | Why use Airflow instead of cron? |
| de.q.airflow-vs-dagster-prefect | Airflow vs Dagster/Prefect? |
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
| de.q.flink-vs-spark-streaming | Flink vs Spark Streaming? |
| de.q.xcom-limits | What is XCom and why not pass big data through it? |

## Cross-domain id requests
- `sql.row-vs-column-storage-pointer` (SQL draft) points to `de.columnar-storage-parquet`; the DE id is `de.row-vs-column-storage` (and `de.parquet`). SQL should update its pointer text. SQL may drop `sql.etl-vs-elt`: DE owns `de.etl` and `de.elt` (ETL vs ELT is covered inside `de.elt`).
- System-design references `de.kafka-fundamentals` and `de.change-data-capture`: both exist with exactly those ids here.
- DE depends on these SQL ids (all verified present in sql.draft.md): sql.oltp-vs-olap, sql.group-by, sql.inner-join, sql.select-from, sql.upsert, sql.row-number, sql.views, sql.star-schema, sql.slowly-changing-dimensions, sql.surrogate-keys-in-warehouses.
- AWS domain depends on: de.data-lake, de.parquet, de.etl, de.batch-vs-streaming (see aws.final.md).

## Review notes
- Cap: draft had 168 concepts (B 60, I 83, A 25); cut to 118 (B 42, I 65, A 11), anim yes 59 (50%, was 56%; many draft "yes" on pure-explanation items flipped to no: sources/sinks, cleaning, retries, overwrite-vs-append, CDC methods/events, narrow-vs-wide, cache-persist, pub/sub, producers, Lambda/Kappa, dbt intro/models, validation, MPP, storage-compute, checkpointing).
- Merges (near-duplicates): ETL/ELT/ETL-vs-ELT into etl + elt; data-mart and DB-vs-warehouse into data-warehouse; compaction into small-files; file-ingestion into staging-area; RDD + fault-tolerance; Spark SQL into DataFrame; repartition/coalesce into spark-partitions; Airflow XCom and event triggers folded into operators and scheduling; CDC deletes folded into cdc-event-shape; security-basics folded into governance; profiling into cleaning.
- De-duplication against other domains: SCD intro/1/3, surrogate keys, fact grain, views-vs-materialized-views now point at `sql.*` (exact ids checked against sql.draft.md, replacing the guessed ones). Scaling, CAP, sharding, caching, DLQ, backpressure removed (system-design/CS own them) and kept as question-only items where they are stock fresher questions.
- Demoted to question-only: ORC, file-format comparison, latency vs throughput, lake vs warehouse, RDD vs DataFrame, repartition vs coalesce, Kafka vs RabbitMQ, Spark vs MapReduce, client vs cluster mode, Airflow alternatives, UDF cost, OOM, Flink vs Spark Streaming, DLQ.
- Level fixes: `de.object-storage` and `de.data-lake` kept B; `de.kafka-rebalance-lag` set A; exactly-once moved after delivery-semantics (prereq order); M12 (quality) now precedes M13 (dbt) so `dbt-tests-and-docs` prerequisites come earlier. `de.cdc-intro` renamed `de.change-data-capture` and `de.kafka-what-and-why` renamed `de.kafka-fundamentals` to match ids already used by the system-design draft. `de.olap-cubes-and-mpp` renamed `de.mpp-warehouses`.
- Fresher fit: every B and I concept has at least one F-tagged seed (verified by script); seeds that were mid/senior-only in the draft (Kafka producer/rebalance, catalyst, API ingestion, Spark partitions) now lead with an F question. A concepts (11) keep senior seeds and are limited to skew, SCD2 MERGE, rebalance/lag, exactly-once, watermarks, streaming state, idempotent DAGs, dbt snapshots, data contracts, and the two design concepts.
- Top ~30 fresher/junior DE questions coverage check: role of a DE and DE vs analyst/scientist (what-is-data-engineering + q); ETL vs ELT; 3 Vs; batch vs stream; structured vs unstructured; CSV vs Parquet vs Avro; row vs column; data lake vs warehouse vs lakehouse; OLTP vs OLAP (sql); star/snowflake, fact/dimension (sql); SCD types (sql + scd-type-2-implementation + q); partitioning vs bucketing; full vs incremental load; idempotency; backfill; dedup in SQL/Spark; CDC; schema evolution; medallion; Spark architecture; RDD vs DataFrame; transformation vs action; lazy evaluation; narrow vs wide; shuffle; cache vs persist; repartition vs coalesce; broadcast join; skew; Kafka topics/partitions/offsets/consumer groups; delivery semantics; Kafka vs RabbitMQ; Airflow DAG/operators/scheduling/catchup; Airflow vs cron; dbt basics; data quality; handling late data. All covered.
- DAG check: scripted; every DE prerequisite is either an earlier DE row or an exact id in sql.draft.md; no cycles.
