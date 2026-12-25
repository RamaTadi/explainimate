# Data Engineering — curated concept priorities (`de.`)

Researched 2026-11-28. No `de.*` IDs exist yet in `content/ids.json`, so every ID below is new.

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2/senior data engineers (product, service-company senior, good startups). Tier 1 stays small (23).

- **Added to Tier 1:** `de.spark-partition-sizing` (promoted from Tier 2): repartition vs. coalesce, partition counts and output file counts are among the most-asked PySpark questions in India.
- **Demoted:** `de.data-layout-clustering` Tier 2 -> Tier 3 (Z-order/liquid clustering is vendor-specific and rarely probed; sort-for-pruning already lives in Parquet/partitioning lessons).
- **Promoted:** `de.spark-caching` Tier 3 -> Tier 2 as a question-only item (cache vs. persist is a common screening question).
- **Judgment tags:** every `[J]` tag resolved to confirmed or revised inline. Tier 1 order/membership otherwise confirmed; `warehouse-lake-lakehouse` and `etl-vs-elt` stay Tier 1 for coverage but are authored as question-only/short.
- **Facts checked** (verdicts):
  - Spark 4.0 GA May 2025, ANSI mode default on, VARIANT type: **Verified**.
  - AQE default-on since 3.2; `autoBroadcastJoinThreshold` 10 MB; broadcast cap ~8 GB / 512M rows; `shuffle.partitions`=200; `maxPartitionBytes`=128 MB; `dropDuplicatesWithinWatermark` since 3.5; Spark Connect since 3.4: **Verified**.
  - Kafka 4.0 KRaft-only (ZooKeeper removed), KIP-848 GA in 4.0, idempotent producer default since 3.0, committed offset = next offset to read, idempotence keeps ordering with up to 5 in-flight: **Verified**.
  - Airflow 3.0 GA April 2025, `execution_date` removed in favour of `logical_date`, `catchup_by_default=False`, Datasets -> Assets: **Verified**.
  - Airflow 3 cron schedules no longer create data intervals by default: **Corrected** (see orchestration-dags; the "runs after the interval ends" claim is true for data-interval timetables / Airflow 2.x).
  - Flink 2.0 (2025): **Verified**. Delta Lake 4.x release timing: **Unverified (check primary docs)**.
  - Iceberg spec v3 adds deletion vectors, row lineage, variant: **Verified** for the feature set; exact engine support per version **Unverified**.
  - DZone "repartition 33% faster" benchmark figure and DDIA 2nd-ed. chapter numbers (Ch.11 batch, Ch.12 streaming): **Unverified**.
  - Unity/Polaris catalog names, Snowflake/BigQuery specifics: **Verified** as of general knowledge; do not state pricing/limits.


## 1. Summary

- Real DE loops are **SQL-first, then Python, then data modeling, then pipeline/system design, then Spark internals.** Prep sites, Glassdoor reports for Meta DE, and Exponent/DataCamp guides all agree on that order. SQL lives in its own domain, so this list starts at modeling and pipelines.
- The concepts that separate candidates come up again and again across sources. They are **idempotency and backfills, incremental loads, grain/star schema/SCD2, shuffle/skew/join strategy, Kafka offsets and delivery semantics, and event time vs. watermarks.** They are also the most animation-worthy topics in the domain, because each is a process that changes state over time.
- Lakehouse table formats (Iceberg/Delta) are now standard knowledge. Interviewers ask how they work (snapshots, optimistic commits, small files, CoW vs. MoR), not which vendor wins.
- Practitioners treat tool trivia as fluff: Airflow operator catalogs, vendor-landscape comparisons, data mesh as theory, Hadoop/YARN internals. Teach the mechanism. Tools only appear as named, versioned examples.
- **Evidence caveats:**
  - reddit.com could not be fetched in this sandbox, so Reddit signal is second-hand (prep sites that cite Reddit threads, plus a MotherDuck digest of top r/dataengineering questions found by search).
  - Non-allowlisted hosts were blocked, and the shared web-search budget ran out after about 20 searches.
  - Ranking = **source-backed** where marked [S], **expert judgment** where marked [J].
- Target: **23 Tier 1, 19 Tier 2, 10 Tier 3** concepts (52 total; after the 2026-11-28 review). That is far below the domain's softTarget of 500, deliberately.

Version baseline used throughout (state it in lessons):
- Spark 3.5 / 4.0 (4.0 GA May 2025: ANSI mode on by default, VARIANT type)
- Kafka 3.x / 4.0 (4.0: KRaft-only with ZooKeeper removed, KIP-848 consumer protocol GA)
- Flink 1.20 / 2.0
- Airflow 2.x / 3.0 (3.0 GA April 2025: `execution_date` removed in favor of `logical_date`, `catchup_by_default=False`, Datasets renamed to Assets, scheduler-managed backfills)
- Iceberg spec v2 / v3 (v3 adds deletion vectors, row lineage, variant)
- Delta Lake 3.x / 4.x

---

## 2. Tier 1 — Must-have (23)

### de.idempotency-and-backfills — Idempotent pipelines & safe backfills
- **Why:** [S] This is the single most repeated pipeline-design probe across prep sources (datadriven.io, dataford, DEV pipeline-design guides, Airflow guides). Every source says that "backfill is only safe if tasks are idempotent". It is also a Reddit-cited scenario: "backfill 6 months into a table a streaming job is writing".
- **Probes:**
  - Re-run after a partial failure: why do duplicates appear?
  - Which write pattern makes a task idempotent?
    - INSERT OVERWRITE of a partition
    - DELETE+INSERT in one transaction
    - MERGE on a natural key
  - Why must the run be parameterized by a logical date rather than `now()`?
  - Backfilling while the live job is writing: stage into a shadow partition, validate, then swap atomically.
  - What breaks with cumulative/dependent tables (sequential `depends_on_past`)?
- **Misconceptions:**
  - "Append + dedupe later" counts as idempotent. It does not: reads in between see duplicates.
  - Using `CURRENT_DATE` inside the transform.
  - Assuming retries are harmless.
  - Thinking an upsert is idempotent even when the source contains non-deterministic fields (e.g. `ingested_at`, random UUIDs).
- **Animation:** YES (strong).
  - Show a date-partitioned table as a row of boxes.
  - Run 1 fails halfway.
  - Replay with `APPEND` and watch partition 2026-01-03 double.
  - Replay with `OVERWRITE PARTITION` and watch it swap cleanly.
  - Then run a backfill sweep across 30 partitions in parallel lanes, with a shadow table and an atomic pointer swap.
- **Prereqs:** de.incremental-loads, de.orchestration-dags

### de.incremental-loads — Full vs. incremental loads (high-watermark, MERGE/upsert)
- **Why:** [S] "Incremental ETL loads" shows up in DataCamp, Exponent and Indeed lists. It is the everyday DE job.
- **Probes:**
  - High-watermark on `updated_at`: what about rows updated in the same second, clock skew, or late commits? Use an overlap window plus dedupe.
  - Deletes are invisible to timestamp polling. This leads to CDC.
  - MERGE semantics: matched/not-matched, and the multiple-match error in Delta/Snowflake.
  - Full refresh vs. incremental cost trade-off.
- **Misconceptions:**
  - `max(updated_at)` from the target is a safe watermark. Long-running source transactions commit later with earlier timestamps.
  - MERGE is cheap. On lake formats it rewrites files.
