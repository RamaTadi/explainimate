# Data Engineering (`de`) — curriculum draft

## Audience & scope
- Serves a complete beginner who has never built a pipeline, up to a 2-5 yr engineer facing a DE loop (SQL, Python, pipeline design, Spark, Kafka, modelling). Fresher definitional / "difference between X and Y" questions dominate B and I levels.
- No `de.*` content exists yet (only `domain.json`, `softTarget` 500 concepts is far too high; recommend lowering to ~100). All IDs below are new; nothing to preserve, nothing split.
- SQL owns OLTP vs OLAP, star/snowflake, fact/dimension, normalization, joins, window functions, indexes, ACID. Referenced here as `sql.*` prerequisites. These sql ids are PROPOSED names (content/sql has no concepts yet); reconcile with the SQL draft before merging.
- Python owns language basics (files, generators, dicts); only pipeline-specific Python (pandas-vs-Spark, reading files in chunks) appears here.
- Excluded: vendor catalogues, Hadoop/YARN/Hive internals, RDD minutiae, data mesh, SCD types 4-7, Airflow operator/CLI catalogues, Databricks-only features, reverse ETL, ML feature stores (ML domain), cloud-service specifics (AWS domain owns Glue/EMR/Redshift/S3 details).
- Tool versions are never taught; lessons teach "how it works today".

## Learning path
- M1 What is data engineering: the role, data, pipelines, sources and sinks.
- M2 Data formats and file formats: how data is written to disk (row vs column, Parquet, Avro).
- M3 Storage architectures: database, warehouse, lake, lakehouse, table formats.
- M4 Ingestion and ETL/ELT: moving and transforming data, batch vs streaming at the concept level.
- M5 Partitioning and layout: how data is split so queries read less.
- M6 Reliable pipelines: idempotency, incremental loads, backfills, retries.
- M7 Change data and history: CDC, SCD, merge/upsert, deduplication.
- M8 Spark: distributed processing from DataFrame to shuffle, skew, joins.
- M9 Kafka and messaging: logs, topics, partitions, consumers, delivery guarantees.
- M10 Stream processing: event time, windows, watermarks, state.
- M11 Orchestration: Airflow-style DAGs, scheduling, dependencies.
- M12 Transformation and modelling in the warehouse: dbt, layering, DE-side modelling.
- M13 Data quality, governance and observability.
- M14 Performance, cost and architecture patterns (advanced): small files, compaction, Lambda/Kappa, design questions.

## Concepts
Columns: id | title | level | prereqs | anim | fresher-question seeds | maps to existing. (All "maps to existing" = — since no DE content exists.)

### M1 What is data engineering
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.what-is-data-engineering | What data engineering is | B | — | no | What does a data engineer do? (F); How is a data engineer different from a data analyst and a data scientist? (F) | — |
| de.structured-semi-structured-unstructured | Structured, semi-structured, unstructured data | B | de.what-is-data-engineering | no | Difference between structured, semi-structured and unstructured data, with examples? (F) | — |
| de.data-sources-and-sinks | Sources and sinks | B | de.what-is-data-engineering | yes | What are common data sources for a pipeline? (F); What is a sink? (F) | — |
| de.data-pipeline | What a data pipeline is | B | de.data-sources-and-sinks | yes | What is a data pipeline and what are its stages? (F); Name the main components of a typical pipeline. (F) | — |
| de.data-lifecycle | Data lifecycle: generate, ingest, store, transform, serve | B | de.data-pipeline | no | Walk me through the data engineering lifecycle. (F) | — |
| de.data-volume-velocity-variety | Volume, velocity, variety (the 3 Vs) | B | de.what-is-data-engineering | no | What is big data and what are the 3 Vs? (F); When is data "big" enough to need Spark? (M) | — |
| de.batch-vs-streaming | Batch vs streaming processing | B | de.data-pipeline | yes | Difference between batch and stream processing? (F); Give a use case for each. (F); What is micro-batching? (M) | — |
| de.latency-vs-throughput | Latency vs throughput | B | de.batch-vs-streaming | no | What is the difference between latency and throughput? (F) | — |
| de.data-engineer-toolbox | The standard toolbox map (SQL, Python, Spark, Kafka, Airflow, warehouse) | B | de.data-lifecycle | no | Which tools have you used for ingestion, processing, orchestration and storage? (F) | — |

