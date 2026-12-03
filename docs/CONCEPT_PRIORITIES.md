> **SUPERSEDED (2026-12-03).** The final per-domain concept lists are in `docs/curriculum/<domain>.final.md` (one idea per concept, every concept animated, no concept cap, basics included). This file is kept only as research background; its tiers, lesson sizes and `softTarget` guidance no longer apply.

# Concept priorities — what to author (and what not to)

Read this before picking concepts to author or batch. It is a **curated** shortlist per domain, built from forum, blog and interview-report research plus expert judgment (Nov 2026). Its job is to keep the library deep where interviews are deep and stop it from filling up with syllabus fluff.

Full per-domain research (every concept with evidence, interviewer probes, misconceptions, animation angle, prerequisites, question seeds, sources) lives in `docs/research/<domain>.md`. This file is the merged decision layer on top of it: tiers, lesson sizing, cross-domain ownership, authoring order.

> **Evidence caveat.** The research agents could not open most forum pages from the sandbox (Reddit, Blind, LeetCode, interviewing.io, most vendor docs were blocked) and shared a limited web-search budget. Most evidence is search-result snippets, open GitHub question banks, book tables of contents and official specs, plus expert judgment. Each research file tags claims as *source-backed* or *judgment*. Tier 1 membership is the most reliable part; order inside a tier is mostly judgment. Facts flagged "verify" in the research files must be checked against primary docs before they go into a lesson (see [Facts to verify](#facts-to-verify)).

> **Audience review (2026-11-28).** Every `[judgment]` ranking was re-reviewed for the target audience: engineers interviewing for **20–50 LPA roles** (roughly 2–8 years, SDE-2/senior at product companies, good startups, senior roles at service companies), not top-0.1% staff or research loops. The goal is a library that lets a learner walk into most interviews calm and answer a considerable share of the questions. Concepts only staff/research loops probe were demoted or moved to Skip; essentials that were missing were added. Each research file now opens with a *Review* section listing what changed, and each judgment tag reads `[judgment → confirmed]` or `[judgment → revised: …]`. Tier 1 stays at ~20–25 per domain.

---

## 1. Rules that came out of the research

These recur across every domain. Apply them when deciding whether, and how big, a lesson should be.

1. **Mechanism over catalogue.** Interviewers probe *how and why it behaves*, not lists of features. One lesson per mechanism (IAM policy evaluation, the Spark shuffle, the KV cache), never one per product/service/API.
2. **Teach the failure.** The highest-signal topics are where candidates get burned: `NOT IN` with a NULL, a `WHERE` that turns a LEFT JOIN into an inner join, cache/DB races, Kafka rebalances re-delivering, data leakage. Every lesson should show the wrong mental model breaking on screen.
3. **Trade-offs, not reflexes.** "Add a cache / a queue / a shard" without the cost side is a named red flag (system design, AWS, DE). Every lesson that introduces a tool also shows what it costs.
4. **Problems are examples, not concepts.** LeetCode problems, system-design case studies and SQL puzzles go *inside* pattern lessons as worked examples, or become `*.q.*` question items. They are never standalone concepts.
5. **Version-stamp everything that moves** (Python 3.13/3.14 free-threading, Postgres 16–18, Spark 3.5/4.0, Kafka 4.0 without ZooKeeper, Airflow 3, AWS changes since 2020, LLM techniques since 2024).
6. **Size the lesson to the idea** (CLAUDE.md: never shorten a lesson to save effort, but don't pad either). Use these sizes:

| Size | Length | When |
|---|---|---|
| **Flagship** | 12–20+ min, 6–8 chapters | Rich internal state that changes over time; top interview signal. |
| **Standard** | 5–10 min, 4–6 chapters | One mechanism, with a misconception to break. |
| **Short** | 3–5 min, 3–4 chapters | A gotcha or a single mechanism step (e.g. late-binding closures). |
| **Question-only** | no animation | Decision tables, definitions, trade-off comparisons, recall facts. Author as `*.q.*` items. |

A concept is **animation-worthy** when there is state that changes over time (pointers, pages, offsets, tokens, packets, versions) or a geometry/structure that is easier to see than to read. Comparisons ("X vs Y vs Z") with no moving parts are usually question-only, or a single summary step inside a related lesson.

---

## 2. Cross-domain ownership

Several concepts surfaced in 2–4 domains. Each gets **one owner**; other domains link to it as a prerequisite and must not create a duplicate concept. Domain-specific *angles* are fine as question items or as a chapter in their own lesson.

| Topic | Owner (create this) | Do **not** create | Others link / add an angle via |
|---|---|---|---|
| ACID, isolation levels & anomalies | `sql.acid-transactions`, `sql.isolation-levels` | `cs.acid-transactions`, `cs.isolation-levels-anomalies` | `sd.consistency-models` links |
| MVCC | `sql.mvcc` (Postgres xmin/xmax vs InnoDB undo) | `cs.mvcc` | — |
| Write-ahead logging | `sql.wal-and-durability` (promote to Tier 1) | `cs.write-ahead-logging` | `cs.aries-recovery` stays Tier 3 |
| B-tree vs LSM storage engines | `cs.b-tree-vs-lsm-tree` | `sd.storage-engines-lsm-vs-btree` | `sql.b-tree-index` stays (concrete index lookup) |
| Buffer pool & pages | `sql.pages-and-buffer-pool` | `cs.buffer-pool-and-query-execution` | `sql.query-execution` |
| Normalization | `sql.normalization-and-keys` | `cs.normalization`, `de.normalization-vs-denormalization` | `de.dimensional-modeling` chapter on denormalising |
| Columnar vs row storage | `de.columnar-storage-parquet` | `sql.columnar-vs-row-storage` | `aws.redshift-architecture` |
| GIL / CPython memory model | `py.gil`, `py.python-memory-model-refcount-gc` (exist) | `cs.gil`, `cs.python-memory-model-refcount-gc` | `cs.garbage-collection` (general GC) links |
| Race conditions, locks | `cs.race-conditions-critical-sections`, `cs.mutex-semaphore-condvar` | — | `py.thread-safety-and-race-conditions` = Python-specific Short lesson |
| Deadlock | `cs.deadlock` | — | `sql.deadlocks` → question item `sql.q.*` |
| Delivery semantics & idempotency | `sd.idempotency-and-delivery-semantics` (general) | — | `de.delivery-semantics` scoped to Kafka/Flink exactly-once transactions; `aws.sqs-delivery-semantics` scoped to visibility timeout/FIFO |
| Change data capture | `de.change-data-capture` | `sd.change-data-capture` | `sd.transactional-outbox` links |
| Stream windows & watermarks | `de.event-time-and-watermarks`, `de.stream-windowing` | `sd.stream-processing-and-windowing` | — |
| CDN & anycast | `sd.cdn` | `cs.cdn-and-anycast`, `sd.dns-and-anycast` | `cs.dns-resolution` chapter; `aws.cloudfront-caching` service-specific |
| Queues vs logs | `sd.message-queues-vs-logs` | — | `aws.messaging-choice` → question item; `de.kafka-fundamentals` |
| Sharding / partition keys | `sd.sharding` | — | `aws.dynamodb-partitions-and-keys`, `de.partitioning-and-pruning` (different meaning: file layout) |
| Estimation | `sd.back-of-envelope-estimation` | — | `think.fermi-estimate`, `think.estimate-to-decide` are drills |
| Interview framework for design rounds | `sd.interview-delivery-framework` | — | `think.scope-requirements` links |
| Cross-entropy, KL | `ml.cross-entropy-loss`, `ml.entropy-and-kl-divergence` | — | `genai.next-token-pretraining`, `genai.rlhf`, `genai.dpo` prerequisites |
| Backprop | `ml.backpropagation` | — | all `genai.*` training lessons |
| A/B testing | `ml.ab-testing` | — | `think.metric-drop-diagnosis`, `think.choose-metrics` |
| LRU cache | `dsa.lru-cache` (implementation, Tier 1) | — | `sd.caching-strategies` (eviction as policy) |
| Sessions, JWT, OAuth, cookies | `sd.auth-sessions-jwt-oauth` | `cs.*` auth concepts | `cs.http-semantics-caching` covers headers only |
| Thread pools / concurrency models | `cs.thread-pools-and-concurrency-models` | — | `py.threads-vs-processes-vs-asyncio` links |
| RNN / LSTM | `ml.rnn-lstm-basics` | `genai.*` RNN lesson | `genai.transformer-block` links as prerequisite |
| Garbage collection (general) | `cs.garbage-collection` | — | must link `py.python-memory-model-refcount-gc`, not duplicate |
| Columnar storage (AWS angle) | `de.columnar-storage-parquet` | — | `aws.redshift-architecture` links, does not re-teach |

None of the proposed IDs (other than the five existing Python ones) is in `content/ids.json` yet, so this de-duplication costs nothing now. It gets expensive once IDs are published, because IDs are permanent.

---

## 3. Per-domain shortlists

Each domain below lists its **Tier 1** (must-have; author these first), the **flagship animations** to invest in, what should be **question-only**, and the **headline skips**. Tier 2/3 and full details are in `docs/research/<domain>.md`. The research deliberately targets ~50–60 concepts per domain, far below the `softTarget` values in `domain.json` (300–500). Treat those targets as ceilings for questions + concepts combined, not goals.

### Python (`py.`) — research: `docs/research/python.md`
**Basics (author before Tier 1; beginner track, Short–Standard lessons).** The owner's rule: a newcomer must be able to start here. Each is plain, example-first and free of trivia. Order: variables-and-values · numbers-and-strings · lists-and-tuples · dicts-and-sets · conditions-and-loops · functions-basics · classes-and-objects-basics · errors-and-exceptions-basics · modules-and-imports. Tier 1 concepts then build on these via `prerequisites`.

**Signal.** The top senior question is now *choosing* a concurrency model (threads vs processes vs asyncio, and what free-threading changes), asked as a trade-off. Names/mutability/copy semantics are the most common screen. Gotchas (mutable defaults, late binding, `is` vs `==`) are frequent but low signal, so teach the mechanism briefly.

**Tier 1 (24):** names-objects-and-binding ✅ · mutability-and-immutability ✅ · call-by-sharing ✅ · identity-vs-equality · shallow-vs-deep-copy ✅ · mutable-default-args ✅ · scope-legb-and-closures · late-binding-closures ✅ · decorators-and-closures ✅ · functions-are-objects · generators-and-iteration-protocol ✅ · dunder-methods-data-model · classes-instances-and-new-vs-init · list-internals-and-complexity · hashing-and-dict-internals · attribute-lookup-and-descriptors · mro-and-super · context-managers ✅ · exceptions-and-exception-groups · gil ✅ · thread-safety-and-race-conditions · threads-vs-processes-vs-asyncio · asyncio-event-loop ✅ · python-memory-model-refcount-gc ✅  (✅ = exists)

**Review changes.** Promoted from Tier 2: `classes-instances-and-new-vs-init` (class vs instance attributes, classmethod/staticmethod — asked in nearly every round), `list-internals-and-complexity` (collection Big-O is a top screen), `thread-safety-and-race-conditions` (Short; the standard GIL follow-up). Demoted: `comprehensions-and-generator-expressions` → Tier 2 (becomes a chapter of the generators lesson), `async-generators-and-async-iteration` → Tier 3.

**Flagships:** `py.hashing-and-dict-internals` (front-load the `__hash__`/`__eq__` contract, then probing, compact dict layout, resize) · `py.mro-and-super` (C3 linearisation built step by step) · `py.asyncio-event-loop` (ready queue, selector, task stepping on await) · `py.threads-vs-processes-vs-asyncio` (same workload under each model, GIL and free-threaded 3.13t/3.14t).

`py.attribute-lookup-and-descriptors` is no longer a flagship: Standard size, covering lookup order, `@property`, method binding and static/classmethod, with the full descriptor protocol as a closing chapter.

**Short / question-only:** identity-vs-equality, late-binding-closures, thread-safety-and-race-conditions, mutable-default-args-style gotchas (Short); comprehensions (chapter + questions); truthiness, packaging/venvs, dataclasses vs namedtuple (question-only).

**Skip:** "features of Python" definitions, PEP 8, Python 2 vs 3, `lambda` or `*args` as standalone lessons, bytecode opcode tours, deep metaclass tricks (Tier 3 `py.metaclasses`; teach `__init_subclass__`), ORM/pydantic descriptor internals, async generators as a standalone lesson, wtfpython curiosities.

### SQL (`sql.`) — research: `docs/research/sql.md`
**Signal.** Analyst/DE interviews hit a small core: joins and anti-joins, GROUP BY/HAVING, window functions, top-N per group, gaps-and-islands, NULL logic and logical clause order. Candidates fail on *semantics*, not syntax. Backend interviews add index column order, "why isn't my index used", EXPLAIN, isolation anomalies, MVCC and row locking. The reference engine is Postgres 16–18, with MySQL 8.x differences noted.

**Tier 1 (25):** logical-query-order · null-three-valued-logic · join-semantics · join-fan-out · semi-and-anti-joins · group-by-aggregation · window-functions · ranking-functions · window-frames · lag-lead · gaps-and-islands · subqueries-and-ctes · b-tree-index · composite-index-order · sargability · covering-index-only-scan · scan-types-selectivity · join-algorithms · explain-analyze · acid-transactions · isolation-levels · mvcc · lost-update-and-row-locking · normalization-and-keys · wal-and-durability

**Review changes.** Promoted: `normalization-and-keys` (schema design comes up in almost every round; teach up to 3NF only), `wal-and-durability` (per §2, Standard size), `views-and-materialized-views` Tier 3 → Tier 2. Demoted: `query-execution` → Tier 2 (its iterator/blocking-node ideas become chapters of `join-algorithms` and `explain-analyze`); `lateral-joins`, `sort-hash-memory`, `partial-expression-indexes` → Tier 3. `covering-index-only-scan` keeps visibility-map mechanics high level.

**Flagships:** `sql.logical-query-order` (rows flowing FROM→WHERE→GROUP→HAVING→SELECT→ORDER) · `sql.window-frames` (frame sliding per row; the default RANGE frame with ties) · `sql.b-tree-index` → `composite-index-order` → `sargability` as a chain on one index · `sql.join-algorithms` (nested loop/hash/merge on the same tables) · `sql.mvcc` + `sql.isolation-levels` (two transactions, tuple versions, snapshots, anomalies appearing).

**Question-only:** set operations, constraints, upsert syntax, DELETE vs TRUNCATE, CHAR vs VARCHAR, `sql.deadlocks` (per §2), MySQL-vs-Postgres differences. Do not create `sql.columnar-vs-row-storage` (still listed in the research Tier 3; owned by `de.` per §2).

**Skip:** 4NF/5NF recitation, cursors/triggers/stored-procedure syntax, RIGHT/NATURAL JOIN as concepts, "COUNT(1) is faster" (make it a misconception question), vendor date-function catalogues, optimizer hint syntax, generic SQL vs NoSQL.

### Machine Learning (`ml.`) — research: `docs/research/ml.md`
**Signal.** Every question bank converges on bias-variance, regularisation, validation, classification metrics and thresholds, class imbalance, linear/logistic regression, trees → RF → GBDT, gradient descent and leakage. Stats (p-values, CLT, A/B tests) lives here because there is no stats domain. Deep-learning basics stay small; LLM topics belong to `genai.`.

**Tier 1 (22):** bias-variance-tradeoff · cross-validation · data-leakage · gradient-descent · linear-regression · logistic-regression · cross-entropy-loss · l1-l2-regularization · precision-recall-f1 · roc-and-pr-curves · class-imbalance · regression-metrics · decision-trees · random-forest · gradient-boosting · feature-scaling · categorical-encoding · backpropagation · k-means · pca · hypothesis-testing · bayes-theorem

**Review changes.** Demoted: `mle-and-map` → Tier 2 (derivation-heavy; the MLE ⇔ cross-entropy link becomes a chapter of `ml.cross-entropy-loss`), `loss-function-zoo` and `curse-of-dimensionality` → Tier 3 (chapters of other lessons). Added to Tier 2: `ml.cnn-basics` (convolution, pooling, transfer learning — a staple of DS/MLE breadth rounds) and `ml.rnn-lstm-basics` (Short, ends on why transformers replaced RNNs). `ml.xgboost-internals` stays Tier 2, tuning first, Taylor derivation optional.

**Flagships:** `ml.roc-and-pr-curves` (threshold sweep moving the confusion matrix and tracing both curves) · `ml.gradient-boosting` (each tree fitting the residuals) · `ml.l1-l2-regularization` (diamond vs circle constraint meeting loss contours) · `ml.decision-trees` (impurity-driven splits partitioning the plane) · `ml.gradient-descent` (loss surface, learning rate too small/too big) · `ml.data-leakage` (a pipeline where the scaler sees test data) · `ml.k-means`, `ml.pca`.

**Question-only / Short:** regression-metrics, bayes-theorem (a Short base-rate lesson is worthwhile), feature-scaling, categorical-encoding, ridge vs lasso vs elastic net, Gini vs entropy.

**Skip:** "AI vs ML vs DL" definitions, algorithm-zoo memorisation (Apriori, ID3 vs C4.5 history), sklearn argument trivia, VC dimension/PAC proofs, SVM dual derivation, SMOTE as its own lesson, feature-selection catalogues (question-only), CRISP-DM, classical NLP, RL, MLOps tooling.

### Data Engineering (`de.`) — research: `docs/research/data-engineering.md`
**Signal.** Loops run SQL → Python → data modelling → pipeline design → Spark internals. What separates candidates is idempotency and backfills, incremental loads, grain and Type 2 SCDs, Spark shuffle, skew and join strategy, Kafka offsets and delivery guarantees, and event time and watermarks. Tool-of-the-month knowledge is explicitly called low-value.

**Tier 1:** idempotency-and-backfills · incremental-loads · etl-vs-elt · batch-vs-streaming · columnar-storage-parquet · partitioning-and-pruning · small-files-problem · open-table-formats · warehouse-lake-lakehouse · spark-execution-model · spark-shuffle · spark-join-strategies · data-skew · kafka-fundamentals · delivery-semantics · event-time-and-watermarks · stream-windowing · dimensional-modeling · slowly-changing-dimensions · change-data-capture · orchestration-dags · data-quality · spark-partition-sizing  (23)

**Review changes.** Promoted: `spark-partition-sizing` Tier 2 → Tier 1 (repartition vs coalesce, partition and output-file counts are very common PySpark questions; Standard size, author after `spark-shuffle`), `spark-caching` Tier 3 → Tier 2 as question-only (cache vs persist). Demoted: `data-layout-clustering` (Z-order, liquid clustering) → Tier 3, Databricks-specific. `etl-vs-elt` and `warehouse-lake-lakehouse` stay Tier 1 but as text + questions.

**Flagships:** `de.spark-shuffle` (map-side write, exchange across executors, reduce-side fetch) · `de.data-skew` (one straggler task; salting redistributes) · `de.spark-join-strategies` (broadcast vs sort-merge on the same tables) · `de.event-time-and-watermarks` (out-of-order events, watermark advancing, late data dropped or routed) · `de.kafka-fundamentals` (partitions, consumer group rebalance, committed offsets) · `de.slowly-changing-dimensions` (Type 2 rows versioning over time) · `de.open-table-formats` (snapshot metadata tree, atomic commit) · `de.idempotency-and-backfills` (re-running a partition: overwrite vs append duplicates).

**Question-only:** etl-vs-elt, warehouse-lake-lakehouse, batch-vs-streaming (decision framing), medallion layering, file-format trade-offs.

**Skip:** data mesh, modern-data-stack vendor landscapes, Airflow operator catalogues and CLI flags, Hadoop/YARN/Hive internals (one "post-Hadoop" recall card), RDD API minutiae, exhaustive Spark config lists (teach ~5 knobs in context), Hudi deep dive, SCD Types 4–7, reverse ETL / "AI-ready data" buzzwords.

### AWS (`aws.`) — research: `docs/research/aws.md`
**Signal.** Organise by mechanism, not by service. Practitioners get burned by IAM confusion, VPC routing and NAT costs, cross-AZ data transfer, DynamoDB hot partitions and Lambda concurrency. SAA-C03 domain weights were used as a frequency proxy. Dated changes matter (S3 strong consistency Dec 2020, public IPv4 charge 2024, Lambda INIT billing Aug 2025).

**Tier 1 (21):** iam-roles-and-sts · iam-policy-evaluation · vpc-packet-path · security-groups-vs-nacls · vpc-endpoints-privatelink · data-transfer-costs · regions-azs-failure-domains · elb-alb-vs-nlb · ec2-auto-scaling · compute-choice · s3-data-model-consistency · s3-security-access-control · lambda-execution-model · lambda-concurrency-scaling · dynamodb-partitions-and-keys · dynamodb-secondary-indexes · dynamodb-access-pattern-modeling · sqs-delivery-semantics · rds-ha-and-read-replicas · disaster-recovery-strategies · cloudfront-caching

**Review changes.** Promoted: `compute-choice` (EC2 vs ECS vs Fargate vs EKS vs Lambda is asked in nearly every interview; includes an ECS/EKS basics chapter so no separate container lesson), `disaster-recovery-strategies` (RTO/RPO and the four DR patterns). Demoted to Tier 2: `aurora-storage-architecture` (quorum internals are a senior DB deep dive; "Aurora vs RDS" becomes a chapter of `rds-ha-and-read-replicas`), `s3-storage-classes-lifecycle` and `messaging-choice` (both question-only).

**Flagships:** `aws.iam-policy-evaluation` (explicit deny → SCP/RCP → resource/identity → boundary → session, as a flowchart a request walks) · `aws.vpc-packet-path` (packet through route tables, IGW, NAT, endpoints) · `aws.security-groups-vs-nacls` (stateful vs stateless on the return packet) · `aws.dynamodb-partitions-and-keys` (hash → partition, hot key throttling, split) · `aws.lambda-execution-model` (init/invoke/freeze, cold vs warm) · `aws.sqs-delivery-semantics` (visibility timeout expiring → redelivery → DLQ). (Aurora's 6-copy quorum is no longer a flagship; Tier 2.)

**Question-only:** s3-storage-classes-lifecycle (a table), messaging-choice (per §2), well-architected trade-offs, ec2-purchase-options, Glue vs EMR.

**Skip:** one lesson per service (~240), Snowball variants, deprecated services (OpsWorks, CodeCommit, Cloud9), Classic LB, AI-API catalogue services, instance-letter mnemonics, exact prices/limits as recall targets, support-plan tiers, IaC syntax.

### System Design (`sd.`) — research: `docs/research/system-design.md`
**Signal.** Interviewers evaluate requirement scoping, justified trade-offs and depth on 1–2 components, not breadth or buzzwords. The "patterns" framing (scaling reads, scaling writes, real-time updates, contention, long-running work, large blobs) is the highest-leverage organising idea. **Case studies are questions, not concepts**: memorised full designs are penalised when requirements change.

**Tier 1 (25):** interview-delivery-framework · back-of-envelope-estimation · stateless-services-horizontal-scaling · load-balancing · caching-strategies · cache-invalidation · cache-stampede-and-hot-keys · cdn · choosing-a-datastore · replication · sharding · consistent-hashing · cap-and-pacelc · consistency-models · message-queues-vs-logs · idempotency-and-delivery-semantics · transactional-outbox · rate-limiting · realtime-updates · api-design · contention-and-locking · async-job-processing · timeouts-retries-circuit-breakers · feed-fanout · saga-pattern

**Review changes.** Promoted: `saga-pattern` (saga and compensation come up constantly in microservice and payment designs). New in Tier 2: `sd.auth-sessions-jwt-oauth` (session vs JWT, OAuth flow — routine and previously missing), `sd.monolith-vs-microservices` (near-universal discussion; teaches the cost side). Demoted: `blob-storage-and-uploads` → Tier 2; `clocks-and-ordering`, `multi-region-architecture` → Tier 3; `top-k-heavy-hitters`, `notification-delivery` → question items. Merged: leader election into `raft-consensus`/`contention-and-locking`, backpressure into `timeouts-retries-circuit-breakers`/`async-job-processing`. Removed as `sd.` concepts (§2 owners elsewhere): storage engines, CDC, stream windowing, DNS/anycast — case-study rows that mention them link to the owners. `raft-consensus` stays Tier 2 at intuition level (election, majority commit, stale leader).

**Flagships:** `sd.consistent-hashing` (keys moving when a node joins, virtual nodes evening the load) · `sd.cache-invalidation` (interleaved read/write race leaving a stale cache) · `sd.cache-stampede-and-hot-keys` (TTL expiry → herd → request coalescing) · `sd.replication` (replication lag → read-your-writes violation) · `sd.transactional-outbox` (dual-write failure, then the outbox fix) · `sd.rate-limiting` (token bucket vs sliding window counters) · `sd.contention-and-locking` (lock lease expiring mid-work, fencing tokens) · `sd.feed-fanout` (write vs read fan-out, celebrity hybrid) · Tier 2 `sd.raft-consensus` (election + log replication).

**Question-only:** cap-and-pacelc (a misconception-correcting Short at most), api-design, choosing-a-datastore (decision table), interview-delivery-framework (drill). **Case studies** → `sd.q.design-*`, in frequency order: news feed, chat, URL shortener, rate limiter, ticket booking, then notification system, typeahead, web crawler, ride-hailing/proximity, file sync, video streaming, top-k. Each lists the concepts it exercises in the research file.

**Skip:** reciting CAP unprompted, vendor name-dropping, microservices/Kubernetes by default, precise estimation arithmetic, Lambda vs Kappa, Hadoop internals, OSI recitation, Paxos/BFT/blockchain, Spanner TrueTime, distributed file-system (GFS/HDFS) internals, REST vs GraphQL holy wars, one concept per NoSQL product, OOD/SOLID (low-level design is out of scope for `sd.`; see §5).

### Generative AI (`genai.`) — research: `docs/research/genai.md`
**Signal.** There are two interview tracks. Lab/research loops have candidates hand-code attention, often with a KV cache and GQA, and probe inference maths. Applied AI-engineer loops centre on designing a RAG or agent system and **defending its evaluation**, which one 2026 guide calls the round people fail. Fast-moving facts carry dates in the research file.

**Tier 1 (25):** tokenization-bpe · scaled-dot-product-attention · causal-mask-and-autoregression · multi-head-attention · transformer-block · positional-encoding-rope · next-token-pretraining · decoding-and-sampling · kv-cache · quantization · sft-instruction-tuning · lora-qlora · rlhf · in-context-learning-and-prompting · catastrophic-forgetting-and-finetune-decisions · structured-output · embeddings-semantic-similarity · chunking-strategies · rag-pipeline · hybrid-search-and-reranking · vector-index-hnsw · llm-evaluation · hallucination · tool-calling-and-agents · prompt-injection

**Review changes.** Re-weighted toward the applied AI-engineer track. Promoted from Tier 2: `in-context-learning-and-prompting`, `structured-output` (JSON/schema output), `catastrophic-forgetting-and-finetune-decisions` (the "prompt vs RAG vs fine-tune" question), `chunking-strategies` (the first thing probed in a RAG design). Demoted to Tier 2: `scaling-laws`, `dpo` (the DPO-vs-PPO comparison lives in `genai.rlhf` + a question), `token-embeddings-and-unembedding`, `gqa-mqa` (a chapter of `kv-cache`), `prefill-vs-decode` (TTFT/TPOT vocabulary goes in `genai.inference-metrics-and-cost`). Flash-attention and paged-attention stay Tier 2 at intuition level; `contrastive-embedding-training`, `distributed-training-parallelism`, `reasoning-models-and-test-time-compute` are Tier 2 but authored last.

**Flagships:** `genai.scaled-dot-product-attention` + `genai.causal-mask-and-autoregression` (QKᵀ filling, scaling, mask, softmax, weighted V) · `genai.kv-cache` (cache growing per token; memory maths) · `genai.positional-encoding-rope` (vectors rotating by position; relative angle preserved) · `genai.tokenization-bpe` (merges learned on a toy corpus) · `genai.vector-index-hnsw` (greedy descent through layers) · `genai.lora-qlora` (low-rank update beside a frozen W) · Tier 2: `paged-attention`, `speculative-decoding`, `continuous-batching`, `flash-attention` (tiling), `mixture-of-experts` (routing).

**Text + questions (no long animation):** llm-evaluation, hallucination, prompt-injection, sft-instruction-tuning, in-context-learning-and-prompting, structured-output, catastrophic-forgetting-and-finetune-decisions; Tier 2 scaling-laws and dpo (the maths is text).

**Skip:** LangChain/LlamaIndex/CrewAI APIs, vector-DB vendor comparisons, leaderboard numbers, model parameter counts and release dates, prompt-tip lists, every PEFT variant, every RoPE-scaling variant as its own concept, BLEU/ROUGE deep dives, AGI/emergence debates, "multi-agent swarm" as a default, GGUF quant names.

### Core CS (`cs.`) — research: `docs/research/core-cs.md`
**Signal.** It depends on the company. Indian product companies and campus loops ask OS, DBMS and networks directly. US big-tech loops reach them through concurrency, "what happens when you type a URL" and database follow-ups. Keep it about 50 concepts, not 300.

**Tier 1 (after §2 de-duplication, 24):** process-vs-thread · context-switch · user-kernel-mode-syscalls · cpu-scheduling · memory-layout-stack-heap · virtual-memory-paging · tlb · page-faults-demand-paging · fork-exec-copy-on-write · race-conditions-critical-sections · mutex-semaphore-condvar · deadlock · cpu-cache-hierarchy · network-layers-model · tcp-vs-udp · tcp-handshake-and-teardown · tcp-reliability-flow-control · tcp-congestion-control · dns-resolution · http-semantics-caching · http-1-2-3 · tls-handshake · what-happens-when-url (capstone hub) · b-tree-vs-lsm-tree

**Review changes.** Promoted: `memory-layout-stack-heap` (stack vs heap, stack overflow — near-universal), `http-semantics-caching` (PUT vs POST, idempotency, status codes, 304/ETag). New in Tier 2: `cs.thread-pools-and-concurrency-models` (pool sizing, bounded queues, CPU- vs I/O-bound). Demoted: `atomics-cas-memory-ordering` → Tier 2, scoped to CAS, `volatile` and check-then-act (memory ordering is staff/HFT depth); `two-phase-locking`, `spinlock-mutex-futex`, `sockets-and-ports`, `compilation-interpretation-jit` → Tier 3; huge pages merged into `tlb`. Trim notes: congestion control gets one short CUBIC/BBR chapter; the cache lesson covers locality only (MESI lives in Tier 2 false sharing). The research file's §3b lists the seven `cs.` IDs that §2 forbids creating.

**Flagships:** `cs.virtual-memory-paging` + `cs.tlb` (address split, multi-level page walk, TLB hit/miss) · `cs.tcp-congestion-control` (cwnd slow start, AIMD sawtooth, loss) · `cs.tcp-handshake-and-teardown` (state machine incl. TIME_WAIT) · `cs.deadlock` (cycle forming in a wait-for graph; lock ordering breaks it) · `cs.fork-exec-copy-on-write` (shared pages, write fault, copy) · `cs.what-happens-when-url` (capstone that links DNS → TCP → TLS → HTTP → CDN) · Tier 2 `cs.false-sharing-cache-coherence` (a cache line bouncing between cores).

**Question-only:** network-layers-model, tcp-vs-udp, endianness, IPC mechanisms overview.

**Skip:** Banker's-algorithm arithmetic, Gantt-chart waiting-time sums, disk-arm scheduling, x86 segmentation, Peterson/Bakery in depth, memory-ordering models, SIMD/vectorization, IPv6 deep dives, OSI session/presentation trivia, classful IP, CRC/Hamming computation, RAID memorisation, LL/LR parse tables, exact nanosecond latency tables.

### DSA (`dsa.`) — research: `docs/research/dsa.md`
**Signal.** Trees, DP, graphs and hashing cover the most curated-list problems. Candidates struggle most with DP, binary-search boundaries and when to shrink a sliding window. Every pattern is animation-worthy (pointers, windows, tables). The lesson should step 2–3 canonical problems on real data, not cover many problems shallowly.

**Tier 1:** big-o-analysis · hash-map-patterns · two-pointers · sliding-window · prefix-sums · binary-search · binary-search-on-answer · stack · monotonic-stack · linked-list-techniques · fast-slow-pointers · recursion · tree-dfs · tree-bfs · bst · heap-top-k · graph-bfs · graph-dfs · topological-sort · backtracking · dp-fundamentals · dp-knapsack · dp-two-sequences · intervals · lru-cache  (25)

**Review changes.** Promoted: `lru-cache` Tier 2 → Tier 1 (very common at SDE-2; the only design-a-data-structure lesson). Demoted: `graph-modeling` → Tier 3 (Word Ladder already sits in `graph-bfs`). Moved to Skip: `dp-bitmask`, `dp-intervals`, `bridges-articulation`, `eulerian-path`. No essentials were missing; Insert-Delete-GetRandom O(1), Min Stack, Time-Based KV Store and Kadane variants become `dsa.q.*` items.

**Prerequisite order fix.** The ROADMAP's planned-first lessons (two pointers, sliding window, binary search on answer, BFS/DFS, heaps) depend on `dsa.big-o-analysis`, `dsa.hash-map-patterns`, `dsa.binary-search`, `dsa.recursion` and `dsa.tree-bfs`. Author those first, at Standard size. Full 42-step learning order: research file §4.

**Flagships:** `dsa.sliding-window` (expand/shrink with the invariant shown) · `dsa.binary-search` (loop invariant and boundary variants, `lo/hi` convergence) · `dsa.dp-fundamentals` (recursion tree → memo → table fill order) · `dsa.monotonic-stack` · `dsa.graph-bfs` (frontier layers) · `dsa.topological-sort` (Kahn's in-degree queue) · `dsa.backtracking` (decision tree with pruning) · `dsa.heap-top-k` (sift up/down).

**Skip:** red-black/AVL/B-tree implementations, max-flow, skip lists/splay/treaps, suffix structures, Aho-Corasick/Manacher, HLD/LCA/Mo's, computational geometry, game theory, bitmask DP, interval DP, bridges/articulation points, Eulerian paths, sorting-algorithm zoos, individual LeetCode problems as concepts. Segment/Fenwick trees stay Tier 3.

### Think Like a Candidate (`think.`) — research: `docs/research/thinking.md`
**Signal.** The failures interviewers cite most are process failures: solving before clarifying, going silent or giving half-thoughts, no trade-offs, reciting templates, vague "we" stories with no numbers. interviewing.io's large dataset finds communication the *least* predictive scored skill on its own. Teach communication as making problem-solving visible, not as performance.

**Tier 1 (21):** clarify-before-solving · state-assumptions · think-aloud-coding · baseline-then-optimize · verify-your-own-code · recover-when-stuck · use-hints-well · handle-i-dont-know · discuss-tradeoffs · scope-requirements · estimate-to-decide · star-story-structure · story-bank · survive-follow-ups · failure-story · disagreement-story · explain-simply · answer-first · tell-me-about-yourself · manage-nerves-and-reset · salary-negotiation-and-hr-round

**Review changes.** Added: `manage-nerves-and-reset` (a procedural routine — pause, restate when you blank, one-line recovery after a bad answer, reset between rounds — not body-language tips), `salary-negotiation-and-hr-round` (CTC structure: fixed/variable/ESOP/in-hand, expected-CTC range, notice period, "why are you leaving", counter-offers; India-specific; no legal claims), Tier 2 `machine-coding-round` (process only for 60–90 min working-code rounds). Promoted: `tell-me-about-yourself` → Tier 1 (every Indian loop opens with it), `questions-for-interviewer` Tier 3 → Tier 2. Demoted to Tier 2: `fermi-estimate` (mainly PM/consulting/some DS loops; SDE loops use `estimate-to-decide`), `first-principles` (a mindset that overlaps `discuss-tradeoffs`, not a drillable protocol).

**Format.** Almost all are exercises with a model answer and a good/bad contrast (24 seeds in the research file). Short animations only where structure helps: `think.clarify-before-solving` (how the solution changes as each ambiguity resolves), `think.baseline-then-optimize`, `think.recover-when-stuck`, `think.manage-nerves-and-reset` (the routine as a timeline); Tier 2 `think.fermi-estimate` (estimate tree).

**Skip:** reciting named frameworks (Porter, 4P, CIRCLES), "never say I don't know", fake-weakness scripts, STAR with a long Situation, narrating every keystroke, asking questions to look engaged, precise latency tables, template designs worked backwards, leadership-principle keyword stuffing, body-language tricks.

---

## 4. Suggested authoring order

Waves balance interview leverage, prerequisite order and animation payoff. Within a wave, the domains can be batched in parallel (`docs/BATCH_PROMPT.md`).

1. **Foundations that unblock the most:** `dsa.big-o-analysis`, `dsa.hash-map-patterns`, `dsa.binary-search`, `dsa.recursion`, `sql.logical-query-order`, `sql.null-three-valued-logic`, `sql.join-semantics`, `py.names-objects-and-binding`, `py.mutability-and-immutability`, `ml.bias-variance-tradeoff`, `cs.process-vs-thread`, `sd.back-of-envelope-estimation`.
2. **The ROADMAP's first lessons plus the top SQL engine trio:** `dsa.two-pointers`, `dsa.sliding-window`, `dsa.binary-search-on-answer`, `dsa.tree-bfs`, `dsa.graph-bfs`, `dsa.heap-top-k`, `sql.b-tree-index`, `sql.join-algorithms`, `sql.explain-analyze`, `sql.window-functions`.
3. **Highest-signal flagships per domain:** `py.hashing-and-dict-internals`, `py.threads-vs-processes-vs-asyncio`, `sql.mvcc`, `sql.isolation-levels`, `ml.roc-and-pr-curves`, `ml.gradient-boosting`, `de.spark-shuffle`, `de.event-time-and-watermarks`, `aws.iam-policy-evaluation`, `aws.vpc-packet-path`, `sd.consistent-hashing`, `sd.caching-strategies` + `sd.cache-invalidation`, `genai.scaled-dot-product-attention`, `genai.kv-cache`, `cs.virtual-memory-paging`, `cs.tcp-congestion-control`.
   Alongside wave 3, author the cheap high-anxiety items: `think.tell-me-about-yourself`, `think.handle-i-dont-know`, `think.manage-nerves-and-reset`, `think.salary-negotiation-and-hr-round`.
4. **Rest of Tier 1**, domain by domain, prerequisites first. Add `think.*` exercises and `*.q.*` seeds (from each research file) alongside.
5. **Tier 2**, only after a domain's Tier 1 is complete. **Tier 3** only on demand.

**Rule of thumb for adding anything not on these lists:** it should (a) show up in real interview reports or burn practitioners in production, (b) have a mechanism worth showing, and (c) not duplicate an owner in §2. If it fails (b), make it a question item. If it fails (a), skip it. And (d): it must be something a 20–50 LPA interview actually asks; depth only staff or research loops probe goes to Tier 3 or Skip.

---

## 5. Known gaps (not in any domain yet)

- **Low-level design / machine coding.** OOD, SOLID and design-pattern rounds (parking lot, splitwise, LRU with interfaces) are heavily asked in Indian product-company loops but out of scope for `sd.`. `think.machine-coding-round` covers only the process. A future `lld.` domain is worth considering; it needs only a `domain.json`.
- **Java/JVM.** No JVM domain; many 20–50 LPA backend roles are Java. Out of scope for now.

---

## Facts to verify

Checked on 2026-11-28 from reviewer knowledge (no web access). **Verified** = confident; **Corrected** = the research had it wrong; **Unverified** = still check primary docs before it goes in a lesson. Per-file details are in each research file's *Review* section.

**Python**
- 3.14 default multiprocessing start method on Linux/POSIX is `forkserver` (macOS/Windows: `spawn`). **Verified.**
- Incremental GC: **Corrected.** It was reverted before 3.13.0 (3.13 keeps three generations) and shipped in 3.14. Later 3.14.x changes: Unverified.
- Free-threading: experimental in 3.13; supported but opt-in in 3.14 (PEP 779, `python3.14t`). **Verified.** Single-thread overhead numbers: **Unverified**, re-read the 3.14 free-threading howto.
- JIT (PEP 744): experimental, off by default in 3.13 and 3.14. **Verified.**

**SQL**
- Postgres 18 B-tree skip scan and `uuidv7()`. **Verified.**
- MySQL REPEATABLE READ loses an update on read-then-write of an app-computed value (atomic `SET x = x + 1` is safe). **Verified.**
- MySQL row-value comparison in keyset pagination being poorly optimised: **Unverified** (range access on row constructors exists since 5.7.3).
- MySQL `VALUES()` in upsert: **Corrected**, deprecated in 8.0.20 (row aliases arrived in 8.0.19).

**Core CS**
- TLS 1.3: **Unverified** whether an RFC 8446 successor (cited as RFC 9846) is published. Lessons cite RFC 8446 and note a possible revision.
- EEVDF replaced CFS in Linux 6.6. **Verified.**
- Generational ZGC in JDK 21 (opt-in). **Verified**; the release where it became default: Unverified.

**AWS**
- DynamoDB on-demand price cut Nov 2024 (~50%). **Verified.**
- SQS max message size 1 MiB (raised from 256 KiB in 2025). **Verified.**
- API Gateway 29 s integration timeout; raisable for regional REST APIs since June 2024. **Verified.**
- NAT and cross-AZ per-GB prices are region-dependent: keep them in step notes only. "DynamoDB partitions never merge": **Unverified**, phrase softly.

**DSA**
- NeetCode 150 per-topic counts. **Verified** (sum to 150). Blind 75 per-topic splits: **Unverified**, check neetcode.io. LeetCode tag counts change constantly: never show in the UI.

**Data Engineering**
- Spark 4.0 (ANSI mode default, VARIANT), Kafka 4.0 KRaft-only and KIP-848 GA, Airflow 3.0 (`logical_date`, Assets, `catchup` default off), Flink 2.0, Iceberg v3 feature set. **Verified.**
- Airflow 3 cron behaviour: **Corrected.** Plain cron schedules default to `CronTriggerTimetable` (no data intervals). The "run labelled Jan 15 executes on the 16th" behaviour is Airflow 2.x / data-interval timetables. State the version in lessons.
- Delta Lake 4.x timing, engine support per Iceberg version: **Unverified.**

**GenAI**
- KV-cache sizing, Chinchilla ~20 tokens/param, MoE total/active counts, o1 / DeepSeek-R1 / GRPO dates. **Verified.**
- "Modern LLMs put LayerNorm after the residual": **Corrected**, they are mostly pre-norm (RMSNorm).
- QLoRA and full-fine-tune memory figures: order-of-magnitude only.
- "HNSW is the default everywhere": **Unverified** (pgvector offers HNSW and IVFFlat).

**ML**
- No dated facts. Technical claims (AUC = Mann-Whitney, RF variance formula, XGBoost leaf weight, AdamW) **Verified.** `max_features ≈ √p`: **Corrected**, sklearn classifier default only.

**System Design**
- Retry amplification: **Corrected.** 3 attempts per tier over 3 tiers = 27×; 3 retries (4 attempts) per tier = 64×.
- Snowflake ID layout, UUIDv7 (RFC 9562), Redis Cluster 16,384 slots, availability nines. **Verified.** "PACELC formally proved in 2018": **Unverified.**

**Thinking**
- interviewing.io "communication least predictive" and similar vendor statistics: **Unverified.** Don't quote numbers in lessons. India pay-history and salary-disclosure rules: **Unverified**, avoid legal specifics.