- **Animation:** YES.
  - A source table with a moving watermark line.
  - Pulled rows flow to a staging area, then MERGE.
  - A late-committing transaction slips behind the watermark and is missed, then fixed with a lookback window.
- **Prereqs:** none (entry point)

### de.etl-vs-elt — ETL vs. ELT (and where transforms live)
- **Why:** [S] This is in nearly every generic question list. It is cheap to teach, but interviewers use it to check whether you understand the shift to cloud warehouses.
- **Probes:**
  - Why ELT became the default: cheap elastic warehouse compute (Snowflake/BigQuery), dbt.
  - When ETL still wins: PII scrubbing before landing, heavy unstructured parsing, cost.
  - The raw/bronze → staged/silver → marts/gold layering.
- **Misconceptions:** ELT means "no transformation before load". It is still typed, deduped, and PII-masked.
- **Animation:** MODERATE. Two side-by-side lanes where the T box moves position. Probably 4–6 min. It could be mostly text, but it is a good onboarding lesson.
- **Prereqs:** none

### de.batch-vs-streaming — Batch vs. micro-batch vs. streaming (choosing latency)
- **Why:** [S] Appears in every system-design guide. "Do you actually need real-time?" is a classic senior signal.
- **Probes:**
  - The latency/cost/complexity trade-off.
  - Spark Structured Streaming micro-batch vs. Flink record-at-a-time.
  - Lambda vs. Kappa: name them, explain why Lambda's dual codepaths hurt.
  - Bounded vs. unbounded data (Dataflow model).
- **Misconceptions:**
  - Streaming is always better or more modern.
  - Micro-batch is "not real streaming". It is a valid execution strategy with seconds of latency.
- **Animation:** YES. The same event timeline, processed three ways:
  - Daily bucket
  - 1-minute micro-batches
  - Per-event
  - Plus latency and cost meters.
- **Prereqs:** none

### de.columnar-storage-parquet — Columnar storage & Parquet internals
- **Why:** [S] "Why Parquet over CSV/JSON" is near-universal. Deeper loops ask about row groups and statistics (Parquet spec, DataFusion/Doris docs).
- **Probes:**
  - File → row groups → column chunks → pages.
  - Footer metadata with per-chunk min/max.
  - Dictionary + RLE/bit-packing encoding.
  - Predicate pushdown vs. projection (column) pruning.
  - Why sorting data before writing improves pruning.
  - Parquet vs. Avro: row-oriented, good for Kafka/write-heavy workloads and schema evolution. ORC as the Hive-world sibling.
- **Misconceptions:**
  - Parquet compression is "just gzip". Encoding happens before the codec (Snappy/ZSTD).
  - Pushdown always helps. Min/max on unsorted, high-cardinality columns prunes nothing.
  - Parquet supports in-place updates. It does not: files are immutable.
- **Animation:** YES (strong).
  - Transpose a row table into column stripes.
  - Dictionary-encode a `country` column.
  - Then a query `WHERE amount > 500` reads the footer and greys out row groups whose max < 500.
  - Re-run on sorted data and watch more row groups skip.
- **Prereqs:** none

### de.partitioning-and-pruning — Table partitioning & partition pruning
- **Why:** [S] This is in every Spark/lake list. Over-partitioning is an explicit warning in Iceberg/Delta guidance.
- **Probes:**
  - Hive-style `dt=2026-01-01/` directories.
  - Choosing a partition column: low cardinality, frequently filtered.
  - Why partitioning on `user_id` is a disaster.
  - Filters on a derived expression (`date(ts)`) defeat pruning in Hive tables. Iceberg hidden partitioning fixes this.
  - Partitioning vs. bucketing vs. clustering.
- **Misconceptions:**
  - More partitions means faster.
  - Partitioning in storage is the same as Spark in-memory partitions. Distinguish them explicitly; this is a top source of confusion.
- **Animation:** YES.
  - A folder tree; a query with a date filter lights up only 3 of 365 folders.
  - Then a "partition by user_id" version explodes into millions of tiny files, with a metadata listing-cost meter.
- **Prereqs:** de.columnar-storage-parquet

### de.small-files-problem — The small-files problem & compaction
- **Why:** [S] Named in Spark interview lists ("small files problem") and in Iceberg maintenance docs (compaction plus snapshot expiration).
- **Probes:**
  - Causes:
    - Streaming micro-batches
    - Over-partitioning
    - High `shuffle.partitions` on write
  - Costs:
    - Object-store LIST/GET overhead
    - Task-scheduling overhead
    - Footer reads
  - Fixes:
    - Target file size of 128 MB–1 GB
    - `coalesce`/`repartition` before write
    - Delta `OPTIMIZE` / auto-compaction
    - Iceberg `rewrite_data_files`
    - `expire_snapshots`
- **Misconceptions:**
  - Compaction deletes old files immediately. Old snapshots still reference them until expiration/VACUUM.
  - `coalesce(1)` is a fine fix. It serializes the write.
- **Animation:** YES. Streaming writes drop confetti-sized files every trigger, and the read query's task count balloons. A compaction job merges them into fat files, and the old files stay greyed until snapshot expiry.
- **Prereqs:** de.partitioning-and-pruning

### de.open-table-formats — Open table formats: how Iceberg/Delta add ACID to object storage
- **Why:** [S] Iceberg vs. Delta vs. Hudi is now a common topic (DataCamp, Databricks, datadriven). Interviewers want to know the mechanism: immutable data files plus atomically swapped metadata.
- **Probes:**
  - Delta `_delta_log` JSON commits plus Parquet checkpoints, vs. Iceberg metadata.json → manifest list → manifests → data files, with a catalog pointer swap.
  - Optimistic concurrency and conflict on commit.
  - Snapshot isolation for readers.
  - Time travel and its retention limits.
  - Schema evolution by column ID (Iceberg).
  - Why a catalog is needed: Hive Metastore, Glue, REST catalog, Unity/Polaris.
  - Rule of thumb from sources: Delta when Databricks/Spark-centric, Iceberg when multi-engine. Note that UniForm/XTable blur this.
- **Misconceptions:**
  - "Lakehouse table = database with locks."
  - Time travel is free and forever.
  - Iceberg and Delta store data differently. Both use Parquet data files.
- **Animation:** YES (strong).
  - Writer A and writer B both read snapshot S5 and write new Parquet files.
  - A commits S6 (pointer swaps).
  - B's commit fails validation, B retries, and B commits S7.
  - A reader pinned to S5 is unaffected throughout.
- **Prereqs:** de.columnar-storage-parquet, de.small-files-problem

### de.warehouse-lake-lakehouse — Warehouse vs. data lake vs. lakehouse
- **Why:** [S] This is in the task brief and in every generic list. It frames Tier 1 storage concepts.
- **Probes:**
  - Schema-on-write vs. schema-on-read.
  - Separation of storage and compute (Snowflake, BigQuery, Databricks SQL).
  - Why "data swamp" happened.
  - What the lakehouse actually adds: table formats and catalogs.
  - Cost and lock-in trade-offs.
  - Where OLTP fits (not here).
- **Misconceptions:**
  - The lakehouse replaces warehouses everywhere.
  - Data lakes have no schema.
- **Animation:** WEAK-MODERATE. Architecture diagrams evolving over time. Consider making it a shorter lesson that leans on text. **[judgment → revised: keep Tier 1 for the content, but author as question-only/short text lesson per CONCEPT_PRIORITIES; mostly definitional]**
- **Prereqs:** de.open-table-formats (or teach before it as an overview)