### M2 Data and file formats
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.csv-and-json | CSV and JSON | B | de.structured-semi-structured-unstructured | no | CSV vs JSON: pros and cons? (F); Why is CSV a poor choice for big data? (F) | — |
| de.row-vs-column-storage | Row-oriented vs column-oriented storage | B | de.csv-and-json, sql.oltp-vs-olap | yes | Difference between row-based and columnar storage? (F); Why is columnar faster for analytics? (F) | — |
| de.parquet | Parquet | B | de.row-vs-column-storage | yes | What is Parquet and why is it popular? (F); What does "Parquet is self-describing" mean? (M) | — |
| de.orc | ORC (and why Parquet usually wins) | I | de.parquet | no | Parquet vs ORC? (M) | — |
| de.avro | Avro | I | de.csv-and-json | no | What is Avro and when would you use it over Parquet? (F); Row-based vs column-based file format: Avro vs Parquet? (F) | — |
| de.file-format-comparison | CSV vs JSON vs Parquet vs Avro: choosing | I | de.parquet, de.avro | no | Compare CSV, JSON, Parquet and Avro. (F); Which format for streaming, which for analytics? (M) | — |
| de.compression | Compression: gzip, snappy, zstd | I | de.parquet | no | Why compress data? (F); Snappy vs gzip trade-off? (M); What is a splittable compression format? (S) | — |
| de.predicate-and-column-pushdown | Column pruning and predicate pushdown | I | de.parquet | yes | What is predicate pushdown? (M); Why does selecting fewer columns make Parquet reads faster? (F) | — |
| de.schema-and-serialization | Schema and serialization/deserialization | B | de.csv-and-json | no | What is serialization? (F); What is a schema and why does it matter? (F) | — |
| de.schema-evolution | Schema evolution and compatibility | I | de.avro, de.schema-and-serialization | yes | What is schema evolution? (M); What happens when a source adds a column? (M); Backward vs forward compatibility? (S) | — |
| de.schema-on-read-vs-write | Schema-on-read vs schema-on-write | B | de.schema-and-serialization | no | Difference between schema-on-read and schema-on-write? (F) | — |

### M3 Storage architectures
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.database-vs-data-warehouse | Operational database vs data warehouse | B | sql.oltp-vs-olap | no | Difference between a database and a data warehouse? (F); Why not run analytics on the production database? (F) | — |
| de.data-warehouse | What a data warehouse is | B | de.database-vs-data-warehouse | yes | What is a data warehouse and what are its characteristics (subject-oriented, integrated, time-variant, non-volatile)? (F) | — |
| de.data-lake | What a data lake is | B | de.schema-on-read-vs-write, de.parquet | yes | What is a data lake? (F); What is a "data swamp"? (F) | — |
| de.lake-vs-warehouse | Data lake vs data warehouse | B | de.data-warehouse, de.data-lake | no | Difference between data lake and data warehouse? (F); When would you use each? (F) | — |
| de.lakehouse | Data lakehouse | I | de.lake-vs-warehouse | no | What is a lakehouse and what problem does it solve? (F); Lake vs warehouse vs lakehouse? (F) | — |
| de.data-mart | Data mart | B | de.data-warehouse | no | What is a data mart and how does it differ from a warehouse? (F) | — |
| de.object-storage | Object storage (S3-style) | B | de.data-lake | yes | What is object storage and how is it different from a file system? (F); Why are lakes built on object storage? (M) | — |
| de.storage-compute-separation | Separation of storage and compute | I | de.object-storage, de.data-warehouse | yes | What does "separating storage and compute" mean and why does it matter? (M) | — |
| de.olap-cubes-and-mpp | MPP warehouses: how queries run in parallel | I | de.data-warehouse | yes | What is an MPP database? (M); How does a warehouse scale a query? (M) | — |
| de.table-formats | Open table formats (Delta, Iceberg, Hudi): why files are not enough | I | de.lakehouse, de.parquet | yes | What problem do table formats like Delta or Iceberg solve? (M); Parquet file vs Delta table? (F) | — |
| de.table-format-acid-snapshots | ACID, snapshots and time travel in table formats | A | de.table-formats, sql.acid | yes | How does Delta/Iceberg give ACID on object storage? (S); What is time travel and when is it used? (M) | — |
| de.medallion-architecture | Medallion layers: bronze, silver, gold | I | de.lakehouse | yes | What is the medallion architecture? (F); What goes in bronze vs silver vs gold? (F) | — |
| de.hdfs-and-hadoop-legacy | Hadoop and HDFS in one page (what changed) | I | de.data-lake | no | What is Hadoop and is it still used? (F); HDFS vs S3? (M) | — |