### de.spark-execution-model — Spark execution model: driver, executors, jobs, stages, tasks
- **Why:** [S] "Lazy evaluation and the DAG" and "narrow vs. wide transformations" are top Spark questions in every source.
- **Probes:**
  - Transformations vs. actions.
  - A stage boundary = a shuffle.
  - Task = one partition.
  - Cores × executors = parallelism.
  - Why `collect()` kills the driver.
  - DataFrame/Catalyst vs. RDD (optimizer visibility).
  - Spark Connect in 3.4+/4.0, briefly.
- **Misconceptions:**
  - `cache()` executes immediately. It is lazy.
  - The number of tasks = the number of executors.
  - Python UDFs are free. They have serialization cost, and Arrow/pandas UDFs exist to reduce it.
- **Animation:** YES.
  - Code lines build a DAG with no work happening.
  - An action fires and the DAG splits into stages at the wide dependency.
  - Tasks fly onto executor core slots, partition by partition.
- **Prereqs:** none

### de.spark-shuffle — The shuffle: what it is and why it's expensive
- **Why:** [S] "What causes a shuffle" is consistently in the top Spark questions.
- **Probes:**
  - Map-side write of shuffle files partitioned by `hash(key) % N`, then reducer fetch over the network.
  - Disk spill.
  - `spark.sql.shuffle.partitions` (default 200).
  - Which operations shuffle:
    - `groupBy`
    - join (non-broadcast)
    - `distinct`
    - `repartition`
    - window `PARTITION BY`
  - Map-side partial aggregation (why `reduceByKey` > `groupByKey` in RDD terms).
- **Misconceptions:**
  - The shuffle is only a network cost. Disk spill, serialization, and GC all add to it.
  - `coalesce` shuffles. By default it does not.
- **Animation:** YES (flagship).
  - 4 map partitions with colored keys.
  - Each writes bucketed shuffle blocks.
  - Arrows criss-cross to 3 reducers.
  - A spill-to-disk animation when a reducer overflows memory.
- **Prereqs:** de.spark-execution-model

### de.spark-join-strategies — Spark join strategies: broadcast hash, shuffle hash, sort-merge
- **Why:** [S] Highlighted as the "why" question interviewers prefer over syntax (datadriven, prachub, techinterview).
- **Probes:**
  - `autoBroadcastJoinThreshold` default 10 MB.
  - A broadcast hard limit of ~8 GB / 512M rows exists, but practical limits are executor and driver memory.
  - Sort-merge is the default for large-to-large joins.
  - When shuffle-hash beats sort-merge.
  - Join hints.
  - AQE converting SMJ → BHJ at runtime.
  - Bucketed joins avoid the shuffle.
  - Null keys.
- **Misconceptions:**
  - Broadcasting the big side.
  - Raising the threshold to 1 GB "is fine". It risks driver/executor OOM.
  - A broadcast join "has no shuffle anywhere". The other side may still be shuffled by upstream operations.
- **Animation:** YES.
  - Three panels: copy the small table to every executor (BHJ), vs. both sides shuffling then sorting then zipping (SMJ).
  - A cost counter tallies bytes moved.
- **Prereqs:** de.spark-shuffle

### de.data-skew — Data skew: diagnosis and fixes (salting, AQE, isolate hot keys)
- **Why:** [S] Called "the canonical" Spark interview topic. Every Spark source covers it, and AWS EMR best practices has a dedicated page.
- **Probes:**
  - Spark UI signals: max task time ≫ median (one heuristic is 10×), and shuffle-read skew.
  - Salting: random suffix 0..N on the big side, explode the small side ×N.
  - Isolate the hot key: process NULL/`'unknown'` separately, or broadcast just the hot keys.
  - AQE skew join (`spark.sql.adaptive.skewJoin.enabled`, on by default with AQE since 3.2).
  - Skew in aggregations: two-phase aggregation.
- **Misconceptions:**
  - Adding executors fixes skew.
  - Raising `shuffle.partitions` fixes skew. The same key still lands in one partition.
  - Salting without exploding the other side, which gives wrong join results.
- **Animation:** YES (flagship).
  - 8 task bars; one is 20× long while the others idle.
  - Then salt: the hot key splits into 4 colors that land on 4 reducers.
  - The other side is replicated ×4.
  - The stage time bar shrinks.
- **Prereqs:** de.spark-shuffle, de.spark-join-strategies

### de.kafka-fundamentals — Kafka: topics, partitions, offsets, consumer groups
- **Why:** [S] Kafka basics (topics, partitions, offsets, consumer groups, DLQs, schema registry) appear in every streaming interview guide.
- **Probes:**
  - Ordering is per-partition only.
  - Key → partition hashing.
  - Max consumer parallelism = partition count.
  - The committed offset = the next offset to read (Confluent docs).
  - Rebalances: eager vs. cooperative, and KIP-848 in Kafka 4.0.
  - Retention vs. compaction.
  - Consumer lag as the core health metric.
  - Kafka is a log, not a queue: replay.
- **Misconceptions:**
  - Kafka guarantees global ordering.
  - Adding consumers beyond partitions adds throughput.
  - The committed offset = the last processed offset (off-by-one).
- **Animation:** YES (strong).
  - Partitioned logs as tapes.
  - Producers append, and per-group cursors advance.
  - A consumer dies, a rebalance reassigns partitions, and the new owner resumes from the committed offset, replaying uncommitted records.
- **Prereqs:** none

### de.delivery-semantics — At-most / at-least / exactly-once (and "effectively-once")
- **Why:** [S] Exactly-once is the top streaming design probe. Sources stress asking "do you need EOS or is at-least-once plus idempotence enough?"
- **Probes:**
  - Commit-before-process = at-most-once; commit-after = at-least-once.
  - The idempotent producer: default on since Kafka 3.0, sequence numbers per partition.
  - Transactions + `read_committed` + `sendOffsetsToTransaction` give EOS for Kafka→Kafka only.
  - External sinks need an idempotent or transactional write (upsert by event_id, two-phase commit sink in Flink).
  - Dedupe keys.
- **Misconceptions:**
  - "Kafka has exactly-once" ⇒ the end-to-end DB writes are exactly-once.
  - Exactly-once means processed once. It means *effect* once.
- **Animation:** YES (strong).
  - A timeline with a crash injected at three different points (before process, after process/before commit, mid-sink write).
  - Show the resulting duplicates or losses in the sink table for each strategy.
  - Then the transactional version, where aborted records are hidden from a `read_committed` reader.
- **Prereqs:** de.kafka-fundamentals, de.idempotency-and-backfills

### de.event-time-and-watermarks — Event time, processing time, watermarks & late data
- **Why:** [S] "Watermarks for late data" is core in every streaming guide. Sources warn to set the watermark from observed lateness.
- **Probes:**
  - Event time vs. processing time vs. ingestion time.
  - Watermark = "no events older than T expected". Spark: `max(event_time) − delay`.
  - Too tight: late events dropped. Too loose: latency and state growth.
  - Allowed lateness and side outputs for late data (Flink), and a late-events topic.
  - Spark append mode emits a window only after the watermark passes the window end.
  - Multiple input streams: the global watermark is the min by default.
- **Misconceptions:**
  - Watermarks guarantee completeness. They are a heuristic.
  - Watermarks are about processing time.
  - Late data is "rare enough to ignore". Mobile and offline clients make it common.