### M4 Ingestion and ETL / ELT
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.etl | ETL: extract, transform, load | B | de.data-pipeline | yes | What is ETL? (F); Explain each stage with an example. (F) | — |
| de.elt | ELT | B | de.etl, de.data-warehouse | yes | What is ELT and why has it become popular? (F) | — |
| de.etl-vs-elt | ETL vs ELT | B | de.etl, de.elt | no | Difference between ETL and ELT? (F); When would you still choose ETL? (M) | — |
| de.staging-area | Staging area / landing zone | B | de.etl | no | What is a staging area and why use one? (F) | — |
| de.full-vs-incremental-load | Full load vs incremental load | B | de.etl | yes | Difference between full and incremental load? (F); When is full load better? (M) | — |
| de.incremental-watermark-column | Incremental loads with a high-water mark | I | de.full-vs-incremental-load | yes | How do you load only new/changed rows? (F); What is a watermark/high-water mark column? (M); What breaks if updated_at is unreliable? (S) | — |
| de.api-ingestion | Ingesting from APIs (pagination, rate limits, retries) | I | de.data-sources-and-sinks | yes | How would you ingest data from a paginated REST API? (M); How do you handle rate limits? (M) | — |
| de.database-ingestion | Ingesting from databases (JDBC, snapshots, exports) | I | de.data-sources-and-sinks, sql.joins | no | How do you pull data from an OLTP database without hurting it? (M); What is a read replica used for here? (M) | — |
| de.file-ingestion | Ingesting files (landing, naming, arrival, archiving) | B | de.staging-area, de.csv-and-json | no | How do you handle a daily file drop that arrives late or twice? (M) | — |
| de.data-transformation-basics | Common transformations: clean, filter, join, aggregate, enrich | B | de.etl, sql.group-by | no | What transformations do you typically apply in a pipeline? (F) | — |
| de.data-cleaning | Cleaning data: nulls, duplicates, types, outliers | B | de.data-transformation-basics | yes | How do you handle missing values and duplicates? (F) | — |
| de.pandas-vs-spark | When pandas is enough and when you need Spark | I | de.data-volume-velocity-variety | no | Pandas vs PySpark? (F); What happens when data doesn't fit in memory? (M) | — |
| de.data-serving-layer | Serving data: BI tools, APIs, reverse paths | I | de.data-lifecycle | no | How do analysts consume the output of your pipeline? (F) | — |

### M5 Partitioning and layout
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.partitioning | Partitioning data by a column | B | de.parquet | yes | What is partitioning and why do it? (F); How would you partition sales data? (F) | — |
| de.partition-pruning | Partition pruning | B | de.partitioning | yes | What is partition pruning? (F); Why does filtering on the partition column make queries faster? (F) | — |
| de.choosing-partition-key | Choosing a partition key (cardinality) | I | de.partition-pruning | yes | What makes a good partition column? (M); Why is partitioning by user_id a bad idea? (M) | — |
| de.partitioning-vs-bucketing | Partitioning vs bucketing | I | de.choosing-partition-key | yes | Difference between partitioning and bucketing? (F) | — |
| de.small-files-problem | The small files problem | I | de.partitioning, de.object-storage | yes | What is the small files problem and how do you fix it? (M) | — |
| de.compaction | Compaction and file sizing | A | de.small-files-problem, de.table-formats | yes | How do you compact files in a lake table? (S) | — |
| de.hive-style-paths | Hive-style directory layout (dt=2025-01-01/) | B | de.partitioning | no | What does a partitioned folder structure look like? (F) | — |
| de.clustering-and-sorting | Sorting, clustering and Z-order (concept only) | A | de.partition-pruning | no | Partitioning vs clustering? (M) | — |
| de.sharding-vs-partitioning | Partitioning vs sharding vs replication | I | de.partitioning | no | Difference between partitioning and sharding? (F); Partitioning vs replication? (F) | — |

### M6 Reliable pipelines
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.pipeline-failures | Why pipelines fail (late data, bad data, partial writes) | B | de.data-pipeline | no | What can go wrong in a pipeline and how do you handle it? (F) | — |
| de.retries-and-timeouts | Retries, backoff and timeouts | I | de.pipeline-failures | yes | How do retries work and when are they dangerous? (M) | — |
| de.idempotency | Idempotent pipelines | I | de.full-vs-incremental-load | yes | What does idempotent mean for a pipeline? (F); What happens if a job runs twice? (F) | — |
| de.overwrite-vs-append | Overwrite vs append vs merge | I | de.idempotency | yes | Overwrite vs append? (F); How do you avoid duplicates on re-run? (M) | — |
| de.backfill | Backfills and reprocessing | I | de.idempotency, de.partitioning | yes | What is a backfill and how do you run one safely? (F); How do you reprocess last month's data? (M) | — |
| de.exactly-once-end-to-end | At-least-once + idempotent sink = effectively once | A | de.idempotency, de.delivery-semantics | yes | How do you get exactly-once results? (S) | — |
| de.checkpointing-and-restart | Checkpoints and restartability | I | de.pipeline-failures | yes | How does a pipeline resume after a failure? (M) | — |
| de.atomic-writes-and-staging-swap | Atomic writes: write to temp, then swap | A | de.overwrite-vs-append | yes | How do you stop readers seeing half-written data? (S) | — |
| de.late-arriving-data | Late-arriving data (batch view) | I | de.incremental-watermark-column | yes | How do you handle late-arriving records? (M) | — |
| de.sla-and-freshness | SLAs, SLOs and data freshness | I | de.pipeline-failures | no | What is a data SLA? (M); How do you measure freshness? (M) | — |