- **Animation:** YES (flagship).
  - A 2-axis plot: event time vs. processing time.
  - Events drop in out of order, a watermark line chases them, windows close when the line crosses.
  - A late dot falls into a closed window, then is either dropped or routed to the side output.
- **Prereqs:** de.batch-vs-streaming

### de.stream-windowing — Windowing: tumbling, sliding (hopping), session windows
- **Why:** [S] Standard in streaming LLD/system-design (tumbling 5-min + allowed lateness examples). It is paired with watermarks.
- **Probes:**
  - Window assignment and an event belonging to multiple sliding windows.
  - Session gap merging.
  - State per (key, window).
  - Choosing a window for "clicks per ad per minute".
- **Misconceptions:** Sliding windows are cheap. Each event is replicated across size/slide windows.
- **Animation:** YES. The same event stream, with three overlays of window boxes forming, filling, merging (sessions), and emitting.
- **Prereqs:** de.event-time-and-watermarks

### de.dimensional-modeling — Dimensional modeling: grain, facts, dimensions, star schema
- **Why:** [S]
  - The data-modeling round is a dedicated round in Meta-style loops (Glassdoor: "product sense → modeling → SQL → Python" repeated).
  - Every modeling guide says "declare the grain first".
  - Counterpoint: one source claims two-thirds of companies skip modeling. It is still the strongest differentiator at product-heavy companies.
- **Probes:**
  - The Kimball 4-step: business process → grain → dimensions → facts.
  - Additive / semi-additive (balances) / non-additive measures.
  - Surrogate vs. natural keys.
  - Conformed dimensions.
  - Degenerate dimensions (order_id).
  - Star vs. snowflake, and when "one big table" wins in columnar warehouses.
- **Misconceptions:**
  - Mixing grains in one fact table.
  - Summing semi-additive measures across time.
  - "Star schema is obsolete in the cloud". OBT and star coexist.
- **Animation:** MODERATE-YES. Build a star around `fact_orders` live from a messy OLTP ERD. Pick a grain, then show double-counting when the grain is mixed (order-level shipping fee repeated on each line).
- **Prereqs:** none (SQL joins assumed)

### de.slowly-changing-dimensions — Slowly changing dimensions (Type 0/1/2/3, focus on Type 2)
- **Why:** [S] The most-cited single modeling question in every modeling source.
- **Probes:**
  - SCD2 columns: surrogate key, natural key, `valid_from`, `valid_to`, `is_current`.
  - Fact rows join on the surrogate key captured at load time (point-in-time).
  - Implementing with MERGE: expire the old row + insert the new one.
  - dbt snapshots (timestamp vs. check strategy).
  - Type 3 is rarely right. Type 6 is a hybrid.
  - SCD2 on a stream of changes (CDC) vs. daily snapshots: daily snapshot diffs miss intra-day changes.
- **Misconceptions:**
  - Joining facts to the current dim row and calling it "historical".
  - Using `valid_to = NULL` without handling BETWEEN.
  - Overlapping validity ranges after a re-run (an idempotency bug).
- **Animation:** YES (strong). A customer moves city: watch the current row get `valid_to` stamped and turn grey, and a new row appear with a new SK. A fact row from before the move stays linked to the old SK. Then the Type 1 overwrite version loses history.
- **Prereqs:** de.dimensional-modeling, de.incremental-loads

### de.change-data-capture — Change data capture (log-based vs. query-based, outbox)
- **Why:** [S] CDC appears as the answer to "how do you capture deletes / near-real-time replication". Debezium docs give the canonical trade-offs.
- **Probes:**
  - Log-based: Postgres WAL/logical decoding, MySQL binlog, Oracle redo. Captures deletes, has commit ordering, and is low-overhead on the source.
  - Query-based polling misses deletes and intermediate states.
  - Initial snapshot + streaming handoff.
  - Op codes c/u/d/r and before/after images.
  - Replication slot growth (Postgres WAL retention risk).
  - The outbox pattern for app events.
  - Applying CDC to a lake: MERGE, and ordering by LSN.
- **Misconceptions:**
  - CDC = `updated_at` polling.
  - The event order across tables is guaranteed downstream. It is per-partition key in Kafka.
- **Animation:** YES.
  - A DB with a WAL tape; transactions append entries.
  - The Debezium cursor reads them and emits c/u/d events to Kafka.
  - The lake table applies them by LSN.
  - The polling approach side by side misses a delete.
- **Prereqs:** de.incremental-loads, de.kafka-fundamentals

### de.orchestration-dags — Orchestration: DAGs, scheduling semantics, retries, dependencies (Airflow)
- **Why:** [S] Airflow-specific question sets exist on DataCamp, prachub and datadriven. Logical date / catchup / backfill confusion is the top gotcha.
- **Probes:**
  - Airflow's `logical_date` = the start of the data interval. A run for 2026-01-15 executes after the interval ends, on 01-16.
  - Catchup vs. backfill. Airflow 3.0 default `catchup_by_default=False`; it was True in 2.x.
  - **Review correction:** in Airflow 3 the default for plain cron schedules changed (`create_cron_data_intervals=False`, i.e. `CronTriggerTimetable`): the run fires at the cron time with no data interval, so the "run for Jan 15 executes on the 16th" behaviour holds for Airflow 2.x and for `@daily`-style `CronDataIntervalTimetable`/data-interval schedules, not for every Airflow 3 cron DAG. State the version in the lesson.
  - Retries plus idempotent tasks.
  - Sensors: poke vs. reschedule mode, deferrable operators.
  - XCom only for small metadata.
  - Scheduler vs. executor vs. worker.
  - Data-aware scheduling (Assets in 3.0, formerly Datasets).
  - Orchestrator ≠ compute engine.
  - Alternatives: Dagster (asset-centric), Prefect. Name them only.
- **Misconceptions:**
  - Doing the heavy transform inside the Airflow worker.
  - Passing DataFrames through XCom.
  - `start_date = datetime.now()`.
  - Thinking a run labeled Jan 15 runs on Jan 15.
- **Animation:** YES. A timeline of data intervals with run markers placed at interval ends. Flip catchup on and watch missed runs spawn. A task fails, retries, and the downstream waits.
- **Prereqs:** de.idempotency-and-backfills

### de.data-quality — Data quality: checks, contracts, write-audit-publish
- **Why:** [S] Data quality is one of the top r/dataengineering discussion themes (MotherDuck digest). Data contracts are named as the "surviving" practical piece of data mesh. Interviewers ask "how do you know your pipeline is correct?".
- **Probes:**
  - The dimensions of quality:
    - Freshness
    - Volume
    - Schema
    - Uniqueness
    - Null/validity
    - Referential integrity
    - Distribution drift
  - Where checks live (dbt tests, Great Expectations/Soda, warehouse constraints).
  - Blocking vs. warning.
  - Write-Audit-Publish: Iceberg branches / staging then swap.
  - Data contracts at the producer boundary.
  - Reconciliation counts vs. the source.
- **Misconceptions:**
  - Tests only at the end.
  - Not-null + unique = "quality".
  - Treating observability tooling as a substitute for contracts.
- **Animation:** MODERATE-YES. A WAP flow: write to a hidden branch → audit gates light green/red → publish (pointer swap) or quarantine. One step shows a silent upstream schema change caught at the gate.
- **Prereqs:** de.idempotency-and-backfills, de.open-table-formats

### de.spark-partition-sizing — Spark partitions: sizing, repartition vs. coalesce, spill
- **Why:** [S] repartition vs. coalesce is a perennial question (DZone, Spark docs, Databricks forum). **Promoted to Tier 1 in review**: it is among the most-asked PySpark questions at Indian product and service-company loops (repartition vs. coalesce, "how many partitions?", output file counts).
- **Probes:**
  - The ~128 MB input split (`maxPartitionBytes`).
  - `shuffle.partitions` = 200 default.
  - `coalesce` narrows without a shuffle but can collapse upstream parallelism.
  - `repartition(col)` before write for file layout.
- **Misconceptions:** "coalesce is always cheaper". The DZone benchmark showed repartition 33% faster in one case.
- **Animation:** YES. Partitions as buckets; coalesce merges neighbors (and the upstream stage shrinks to 10 tasks), repartition reshuffles evenly.
- **Prereqs:** de.spark-shuffle

---

## 3. Tier 2 — Strong (19)

### de.spark-adaptive-query-execution — Adaptive Query Execution (AQE)
- **Why:** [S] "Interviewers may expect you to mention it" for skew and joins. AQE has been on by default since Spark 3.2.
- **Probes:** Three features — coalescing post-shuffle partitions (advisory size), SMJ→BHJ switch, skew-join split. It works only at shuffle boundaries, so it can't fix scan-side problems.
- **Misconceptions:** AQE makes tuning unnecessary.
- **Animation:** YES. After a shuffle, the runtime stats panel appears; 200 tiny partitions merge into 12, and one fat partition splits into 4.
- **Prereqs:** de.spark-shuffle, de.data-skew

### de.spark-memory-and-oom — Spark memory model & diagnosing OOM
- **Why:** [S] OOM debugging scenarios recur (Databricks forum, Spark interview sets).
- **Probes:**
  - Driver vs. executor OOM.
  - Unified memory (execution/storage, `spark.memory.fraction`).
  - Overhead memory for Python/off-heap.
  - Per-task memory = executor memory / cores.
  - Skew as the usual root cause.
  - Spill vs. OOM.
- **Misconceptions:** Just raise `executor.memory`.
- **Animation:** MODERATE. An executor box with memory regions, where a fat task overflows.
- **Prereqs:** de.spark-execution-model, de.data-skew

### de.spark-caching — cache/persist: storage levels & when caching hurts
- **Why:** **[judgment → revised: promoted from Tier 3 to Tier 2, question-only]** "cache vs. persist" is a frequent screening question at Indian Spark loops; shallow, so no animation.
- **Probes:** `cache()` = `persist(MEMORY_AND_DISK)` for DataFrames; lazy until an action; caching a DataFrame used once wastes memory; `unpersist`; recompute vs. cache after a wide shuffle.
- **Misconceptions:** `cache()` executes immediately; caching always speeds things up.
- **Animation:** NO (question-only).
- **Prereqs:** de.spark-execution-model

### de.spark-query-plans — Reading Spark plans: Catalyst, pushdown, `explain()`
- **Why:** **[judgment → confirmed: Tier 2]** [J+S] "Plans, skew, caching, correctness" (prachub). Senior candidates are expected to read `Exchange`, `BroadcastHashJoin` and `PushedFilters`.
- **Probes:**
  - Logical → optimized → physical plan.
  - Predicate and projection pushdown into Parquet.
  - Why a UDF blocks pushdown.
  - Whole-stage codegen, briefly.
- **Misconceptions:** Filter order in code = execution order.
- **Animation:** MODERATE. A plan tree being rewritten (filter node sinks down to the scan).
- **Prereqs:** de.spark-execution-model, de.columnar-storage-parquet

### de.file-format-tradeoffs — Row vs. columnar formats: CSV/JSON, Avro, Parquet, ORC
- **Why:** [S] A data formats section exists in large question banks (OBenner repo).
- **Probes:** Splittability (gzip CSV not splittable), schema embedding, Avro for Kafka/streaming writes, compression codecs (Snappy vs. ZSTD).
- **Misconceptions:** Avro is "obsolete".
- **Animation:** WEAK. Better as text plus a comparison table, or fold it into de.columnar-storage-parquet. **[judgment → confirmed: Tier 2, question-only]**
- **Prereqs:** de.columnar-storage-parquet

### de.schema-evolution — Schema evolution & schema registry compatibility
- **Why:** [S] Listed among the data quality/modeling topics. Iceberg column-ID evolution is part of the format pitch.
- **Probes:**
  - Additive vs. breaking changes.
  - Confluent Schema Registry BACKWARD/FORWARD/FULL compatibility.
  - Iceberg column IDs vs. name-based Parquet/Hive.
  - Delta `mergeSchema`.
  - What a type widening does.
- **Misconceptions:** Renaming a column is safe in name-mapped formats.
- **Animation:** MODERATE. A producer v2 and consumer v1 handshake, showing compatibility.
- **Prereqs:** de.file-format-tradeoffs, de.kafka-fundamentals

### de.copy-on-write-vs-merge-on-read — Row-level updates on lakes: CoW vs. MoR, deletion vectors
- **Why:** [S] VLDB Iceberg paper; Iceberg v3 / Delta deletion vectors.
- **Probes:**
  - CoW rewrites whole files: write amplification on small updates.
  - MoR uses positional/equality deletes or deletion vectors: read-time merge cost, compaction needed.
  - Fit for CDC upserts.
- **Misconceptions:** A MERGE of 1 row is cheap.
- **Animation:** YES. Update 3 rows: CoW rewrites a 512 MB file, while MoR adds a tiny delete file and the reader masks rows.
- **Prereqs:** de.open-table-formats

### de.fact-table-types — Fact table types: transaction, periodic snapshot, accumulating snapshot, factless
- **Why:** [S] Exponent has a dedicated accumulating-snapshot lesson; datadriven covers fact-table questions.
- **Probes:**
  - Order-pipeline milestones (accumulating snapshot, updated in place).
  - Daily account-balance snapshots (semi-additive).
  - Factless coverage tables.
- **Misconceptions:** Every fact is a transaction fact.
- **Animation:** MODERATE. An order row filling in milestone dates as it progresses.
- **Prereqs:** de.dimensional-modeling

### de.late-arriving-data — Late-arriving dimensions & facts in batch
- **Why:** [S] Late-arriving data is a named recurring theme in modeling guides; also Kimball/SQLCAT patterns.
- **Probes:**
  - Inferred/stub dimension member, later updated.
  - An unknown (−1) member.
  - Park-and-retry.
  - Point-in-time SK lookup for SCD2.
  - Reprocessing windows (re-run the last N days).
- **Misconceptions:** Dropping orphaned facts silently via an inner join.
- **Animation:** YES. A fact arrives, no dim exists, a stub row is created, and the real dim fills attributes later.
- **Prereqs:** de.slowly-changing-dimensions

### de.cumulative-tables — Cumulative table design (yesterday + today full outer join)
- **Why:** [S] Zach Wilson bootcamp material, widely discussed. It answers DAU/MAU/L28 questions efficiently.
- **Probes:** The FULL OUTER JOIN + COALESCE pattern, activity arrays/bitmaps, capping history (30 days), sequential dependency (no parallel backfill).
- **Misconceptions:** Can be backfilled in parallel.
- **Animation:** YES. Day-by-day: yesterday's table + today's events merge, and the activity bit-array shifts left.
- **Prereqs:** de.idempotency-and-backfills, de.dimensional-modeling