### M7 Change data and history
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.upsert-merge | Upsert / MERGE | B | sql.insert-update-delete, de.overwrite-vs-append | yes | What is an upsert? (F); Write a MERGE statement. (M) | — |
| de.deduplication | Deduplicating records (ROW_NUMBER, keys) | B | sql.window-functions, de.data-cleaning | yes | How do you remove duplicates in SQL / Spark? (F); Keep the latest record per key? (M) | — |
| de.surrogate-vs-natural-keys | Surrogate vs natural keys | B | sql.primary-and-foreign-keys | no | Surrogate key vs natural key? (F); Why use surrogate keys in a warehouse? (F) | — |
| de.scd-intro | Slowly changing dimensions: the problem | B | sql.fact-and-dimension-tables | yes | What is a slowly changing dimension? (F); Why not just overwrite the old value? (F) | — |
| de.scd-type-1 | SCD Type 1 (overwrite) | B | de.scd-intro | yes | What is SCD Type 1? (F) | — |
| de.scd-type-2 | SCD Type 2 (new row with validity dates) | I | de.scd-intro, de.surrogate-vs-natural-keys | yes | What is SCD Type 2 and how is it implemented? (F); Which columns do you add (start, end, is_current)? (F); How do you query as-of a date? (M) | — |
| de.scd-type-3 | SCD Type 3 (previous-value column) | I | de.scd-intro | no | SCD Type 1 vs 2 vs 3? (F) | — |
| de.scd-merge-implementation | Implementing SCD2 with MERGE | A | de.scd-type-2, de.upsert-merge | yes | How would you load a Type 2 dimension incrementally? (S) | — |
| de.cdc-intro | Change data capture (CDC) | I | de.database-ingestion | yes | What is CDC and why use it? (F); CDC vs full reload? (F) | — |
| de.cdc-methods | CDC methods: timestamp, triggers, log-based | I | de.cdc-intro | yes | Log-based vs query-based CDC? (M); What is a database transaction log (WAL/binlog)? (M) | — |
| de.cdc-event-shape | CDC events: before/after, inserts, updates, deletes | I | de.cdc-methods | yes | How are deletes represented in CDC? (M); How do you apply CDC events to a target table? (M) | — |
| de.soft-vs-hard-deletes | Soft vs hard deletes in pipelines | I | de.cdc-event-shape | no | How do you propagate deletes downstream? (M) | — |
| de.fact-table-grain-de | Fact table grain and loading facts | I | sql.fact-and-dimension-tables | no | What is grain? (F); How do you load a fact table with late dimension rows? (S) | — |

### M8 Spark
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.spark-what-and-why | What Spark is and why it exists | B | de.data-volume-velocity-variety | yes | What is Apache Spark? (F); Why is Spark faster than MapReduce? (F) | — |
| de.spark-architecture | Driver, executors, cluster manager | B | de.spark-what-and-why | yes | Explain Spark architecture. (F); Role of the driver vs executors? (F) | — |
| de.rdd | RDDs | I | de.spark-architecture | no | What is an RDD? (F); RDD vs DataFrame? (F) | — |
| de.dataframe | DataFrames and Datasets | B | de.spark-architecture, sql.select-basics | yes | What is a DataFrame in Spark? (F); DataFrame vs Dataset vs RDD? (F) | — |
| de.spark-sql | Spark SQL and temp views | B | de.dataframe | no | Can you run SQL in Spark? How? (F) | — |
| de.transformations-vs-actions | Transformations vs actions | B | de.dataframe | yes | Difference between transformation and action? (F); Give examples. (F) | — |
| de.lazy-evaluation | Lazy evaluation | B | de.transformations-vs-actions | yes | What is lazy evaluation and why does Spark use it? (F) | — |
| de.dag-stages-tasks | Jobs, stages and tasks | I | de.lazy-evaluation | yes | How does Spark turn code into jobs, stages, tasks? (M) | — |
| de.narrow-vs-wide | Narrow vs wide transformations | I | de.dag-stages-tasks | yes | Narrow vs wide transformation? (F); Why does a wide transformation cause a shuffle? (M) | — |
| de.shuffle | The shuffle | I | de.narrow-vs-wide | yes | What is a shuffle and why is it expensive? (F); Which operations trigger a shuffle? (M) | — |
| de.spark-partitions | Spark partitions and parallelism | I | de.dag-stages-tasks | yes | What is a partition in Spark? (F); How is parallelism decided? (M) | — |
| de.repartition-vs-coalesce | repartition vs coalesce | I | de.spark-partitions, de.shuffle | yes | Difference between repartition and coalesce? (F) | — |
| de.cache-persist | cache vs persist | I | de.lazy-evaluation | yes | What is the difference between cache and persist? (F); When should you not cache? (M) | — |
| de.catalyst-and-tungsten | Catalyst optimizer (logical to physical plan) | I | de.lazy-evaluation | yes | What does the Catalyst optimizer do? (M); How do you read explain()? (M) | — |
| de.spark-joins-basic | Joins in Spark and why they shuffle | I | de.shuffle, sql.joins | yes | How does a join work in Spark? (M) | — |
| de.broadcast-join | Broadcast join vs sort-merge join | I | de.spark-joins-basic | yes | What is a broadcast join and when do you use it? (F); Broadcast vs shuffle join? (M) | — |
| de.data-skew | Data skew and salting | A | de.shuffle, de.broadcast-join | yes | What is data skew and how do you fix it? (M); What is salting? (S) | — |
| de.spark-memory-and-spill | Executor memory, spill and out-of-memory errors | A | de.spark-architecture, de.shuffle | yes | Why does a Spark job hit OOM? (M); What is spill? (S) | — |
| de.spark-aqe | Adaptive query execution | A | de.catalyst-and-tungsten, de.data-skew | no | What is AQE? (S) | — |
| de.spark-udfs | UDFs and why built-ins are faster | I | de.dataframe | no | What is a UDF and what is its cost? (M) | — |
| de.spark-read-write-modes | Reading/writing: schema inference, save modes, partitionBy | B | de.dataframe, de.partitioning | no | What are Spark save modes (append, overwrite, ignore, error)? (F) | — |
| de.spark-fault-tolerance | Lineage and fault tolerance | I | de.rdd, de.dag-stages-tasks | yes | How does Spark recover from a lost partition? (M) | — |
| de.spark-structured-streaming | Structured Streaming basics | I | de.dataframe, de.stream-processing-basics | yes | What is Structured Streaming? (M); Micro-batch vs continuous? (S) | — |
| de.spark-vs-mapreduce | Spark vs Hadoop MapReduce | B | de.spark-what-and-why, de.hdfs-and-hadoop-legacy | no | Spark vs MapReduce? (F) | — |
| de.spark-deploy-modes | Client vs cluster mode, local mode | I | de.spark-architecture | no | Client mode vs cluster mode? (F) | — |