### de.normalization-vs-denormalization — Normalized vs. denormalized vs. one-big-table in analytics
- **Why:** [S] Normalized vs. denormalized facts and OBT are in Zach Wilson's syllabus and Meta reports ("denormalized fact tables").
- **Probes:** Columnar storage makes wide tables cheap; nested structs/arrays; update anomalies; when to snowflake.
- **Misconceptions:** 3NF in the warehouse is best practice.
- **Animation:** WEAK-MODERATE. Better as text plus a question. **[judgment → confirmed: Tier 2, question-only]**
- **Prereqs:** de.dimensional-modeling

### de.stream-state-and-checkpointing — Stateful streaming: state stores, checkpoints, recovery
- **Why:** [S] Checkpointing appears alongside watermarks in every streaming guide (Flink RocksDB, Spark checkpoints).
- **Probes:**
  - What's in a checkpoint: offsets plus state.
  - Chandy-Lamport-style barriers in Flink.
  - Spark checkpoint-location incompatibility after code changes.
  - State TTL and state growth.
  - Savepoints.
- **Misconceptions:** Deleting the checkpoint dir to "fix" a job (it loses offsets, causing duplicates or gaps).
- **Animation:** YES. Barriers flow through operators, snapshots are taken, there's a crash, then a restore and replay from the offsets.
- **Prereqs:** de.event-time-and-watermarks, de.delivery-semantics

### de.stream-joins — Stream joins & enrichment (stream-stream, stream-table)
- **Why:** **[judgment → confirmed: Tier 2]** [J+S] Common in design rounds ("enrich clicks with user profile").
- **Probes:**
  - Stream-stream joins need watermarks on both sides plus a time bound.
  - Stream-table via a compacted topic / lookup cache.
  - Temporal joins (Flink).
  - Staleness.
- **Misconceptions:** An unbounded stream-stream join is fine.
- **Animation:** MODERATE-YES. Two buffers holding events within the time bound, evicted as the watermark advances.
- **Prereqs:** de.stream-windowing

### de.kafka-durability-replication — Kafka durability: replication, ISR, acks, min.insync.replicas
- **Why:** [S] A standard Kafka interview follow-up.
- **Probes:** `acks=all` + `min.insync.replicas=2` with RF=3; unclean leader election; producer retries and ordering (idempotence keeps order with ≤5 in-flight).
- **Misconceptions:** `acks=all` means all replicas (it means the in-sync ones).
- **Animation:** YES. A leader and followers; ISR shrinks when a follower lags; produce is rejected when ISR < min.
- **Prereqs:** de.kafka-fundamentals

### de.dead-letter-and-error-handling — Bad records: dead-letter queues, quarantine, replay
- **Why:** [S] DLQs are listed in Kafka basics; poison-pill handling is a common design follow-up.
- **Probes:** Poison pills blocking a partition, DLQ with error metadata, replay tooling, alerting on DLQ rate.
- **Misconceptions:** DLQ = fire-and-forget.
- **Animation:** MODERATE. A text-leaning lesson with one flow diagram. **[judgment → confirmed: Tier 2, short]**
- **Prereqs:** de.kafka-fundamentals, de.data-quality

### de.cloud-warehouse-internals — Cloud warehouse internals: separated storage/compute, micro-partitions, pruning
- **Why:** **[judgment → revised: keep Tier 2, question-only; warehouse tuning is asked a lot at Indian Snowflake/BigQuery shops but has little animatable state beyond the pruning visual]** Snowflake/BigQuery are the most common DE targets. "Why is this query expensive" is a frequent question.
- **Probes:**
  - Snowflake micro-partitions + metadata pruning.
  - BigQuery slots, bytes-scanned billing, partition/cluster.
  - Result cache.
  - Why `SELECT *` costs money.