### M9 Kafka and messaging
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.message-queue-vs-log | Message queue vs event log | B | de.batch-vs-streaming | yes | What is a message queue? (F); Queue vs log (RabbitMQ vs Kafka)? (M) | — |
| de.pub-sub | Publish/subscribe | B | de.message-queue-vs-log | yes | What is pub/sub? (F) | — |
| de.kafka-what-and-why | What Kafka is | B | de.pub-sub | yes | What is Kafka and what is it used for? (F) | — |
| de.kafka-topics-partitions | Topics and partitions | B | de.kafka-what-and-why | yes | What is a topic and a partition? (F); Why partition a topic? (F) | — |
| de.kafka-producer | Producers, keys and partition choice | I | de.kafka-topics-partitions | yes | How does a producer choose a partition? (M); What guarantees ordering? (M) | — |
| de.kafka-offsets | Offsets | B | de.kafka-topics-partitions | yes | What is an offset? (F); Who stores consumer offsets? (M) | — |
| de.kafka-consumer-groups | Consumers and consumer groups | I | de.kafka-offsets | yes | What is a consumer group? (F); What happens if consumers exceed partitions? (M) | — |
| de.kafka-brokers-replication | Brokers, replication, leader and ISR | I | de.kafka-topics-partitions | yes | What is a broker? (F); What is the replication factor and ISR? (M) | — |
| de.kafka-retention-compaction | Retention and log compaction | I | de.kafka-topics-partitions | yes | How long does Kafka keep data? (F); What is log compaction? (M) | — |
| de.delivery-semantics | At-most-once, at-least-once, exactly-once | I | de.kafka-offsets | yes | Explain delivery semantics. (F); How does Kafka achieve exactly-once? (S) | — |
| de.kafka-rebalance | Consumer rebalancing and lag | A | de.kafka-consumer-groups | yes | What is consumer lag? (M); What triggers a rebalance? (M) | — |
| de.kafka-vs-rabbitmq | Kafka vs RabbitMQ / SQS | I | de.message-queue-vs-log | no | Kafka vs RabbitMQ? (F) | — |
| de.kafka-connect-schema-registry | Kafka Connect and Schema Registry | I | de.kafka-what-and-why, de.avro | no | What is Kafka Connect? (M); Why use a schema registry? (M) | — |
| de.backpressure | Backpressure and slow consumers | A | de.kafka-consumer-groups | yes | What is backpressure? (M) | — |
| de.dead-letter-queue | Dead-letter queues and poison messages | I | de.retries-and-timeouts, de.pub-sub | yes | What is a DLQ? (F); How do you handle a bad message? (M) | — |

### M10 Stream processing
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.stream-processing-basics | Stream processing: events, stateless vs stateful | I | de.batch-vs-streaming | yes | What is stream processing? (F); Stateless vs stateful operations? (M) | — |
| de.event-time-vs-processing-time | Event time vs processing time | I | de.stream-processing-basics | yes | Event time vs processing time? (F) | — |
| de.windowing | Windows: tumbling, sliding, session | I | de.event-time-vs-processing-time | yes | Tumbling vs sliding window? (F); What is a session window? (M) | — |
| de.watermarks-late-events | Watermarks and late events | A | de.windowing | yes | What is a watermark? (M); What happens to events after the watermark? (S) | — |
| de.stream-state-and-checkpoint | State stores and checkpointing | A | de.stream-processing-basics, de.checkpointing-and-restart | yes | How does a streaming job keep state across restarts? (S) | — |
| de.stream-joins | Stream-stream and stream-table joins | A | de.windowing | yes | How do you join two streams? (S) | — |
| de.lambda-vs-kappa | Lambda vs Kappa architecture | I | de.batch-vs-streaming | yes | What is Lambda architecture? (F); Lambda vs Kappa? (M) | — |
| de.flink-vs-spark-streaming | Flink vs Spark Streaming (true vs micro-batch) | A | de.spark-structured-streaming | no | Flink vs Spark Streaming? (M) | — |