- **Misconceptions:** Indexes are the tuning lever (they mostly don't exist).
- **Animation:** MODERATE. The same pruning visual as Parquet, applied at warehouse scale.
- **Prereqs:** de.columnar-storage-parquet, de.warehouse-lake-lakehouse

### de.pipeline-design-framework — Designing a data pipeline end-to-end (requirements → SLAs → design)
- **Why:** [S] System design rounds are "where senior candidates are separated". Example prompts: Kafka→Parquet lake with dedupe, ad-click aggregator.
- **Probes:**
  - Volume/velocity, freshness SLA, consumers, correctness requirements.
  - Choose batch vs. stream, storage layout, idempotency, monitoring, backfill plan.
  - Cost.
- **Misconceptions:** Opening with tools.
- **Animation:** MODERATE. A walkthrough assembling the architecture incrementally (ad-click aggregator). Good capstone. **[judgment → confirmed: Tier 2, capstone; author last]**
- **Prereqs:** most of Tier 1

### de.medallion-and-layering — Layered architecture: raw/bronze → silver → gold, and dbt-style DAG modeling
- **Why:** [S] ELT layering and dbt are ubiquitous in job posts. Interviewers ask "why keep raw?".
- **Probes:** Immutable raw for replay, staging conventions, ref() DAGs, incremental models, where tests go.
- **Misconceptions:** Medallion is a Databricks product feature (it's a naming convention).
- **Animation:** WEAK-MODERATE. Text-leaning; merge with de.etl-vs-elt if bloat is a concern. **[judgment → confirmed: Tier 2, question-only; merge into etl-vs-elt]**
- **Prereqs:** de.etl-vs-elt

### de.deduplication-strategies — Deduplication in batch and streaming
- **Why:** [S] "Duplicates from at-least-once delivery during consumer rebalances" is a reported design prompt.
- **Probes:**
  - `ROW_NUMBER()` over a natural key + ordering column.
  - Streaming dedupe with watermark-bounded state (`dropDuplicatesWithinWatermark`, Spark 3.5+).
  - Sink-side MERGE on event_id.
  - What a "duplicate" means (same event vs. same entity).
- **Misconceptions:** `DISTINCT` dedupes events with differing ingest timestamps.
- **Animation:** MODERATE-YES. Duplicates arriving after a rebalance, with the state store catching them until the watermark evicts.
- **Prereqs:** de.delivery-semantics, de.event-time-and-watermarks

---

## 4. Tier 3 — Niche / optional (10)

| ID | Title | Why optional | Animation? |
|---|---|---|---|
| de.data-layout-clustering | (demoted from Tier 2) Z-order, liquid clustering, bucketing | Databricks-specific; sort-for-pruning already covered in Tier 1 | Yes (file grid) |
| de.lambda-vs-kappa | Lambda vs. Kappa architectures | Mostly historical; fold the key point into batch-vs-streaming | Weak |
| de.mapreduce-model | MapReduce as the ancestor of Spark | DDIA Ch.10 (1st ed.) background; useful only as a mental model | Moderate (map/shuffle/reduce) |
| de.approximate-aggregations | HyperLogLog, approx_count_distinct, sketches | Asked at big-tech scale (DAU at billions) | Yes (register buckets) |
| de.bloom-filters-in-data | Bloom filters for joins/file skipping | Parquet/Delta Bloom indexes; niche tuning | Yes (bit array) |
| de.data-vault | Data Vault 2.0 (hubs, links, satellites) | Only relevant in enterprise/regulated shops | Weak |
| de.gdpr-deletion-in-lakes | Right-to-be-forgotten on immutable storage | Real pain point (rewrite + vacuum + snapshot expiry); rare in interviews | Moderate |
| de.backpressure | Backpressure & flow control in streaming | Flink/Kafka consumer-lag scenarios | Moderate |
| de.data-lineage-and-catalogs | Lineage, catalogs, OpenLineage | Governance-side; rarely probed deeply | Weak |
| de.sessionization | Sessionization (batch SQL & session windows) | Classic exercise; mostly SQL; a good question seed | Moderate |

### (Tier 3 detail) de.data-layout-clustering — Clustering & layout: bucketing, sort order, Z-order, liquid clustering
- **Why:** **[judgment → revised: demote to Tier 3. Z-order/liquid clustering is Databricks-specific and rarely probed beyond "sort for pruning", which is already in columnar-storage-parquet and partitioning-and-pruning]** Follows naturally from pruning, and commonly asked in Databricks/Snowflake shops (Snowflake clustering keys, micro-partitions).
- **Probes:**
  - Why sorting improves min/max pruning.
  - Z-order interleaving for multi-column filters.
  - Delta liquid clustering replacing partitioning + Z-order.
  - Bucketing for join elimination (Hive/Spark).
- **Misconceptions:** Z-order on high-cardinality IDs alone works well.
- **Animation:** YES. A 2D grid of files colored by min/max; a query box overlaps fewer files after Z-ordering.
- **Prereqs:** de.partitioning-and-pruning

---

## 5. Fluff / skip list

- **Data mesh as a topic.** It is org design, and sources describe it as having "cooled". Mention contracts and ownership inside de.data-quality only.
- **"Modern data stack" vendor landscape** (Fivetran vs. Airbyte vs. Stitch, etc.). It is tool-of-the-month, and practitioners call the MDS overrated.
- **Airflow operator/hook catalogs, UI tours, exact CLI flags.** That is memorization. Teach the scheduling semantics instead.
- **Hadoop/YARN/HDFS internals, Hive on MapReduce, Pig, Oozie.** These are legacy. One "post-Hadoop era" article frames interviews as having moved on. Keep only the MapReduce mental model (Tier 3).
- **Spark RDD API minutiae** (`aggregateByKey` signatures, accumulators trivia). DataFrame/SQL is what's used; keep RDD only to explain the shuffle.
- **Exhaustive Spark config tuning lists.** Teach 5 knobs in context: `shuffle.partitions`, `autoBroadcastJoinThreshold`, AQE flags, `maxPartitionBytes`, memory fraction.
- **Hudi deep dive.** It is a third format with a smaller share. Mention it alongside Iceberg/Delta only.
- **SCD Types 4/5/6/7 in depth.** Name them and focus on Type 2. Sources say Type 3 is rarely the answer.
- **"5 Vs of big data", "what is a data engineer" definitions.** Zero interview signal.
- **Cloud-certification trivia** (Azure DP-203 service names, Glue job types). This belongs in the AWS domain or nowhere.
- **Reverse ETL, semantic layers, "AI-ready data" buzzwords.** Low interview frequency and vendor-driven.
- **Kubernetes operators for Spark/Flink.** This is platform-team territory, not core DE interviews.
- **Generic "Python for DE" / LeetCode DSA.** It belongs to other domains (`py.`, `dsa.`).

---

## 6. Interview question seeds (`de.q.*`)

1. **de.q.rerun-duplicates** — "Your daily job failed halfway and was retried; now the table has duplicate rows. Why, and how do you make the job safe to re-run?" → idempotency-and-backfills
2. **de.q.backfill-under-live-stream** — "Backfill 6 months into a table a streaming job is actively writing, without corrupting reads." → idempotency, open-table-formats
3. **de.q.missed-updates-watermark** — "Your incremental load on `updated_at` silently misses rows. List three causes and fixes." → incremental-loads, change-data-capture
4. **de.q.one-slow-task** — "199 tasks finish in 30 s, one takes 40 min. Diagnose and fix." → data-skew, AQE
5. **de.q.broadcast-or-not** — "Join a 2 TB fact to a 300 MB dimension. Which strategy does Spark pick, and what would you change?" → spark-join-strategies
6. **de.q.parquet-query-still-slow** — "A query filtering on `customer_id` reads every Parquet file despite pushdown. Why?" → columnar-storage-parquet, data-layout-clustering
7. **de.q.partition-by-user** — "A colleague partitioned the events table by `user_id`. What happens?" → partitioning-and-pruning, small-files-problem
8. **de.q.kafka-to-lake-dedupe** — "Design Kafka → Iceberg ingestion that tolerates consumer rebalances without duplicates." → delivery-semantics, deduplication-strategies
9. **de.q.exactly-once-to-postgres** — "Kafka has exactly-once; why might writes to Postgres still duplicate? Fix it." → delivery-semantics
10. **de.q.late-mobile-events** — "Mobile clients send events up to 3 days late. Design hourly metrics that are both fresh and eventually correct." → event-time-and-watermarks, stream-windowing
11. **de.q.scd2-customer-address** — "Model customer address history so revenue by the customer's city *at order time* is correct." → slowly-changing-dimensions
12. **de.q.declare-the-grain** — "Model a ride-sharing marketplace: fact tables, grain, key dimensions, additive measures." → dimensional-modeling, fact-table-types
13. **de.q.airflow-logical-date** — "A DAG run labelled 2026-01-15 executed on the 16th and read the wrong partition. Explain." → orchestration-dags
14. **de.q.concurrent-writers** — "Two jobs MERGE into the same Delta/Iceberg table at once. What happens?" → open-table-formats, copy-on-write-vs-merge-on-read
15. **de.q.silent-schema-change** — "Upstream changed `amount` from cents to dollars; dashboards broke a week later. How would you have caught it?" → data-quality, schema-evolution

---

## 7. Suggested authoring order (judgment → confirmed)

1. Storage: columnar-storage-parquet → partitioning-and-pruning → small-files-problem → open-table-formats
2. Spark: spark-execution-model → spark-shuffle → spark-join-strategies → data-skew
3. Correctness: incremental-loads → idempotency-and-backfills → orchestration-dags
4. Streaming: kafka-fundamentals → delivery-semantics → event-time-and-watermarks → stream-windowing
5. Modeling: dimensional-modeling → slowly-changing-dimensions
6. Rest of Tier 1, then Tier 2

**[judgment → confirmed; one change: insert spark-partition-sizing after spark-shuffle in step 2]** The highest-value animations are skew, shuffle, watermarks, SCD2, the Kafka offset/rebalance flow, table-format commits and backfill replays.

Accuracy notes to place in step `notes`:
- AQE default-on since Spark 3.2.
- 10 MB broadcast threshold; ~8 GB broadcast hard cap.
- Kafka idempotent producer default since 3.0; KIP-848 GA in 4.0.
- Airflow 3.0 `catchup_by_default=False`.
- Iceberg v3 deletion vectors.
- Spark `dropDuplicatesWithinWatermark` since 3.5.

---

## 8. Sources consulted

Fetched directly:
- https://github.com/OBenner/data-engineering-interview-questions — a 2000+ question bank. Its sections (databases/DW, data formats, big-data frameworks, theory) served as the frequency taxonomy.

Read via search-result extracts (page content summarized by the search tool):
- https://www.datacamp.com/blog/top-21-data-engineering-interview-questions-and-answers — generic DE list: ETL, incremental loads, OLTP vs. OLAP.
- https://www.udacity.com/blog/data-engineer-interview-questions/ — SQL as the primary interview area across rounds.
- https://datavidhya.com/blog/data-engineering-interview-questions/ — Spark: narrow/wide, shuffle, skew, small files; streaming: watermarks, checkpointing.
- https://motherduck.com/blog/data-engineers-answer-10-top-reddit-questions/ — digest of top r/dataengineering questions (interviews, data quality). The fetch itself was blocked.
- https://www.techinterview.org/post/3233476149/why-your-spark-job-is-slow-interview/ — Spark slowness, AQE limits. Search extract only; host blocked.
- https://www.techinterview.org/post/3233476132/data-engineering-interviews-after-the-hadoop-era/ — post-Hadoop interview shift. Title only; fetch blocked.
- https://aws.github.io/aws-emr-best-practices/docs/bestpractices/Applications/Spark/data_skew — skew, salting, isolating hot keys.
- https://datadriven.io/spark-data-skew , https://datadriven.io/spark/joins — salting with explode, Spark UI heuristics, join "why" questions.
- https://prachub.com/resources/interview-questions-spark — Spark questions on plans, skew, caching, correctness.
- https://spark.apache.org/docs/latest/sql-performance-tuning — `shuffle.partitions`=200, AQE coalescing and skew join, broadcast threshold.
- https://dzone.com/articles/spark-coalesce-vs-repartition-performance — benchmark contradicting "coalesce always cheaper".
- https://community.databricks.com/t5/get-started-discussions/smaller-dataset-causing-oom-on-large-cluster/m-p/118130 — OOM from per-task memory and skew.
- https://dev.to/gowthampotureddi/kimball-dimensional-modeling-for-data-engineering-interviews-facts-dimensions-grain-scds-4o92 — grain, SCDs, conformed dims.
- https://datadriven.io/data-engineer-interview-prep/data-modeling-round — modeling round frequency claim (single vendor, unverified).
- https://www.tryexponent.com/courses/data-engineering/data-modeling-interviews/answer-data-modeling-questions — modeling answer framework, accumulating snapshots.
- https://www.glassdoor.com/Interview/Product-Sense-Data-Modeling-SQL-Python-Ownership-QTN_4013020.htm — Meta DE loop structure (plus related Glassdoor reviews).
- https://www.tryexponent.com/guides/meta-data-engineer-interview — Meta DE screen: 5 SQL + 5 Python.
- https://thedatasitter.substack.com/p/i-tried-zach-wilsons-cumulative-table — cumulative table design.
- https://simdangelo.github.io/simonedangelo-blog/Courses--and--Playlists/Data-Engineering-Bootcamp-(by-Zach-Morris-Wilson)/02.-Data-Modeling---Cumulative-Dimensions,-Struct-and-Array---Day-1-Lab — Zach Wilson bootcamp syllabus notes.
- https://datadriven.io/pipeline/idempotent , https://datadriven.io/pipeline/backfill — idempotency and backfill patterns; Reddit-cited backfill-under-stream question.
- https://dataford.io/questions/how-do-you-ensure-a-data-pipeline-is-idempotent-and-why-is-that-important-for-backfilling-data — idempotency as an interview question.
- https://dev.to/gowthampotureddi/data-pipeline-design-batch-vs-streaming-idempotency-backfills-4j5d — batch vs. streaming, idempotency, backfills.
- https://docs.confluent.io/kafka/design/delivery-semantics.html — delivery semantics, idempotent producer, transactions.
- https://docs.confluent.io/platform/current/clients/consumer.md — committed offset = next offset; at-least-once default.
- https://cwiki.apache.org/confluence/spaces/KAFKA/pages/217387038/KIP-848+The+Next+Generation+of+the+Consumer+Rebalance+Protocol — new rebalance protocol.
- https://oneuptime.com/blog/post/2026-07-22-kafka-rebalances-duplicate-processing/view — rebalance-induced duplicates.
- https://dev.to/gowthampotureddi/apache-kafka-interview-questions-for-data-engineers-topics-partitions-consumer-groups--2n3f — Kafka interview topics.
- https://datadriven.io/streaming-system-design-interview-questions.md — watermark tuning and side outputs (frequency stats unverified).
- https://dev.to/gowthampotureddi/apache-flink-for-data-engineering-interviews-streaming-watermarks-state-exactly-once-40mn — Flink watermarks, state, EOS.
- https://www.educative.io/blog/data-engineer-system-design-interview-questions — DE system design prompts.
- https://prachub.com/resources/airflow-interview-questions-for-data-engineers-dags-scheduling-backfills-and-failures — logical date, catchup vs. backfill.
- https://www.datacamp.com/blog/top-airflow-interview-questions — Airflow question set (XCom, sensors).
- https://parquet.apache.org/docs/file-format/_print — row groups, column chunks, pages, statistics.
- https://datafusion.apache.org/blog/2025/03/20/parquet-pruning/ — row-group/page pruning mechanics.
- https://parquet.apache.org/docs/file-format/pageindex/ — ColumnIndex/OffsetIndex.
- https://www.datacamp.com/blog/iceberg-vs-delta-lake — snapshot vs. transaction-log comparison.
- https://www.databricks.com/blog/open-table-formats — table format overview (vendor).
- https://datadriven.io/iceberg-vs-delta-lake — rule of thumb; Iceberg v3 / Delta 4.x caveat; over-partitioning warning.
- https://docs.cloudera.com/runtime/7.3.3/iceberg-how-to/topics/iceberg-partitioning.html — hidden partitioning, partition evolution.
- https://vldb.org/pvldb/vol17/p4159-okolnychyi.pdf — Iceberg row-level ops: CoW vs. MoR (VLDB 2024).
- https://www.infoq.com/podcasts/change-data-capture-debezium — log- vs. query-based CDC trade-offs.
- https://developer.aiven.io/developer/cdc-multiple-postgresql-tables-logical-decoding — outbox + logical decoding.
- https://en.wikipedia.org/wiki/Early-arriving_fact — late-arriving dimension definition.
- https://docs.microsoft.com/en-us/archive/blogs/sqlcat/assigning-surrogate-keys-to-early-arriving-facts-using-integration-services — inferred-member pattern.
- https://www.oreilly.com/library/view/fundamentals-of-data/9781098108298/ — FoDE structure (lifecycle, storage, ingestion, etc.).
- https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/ch10.html — DDIA 1st ed. batch/stream chapters. The 2nd ed. (2026) renumbers them: batch is Ch.11, and streaming is likely Ch.12 (inferred from a cross-reference; full TOC not found).
- https://dzone.com/articles/modern-data-stack-is-overrated — MDS-overrated opinion (fluff list).
- https://www.thoughtworks.com/en-au/insights/blog/data-strategy/the-state-of-data-mesh-in-2026-from-hype-to-hard-won-maturity — data mesh post-hype; contracts survive.
- https://dev.to/datadriven/data-engineers-dont-need-dsa-so-why-do-interviews-still-test-it-bof — SQL prevalence claim (unverified); modeling often skipped.

Not reachable in this session:
- reddit.com — fetch blocked.
- motherduck.com and techinterview.org — host not allowlisted.
- The shared WebSearch budget ran out after about 20 queries, so planned searches on Structured Streaming watermark semantics, WAP/dbt tests and liquid clustering were not run. Those entries rely on expert knowledge [J] plus official-doc facts listed in the accuracy notes.