### M11 Orchestration
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.what-is-orchestration | What orchestration is (and cron isn't enough) | B | de.data-pipeline | no | What is workflow orchestration? (F); Why not just use cron? (F) | — |
| de.dag | DAGs: tasks and dependencies | B | de.what-is-orchestration | yes | What is a DAG and why acyclic? (F) | — |
| de.airflow-architecture | Airflow components: scheduler, executor, workers, metadata DB | I | de.dag | yes | Explain Airflow architecture. (F) | — |
| de.airflow-operators-tasks | Operators, tasks, task instances, sensors | I | de.airflow-architecture | no | Operator vs task vs task instance? (F); What is a sensor? (M) | — |
| de.airflow-scheduling | Schedules, logical date and catchup | I | de.airflow-architecture, de.backfill | yes | What is catchup/backfill in Airflow? (F); What is the execution/logical date? (M) | — |
| de.airflow-xcom-and-data | Passing data between tasks (XCom) and what not to do | I | de.airflow-operators-tasks | no | What is XCom and what are its limits? (F) | — |
| de.airflow-retries-and-trigger-rules | Retries, failure handling, trigger rules | I | de.airflow-operators-tasks, de.retries-and-timeouts | yes | How do you handle task failures in Airflow? (F); What are trigger rules? (M) | — |
| de.idempotent-dags | Designing idempotent, parameterised DAGs | A | de.airflow-scheduling, de.idempotency | yes | How do you make an Airflow DAG idempotent? (M) | — |
| de.event-vs-time-triggers | Time-based vs event-based triggering | I | de.airflow-scheduling | no | How do you trigger a pipeline when a file arrives? (M) | — |
| de.orchestration-alternatives | Airflow vs Prefect/Dagster/cloud schedulers (one page) | I | de.dag | no | Airflow vs Dagster? (M) | — |

### M12 Transformation and modelling in the warehouse
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.dbt-what-and-why | What dbt is | I | de.elt, sql.select-basics | yes | What is dbt and where does it fit? (F); Does dbt do extract or load? (F) | — |
| de.dbt-models-and-ref | Models, ref() and the dependency graph | I | de.dbt-what-and-why | yes | What is a dbt model? (F); What does ref() do? (F) | — |
| de.dbt-materializations | Materializations: view, table, incremental, ephemeral | I | de.dbt-models-and-ref | yes | Table vs view vs incremental in dbt? (F) | — |
| de.dbt-tests-and-docs | dbt tests, sources and docs | I | de.dbt-models-and-ref, de.data-quality-basics | no | How do you test data in dbt? (F) | — |
| de.dbt-incremental-and-snapshots | dbt incremental models and snapshots | A | de.dbt-materializations, de.scd-type-2 | yes | How do dbt snapshots implement SCD2? (M) | — |
| de.layered-modelling | Staging, intermediate, marts layering | I | de.dbt-models-and-ref, de.medallion-architecture | no | How do you structure a warehouse project? (M) | — |
| de.views-vs-materialized-views | View vs materialized view vs table | B | sql.views | no | View vs materialized view? (F) | — |
| de.one-big-table-vs-star | Wide/flat tables vs star schema in the warehouse | A | sql.star-vs-snowflake | no | Why denormalise for analytics? (M) | — |
| de.data-vault-intro | Data Vault in one page | A | de.layered-modelling | no | What is Data Vault? (M) | — |
| de.metrics-and-semantic-layer | Metrics and the semantic layer | A | de.layered-modelling | no | What is a semantic layer? (M) | — |

### M13 Data quality, governance and observability
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.data-quality-basics | Data quality dimensions (accuracy, completeness, consistency, timeliness, uniqueness) | B | de.data-cleaning | no | What are the dimensions of data quality? (F); How do you ensure data quality? (F) | — |
| de.data-validation-checks | Validation checks in pipelines (not null, unique, ranges, row counts) | I | de.data-quality-basics | yes | What checks do you add to a pipeline? (F); Fail the pipeline or quarantine rows? (M) | — |
| de.data-contracts | Data contracts and schema checks | A | de.schema-evolution, de.data-validation-checks | no | What is a data contract? (M) | — |
| de.data-observability | Monitoring, alerting and observability | I | de.sla-and-freshness | no | How do you monitor pipelines? (F) | — |
| de.data-lineage | Data lineage | I | de.data-pipeline | yes | What is data lineage and why does it matter? (F) | — |
| de.metadata-and-catalog | Metadata and data catalogs | B | de.data-lake | no | What is metadata? (F); What is a data catalog? (F) | — |
| de.data-governance | Data governance basics (ownership, access, retention) | B | de.metadata-and-catalog | no | What is data governance? (F) | — |
| de.pii-masking-and-compliance | PII, masking, GDPR-style deletion | I | de.data-governance | no | How do you protect PII in a pipeline? (M) | — |
| de.reconciliation | Reconciliation: row counts, checksums, source vs target | I | de.data-validation-checks | yes | How do you verify the target matches the source? (M) | — |
| de.data-profiling | Data profiling | B | de.data-quality-basics | no | What is data profiling? (F) | — |
| de.master-data-and-golden-record | Master data and entity resolution | A | de.deduplication | no | What is master data management? (M) | — |

### M14 Performance, cost and design patterns
| id | title | lvl | prereqs | anim | question seeds | maps |
|---|---|---|---|---|---|---|
| de.query-cost-and-pruning-in-warehouses | Why a warehouse query is slow or expensive (scan size, clustering) | I | de.predicate-and-column-pushdown, de.data-warehouse | no | How do you optimise a slow warehouse query? (M) | — |
| de.caching-layers | Where caching happens in a data stack | I | de.data-warehouse | no | What kinds of caching exist for analytics? (M) | — |
| de.scaling-vertical-vs-horizontal | Scale up vs scale out | B | de.spark-what-and-why | no | Vertical vs horizontal scaling? (F) | — |
| de.cap-theorem-for-data | CAP theorem (data-store view) | I | de.kafka-brokers-replication | no | What is CAP? (F) | — |
| de.nosql-types | NoSQL types and when data engineers meet them | B | de.structured-semi-structured-unstructured | no | Types of NoSQL databases? (F); SQL vs NoSQL? (F) | — |
| de.design-batch-pipeline | Designing a batch pipeline end to end | A | de.idempotent-dags, de.incremental-watermark-column, de.medallion-architecture | no | Design a daily sales pipeline. (S) | — |
| de.design-streaming-pipeline | Designing a streaming pipeline end to end | A | de.watermarks-late-events, de.exactly-once-end-to-end | no | Design a clickstream pipeline. (S) | — |
| de.cost-management | Controlling pipeline cost (storage tiers, lifecycle, right-sizing) | A | de.storage-compute-separation | no | How would you cut pipeline cost? (S) | — |
| de.testing-pipelines | Testing pipelines (unit, data tests, staging env) | I | de.data-validation-checks | no | How do you test a data pipeline? (M) | — |
| de.ci-cd-for-data | CI/CD and version control for pipelines | I | de.testing-pipelines | no | How do you deploy pipeline code safely? (M) | — |
| de.security-basics | Access control, encryption at rest/in transit | B | de.data-governance | no | How do you secure data in a lake? (F) | — |

## Cut list
- Hadoop/YARN/Hive internals, Pig, Sqoop, Oozie: legacy; one page (`de.hdfs-and-hadoop-legacy`) covers "is it still used".
- RDD API minutiae (aggregateByKey, combineByKey), accumulators/broadcast variables as separate concepts: rare for freshers; `de.rdd` + `de.cache-persist` suffice.
- SCD types 4-7: rarely asked; Type 3 kept only because "Type 1 vs 2 vs 3" is a stock question.
- Hudi deep dive, Delta vs Iceberg feature matrices: version-volatile, trivia; covered by `de.table-formats`.
- Z-order/liquid clustering/Databricks-specific tuning: collapsed into `de.clustering-and-sorting` (A, concept only).
- Flink internals, Beam model, exactly-once transaction protocol details: only `de.flink-vs-spark-streaming` question-level.
- Airflow operator catalogue, CLI flags, Kubernetes executor, Airflow 2 vs 3 differences: version trivia; teach scheduling concepts only.
- Specific cloud services (Glue, Redshift, BigQuery, Snowflake, EMR, Kinesis): owned by the AWS domain or tool-of-the-month; mention only as examples.
- Data mesh, data fabric, reverse ETL, "AI-ready data", feature stores: buzzwords or ML domain.
- Spark config catalogues (shuffle.partitions tuning tables, GC tuning), Spark MLlib/GraphX: only ~5 knobs taught in context inside `de.spark-partitions`/`de.shuffle`.
- Generic Python/SQL topics (pandas API, window functions, joins): owned by Python/SQL domains.
- Interview-only coding rounds: belong to DSA/Python.

## Counts
- Total concepts listed: **168** (M1 9, M2 11, M3 13, M4 13, M5 9, M6 10, M7 13, M8 24, M9 15, M10 8, M11 10, M12 10, M13 11, M14 11, with one-off miscounts possible by +-1).
- By level: B 60, I 83, A 25.
- Anim yes: 94 (56%), anim no: 74.
- This exceeds the 80-140 target. DE is broad (Spark, Kafka, Airflow, dbt, modelling, quality), but the reviewer should trim to ~145. Suggested cuts, in order, all overrulable: drop `de.orc`, `de.data-vault-intro`, `de.metrics-and-semantic-layer`, `de.master-data-and-golden-record`, `de.flink-vs-spark-streaming`, `de.spark-aqe`, `de.orchestration-alternatives`, `de.caching-layers`, `de.cap-theorem-for-data`, `de.data-profiling`, `de.security-basics` (-11); fold `de.scd-type-1` and `de.scd-type-3` into `de.scd-intro` (-2); fold `de.hive-style-paths` into `de.partitioning`, `de.spark-sql` into `de.dataframe`, `de.spark-vs-mapreduce` into `de.spark-what-and-why`, `de.file-ingestion` into `de.api-ingestion`, `de.latency-vs-throughput` into `de.batch-vs-streaming`, `de.kafka-vs-rabbitmq` into `de.message-queue-vs-log` (-6); defer `de.design-batch-pipeline`, `de.design-streaming-pipeline`, `de.cost-management` to the System Design domain (-3). Result: ~146.
- Recommend lowering `softTarget.concepts` in `content/data-engineering/domain.json` from 500 to ~150 (not edited here).
- Cross-domain dependencies (proposed SQL ids to reconcile): sql.oltp-vs-olap, sql.fact-and-dimension-tables, sql.star-vs-snowflake, sql.joins, sql.group-by, sql.window-functions, sql.acid, sql.select-basics, sql.insert-update-delete, sql.primary-and-foreign-keys, sql.views.

## Questions-only items
Each is a standalone question item (no concept needed beyond the ones named above).
- `de.q.etl-vs-elt-difference`: What is the difference between ETL and ELT?
- `de.q.lake-vs-warehouse-vs-lakehouse`: Compare a data lake, a data warehouse and a lakehouse.
- `de.q.data-engineer-vs-analyst-vs-scientist`: How do data engineer, data analyst and data scientist roles differ?
- `de.q.batch-vs-stream-usecases`: Give use cases where batch is right and where streaming is right.
- `de.q.parquet-vs-avro-vs-csv`: When would you choose Parquet, Avro or CSV?
- `de.q.row-vs-columnar`: Row-oriented vs column-oriented formats: when is each better?
- `de.q.rdd-vs-dataframe`: RDD vs DataFrame vs Dataset?
- `de.q.repartition-vs-coalesce`: repartition vs coalesce?
- `de.q.cache-vs-persist`: cache vs persist?
- `de.q.groupbykey-vs-reducebykey`: groupByKey vs reduceByKey, which is better and why?
- `de.q.map-vs-flatmap`: map vs flatMap in Spark?
- `de.q.spark-vs-hadoop`: Why is Spark faster than Hadoop MapReduce?
- `de.q.client-vs-cluster-mode`: Spark client mode vs cluster mode?
- `de.q.partitioning-vs-bucketing`: Partitioning vs bucketing?
- `de.q.fact-vs-dimension-in-etl`: How do facts and dimensions differ and which loads first? (cross-reference SQL)
- `de.q.scd-types-compared`: SCD Type 1 vs 2 vs 3?
- `de.q.kafka-vs-rabbitmq`: Kafka vs RabbitMQ?
- `de.q.kafka-partition-vs-consumer-group`: What is the relationship between partitions and consumers in a group?
- `de.q.at-least-once-vs-exactly-once`: At-least-once vs exactly-once?
- `de.q.airflow-dag-vs-task-vs-operator`: DAG vs task vs operator?
- `de.q.airflow-vs-cron`: Why use Airflow instead of cron?
- `de.q.view-vs-materialized-view`: View vs materialized view?
- `de.q.dbt-view-vs-table-vs-incremental`: dbt materialisations compared?
- `de.q.delta-vs-parquet`: Delta table vs plain Parquet?
- `de.q.hdfs-vs-s3`: HDFS vs S3 (object storage)?
- `de.q.olap-vs-oltp-in-pipelines`: Why separate OLTP and OLAP systems? (cross-reference SQL)
- `de.q.data-quality-practices`: How do you ensure data quality in a pipeline?
- `de.q.handle-duplicates-late-data`: How do you handle duplicates and late data?
- `de.q.slow-spark-job`: A Spark job is slow, how do you investigate?
- `de.q.sql-vs-nosql`: SQL vs NoSQL?
- `de.q.vertical-vs-horizontal-scaling`: Vertical vs horizontal scaling?
