# Concept priorities — what to author (and what not to)

Read this before picking concepts to author or batch. It is a **curated** shortlist per domain, built from forum, blog and interview-report research plus expert judgment (Nov 2026). Its job is to keep the library deep where interviews are deep and stop it from filling up with syllabus fluff.

Full per-domain research (every concept with evidence, interviewer probes, misconceptions, animation angle, prerequisites, question seeds, sources) lives in `docs/research/<domain>.md`. This file is the merged decision layer on top of it: tiers, lesson sizing, cross-domain ownership, authoring order.

> **Evidence caveat.** The research agents could not open most forum pages from the sandbox (Reddit, Blind, LeetCode, interviewing.io, most vendor docs were blocked) and shared a limited web-search budget. Most evidence is search-result snippets, open GitHub question banks, book tables of contents and official specs, plus expert judgment. Each research file tags claims as *source-backed* or *judgment*. Tier 1 membership is the most reliable part; order inside a tier is mostly judgment. Facts flagged "verify" in the research files must be checked against primary docs before they go into a lesson (see [Facts to verify](#facts-to-verify)).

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
| LRU cache | `dsa.lru-cache` (implementation) | — | `sd.caching-strategies` (eviction as policy) |

None of the proposed IDs (other than the five existing Python ones) is in `content/ids.json` yet, so this de-duplication costs nothing now. It gets expensive once IDs are published, because IDs are permanent.

---

## 3. Per-domain shortlists

Each domain below lists its **Tier 1** (must-have; author these first), the **flagship animations** to invest in, what should be **question-only**, and the **headline skips**. Tier 2/3 and full details are in `docs/research/<domain>.md`. The research deliberately targets ~50–60 concepts per domain, far below the `softTarget` values in `domain.json` (300–500). Treat those targets as ceilings for questions + concepts combined, not goals.

### Python (`py.`) — research: `docs/research/python.md`
**Signal.** The top senior question is now *choosing* a concurrency model (threads vs processes vs asyncio, and what free-threading changes), asked as a trade-off. Names/mutability/copy semantics are the most common screen. Gotchas (mutable defaults, late binding, `is` vs `==`) are frequent but low signal, so teach the mechanism briefly.

**Tier 1 (22):** names-objects-and-binding · mutability-and-immutability · call-by-sharing · identity-vs-equality · shallow-vs-deep-copy · mutable-default-args ✅ · scope-legb-and-closures · late-binding-closures · decorators-and-closures ✅ · functions-are-objects · generators-and-iteration-protocol ✅ · comprehensions-and-generator-expressions · dunder-methods-data-model · hashing-and-dict-internals · attribute-lookup-and-descriptors · mro-and-super · context-managers · gil ✅ · threads-vs-processes-vs-asyncio · asyncio-event-loop · python-memory-model-refcount-gc ✅ · exceptions-and-exception-groups  (✅ = exists)

**Flagships:** `py.hashing-and-dict-internals` (probing, compact dict layout, resize) · `py.attribute-lookup-and-descriptors` (lookup chain, data vs non-data descriptors, method binding) · `py.mro-and-super` (C3 linearisation built step by step) · `py.asyncio-event-loop` (ready queue, selector, task stepping on await) · `py.threads-vs-processes-vs-asyncio` (same workload under each model, GIL and free-threaded 3.13t/3.14t).

**Short / question-only:** identity-vs-equality, late-binding-closures, mutable-default-args-style gotchas (Short); truthiness, packaging/venvs, dataclasses vs namedtuple (question-only).

**Skip:** "features of Python" definitions, PEP 8, Python 2 vs 3, `lambda` or `*args` as standalone lessons, bytecode opcode tours, deep metaclass tricks (Tier 3 `py.metaclasses`; teach `__init_subclass__`), wtfpython curiosities.

### SQL (`sql.`) — research: `docs/research/sql.md`
**Signal.** Analyst/DE interviews hit a small core: joins and anti-joins, GROUP BY/HAVING, window functions, top-N per group, gaps-and-islands, NULL logic and logical clause order. Candidates fail on *semantics*, not syntax. Backend interviews add index column order, "why isn't my index used", EXPLAIN, isolation anomalies, MVCC and row locking. The reference engine is Postgres 16–18, with MySQL 8.x differences noted.

**Tier 1 (24):** logical-query-order · null-three-valued-logic · join-semantics · join-fan-out · semi-and-anti-joins · group-by-aggregation · window-functions · ranking-functions · window-frames · lag-lead · gaps-and-islands · subqueries-and-ctes · b-tree-index · composite-index-order · sargability · covering-index-only-scan · scan-types-selectivity · query-execution · join-algorithms · explain-analyze · acid-transactions · isolation-levels · mvcc · lost-update-and-row-locking (+ `wal-and-durability` promoted per §2)

**Flagships:** `sql.logical-query-order` (rows flowing FROM→WHERE→GROUP→HAVING→SELECT→ORDER) · `sql.window-frames` (frame sliding per row; the default RANGE frame with ties) · `sql.b-tree-index` → `composite-index-order` → `sargability` as a chain on one index · `sql.join-algorithms` (nested loop/hash/merge on the same tables) · `sql.mvcc` + `sql.isolation-levels` (two transactions, tuple versions, snapshots, anomalies appearing).

**Question-only:** set operations, constraints, upsert syntax, DELETE vs TRUNCATE, CHAR vs VARCHAR, `sql.deadlocks` (per §2), MySQL-vs-Postgres differences.

**Skip:** 4NF/5NF recitation, cursors/triggers/stored-procedure syntax, RIGHT/NATURAL JOIN as concepts, "COUNT(1) is faster" (make it a misconception question), vendor date-function catalogues, optimizer hint syntax, generic SQL vs NoSQL.

### Machine Learning (`ml.`) — research: `docs/research/ml.md`
**Signal.** Every question bank converges on bias-variance, regularisation, validation, classification metrics and thresholds, class imbalance, linear/logistic regression, trees → RF → GBDT, gradient descent and leakage. Stats (p-values, CLT, A/B tests) lives here because there is no stats domain. Deep-learning basics stay small; LLM topics belong to `genai.`.

**Tier 1 (23):** bias-variance-tradeoff · cross-validation · data-leakage · gradient-descent · linear-regression · logistic-regression · cross-entropy-loss · l1-l2-regularization · precision-recall-f1 · roc-and-pr-curves · class-imbalance · regression-metrics · decision-trees · random-forest · gradient-boosting · mle-and-map · feature-scaling · categorical-encoding · backpropagation · k-means · pca · hypothesis-testing · bayes-theorem

**Flagships:** `ml.roc-and-pr-curves` (threshold sweep moving the confusion matrix and tracing both curves) · `ml.gradient-boosting` (each tree fitting the residuals) · `ml.l1-l2-regularization` (diamond vs circle constraint meeting loss contours) · `ml.decision-trees` (impurity-driven splits partitioning the plane) · `ml.gradient-descent` (loss surface, learning rate too small/too big) · `ml.data-leakage` (a pipeline where the scaler sees test data) · `ml.k-means`, `ml.pca`.

**Question-only / Short:** regression-metrics, bayes-theorem (a Short base-rate lesson is worthwhile), feature-scaling, categorical-encoding, ridge vs lasso vs elastic net, Gini vs entropy.

**Skip:** "AI vs ML vs DL" definitions, algorithm-zoo memorisation (Apriori, ID3 vs C4.5 history), sklearn argument trivia, VC dimension/PAC proofs, SMOTE as its own lesson, CRISP-DM, classical NLP, RL, MLOps tooling.

### Data Engineering (`de.`) — research: `docs/research/data-engineering.md`
**Signal.** Loops run SQL → Python → data modelling → pipeline design → Spark internals. What separates candidates is idempotency and backfills, incremental loads, grain and Type 2 SCDs, Spark shuffle, skew and join strategy, Kafka offsets and delivery guarantees, and event time and watermarks. Tool-of-the-month knowledge is explicitly called low-value.

**Tier 1 (22):** idempotency-and-backfills · incremental-loads · etl-vs-elt · batch-vs-streaming · columnar-storage-parquet · partitioning-and-pruning · small-files-problem · open-table-formats · warehouse-lake-lakehouse · spark-execution-model · spark-shuffle · spark-join-strategies · data-skew · kafka-fundamentals · delivery-semantics · event-time-and-watermarks · stream-windowing · dimensional-modeling · slowly-changing-dimensions · change-data-capture · orchestration-dags · data-quality

**Flagships:** `de.spark-shuffle` (map-side write, exchange across executors, reduce-side fetch) · `de.data-skew` (one straggler task; salting redistributes) · `de.spark-join-strategies` (broadcast vs sort-merge on the same tables) · `de.event-time-and-watermarks` (out-of-order events, watermark advancing, late data dropped or routed) · `de.kafka-fundamentals` (partitions, consumer group rebalance, committed offsets) · `de.slowly-changing-dimensions` (Type 2 rows versioning over time) · `de.open-table-formats` (snapshot metadata tree, atomic commit) · `de.idempotency-and-backfills` (re-running a partition: overwrite vs append duplicates).

**Question-only:** etl-vs-elt, warehouse-lake-lakehouse, batch-vs-streaming (decision framing), medallion layering, file-format trade-offs.

**Skip:** data mesh, modern-data-stack vendor landscapes, Airflow operator catalogues and CLI flags, Hadoop/YARN/Hive internals (one "post-Hadoop" recall card), RDD API minutiae, exhaustive Spark config lists (teach ~5 knobs in context), Hudi deep dive, SCD Types 4–7, reverse ETL / "AI-ready data" buzzwords.

### AWS (`aws.`) — research: `docs/research/aws.md`
**Signal.** Organise by mechanism, not by service. Practitioners get burned by IAM confusion, VPC routing and NAT costs, cross-AZ data transfer, DynamoDB hot partitions and Lambda concurrency. SAA-C03 domain weights were used as a frequency proxy. Dated changes matter (S3 strong consistency Dec 2020, public IPv4 charge 2024, Lambda INIT billing Aug 2025).

**Tier 1 (22):** iam-roles-and-sts · iam-policy-evaluation · vpc-packet-path · security-groups-vs-nacls · vpc-endpoints-privatelink · data-transfer-costs · regions-azs-failure-domains · elb-alb-vs-nlb · ec2-auto-scaling · s3-data-model-consistency · s3-storage-classes-lifecycle · s3-security-access-control · lambda-execution-model · lambda-concurrency-scaling · dynamodb-partitions-and-keys · dynamodb-secondary-indexes · dynamodb-access-pattern-modeling · sqs-delivery-semantics · messaging-choice · rds-ha-and-read-replicas · aurora-storage-architecture · cloudfront-caching

**Flagships:** `aws.iam-policy-evaluation` (explicit deny → SCP/RCP → resource/identity → boundary → session, as a flowchart a request walks) · `aws.vpc-packet-path` (packet through route tables, IGW, NAT, endpoints) · `aws.security-groups-vs-nacls` (stateful vs stateless on the return packet) · `aws.dynamodb-partitions-and-keys` (hash → partition, hot key throttling, split) · `aws.lambda-execution-model` (init/invoke/freeze, cold vs warm) · `aws.sqs-delivery-semantics` (visibility timeout expiring → redelivery → DLQ) · `aws.aurora-storage-architecture` (6-copy 4/6 write quorum across 3 AZs).

**Question-only:** s3-storage-classes-lifecycle (a table), messaging-choice (per §2), well-architected trade-offs, compute-choice, ec2-purchase-options, Glue vs EMR.

**Skip:** one lesson per service (~240), Snowball variants, deprecated services (OpsWorks, CodeCommit, Cloud9), Classic LB, AI-API catalogue services, instance-letter mnemonics, exact prices/limits as recall targets, support-plan tiers, IaC syntax.

### System Design (`sd.`) — research: `docs/research/system-design.md`
**Signal.** Interviewers evaluate requirement scoping, justified trade-offs and depth on 1–2 components, not breadth or buzzwords. The "patterns" framing (scaling reads, scaling writes, real-time updates, contention, long-running work, large blobs) is the highest-leverage organising idea. **Case studies are questions, not concepts**: memorised full designs are penalised when requirements change.

**Tier 1 (25):** interview-delivery-framework · back-of-envelope-estimation · stateless-services-horizontal-scaling · load-balancing · caching-strategies · cache-invalidation · cache-stampede-and-hot-keys · cdn · choosing-a-datastore · replication · sharding · consistent-hashing · cap-and-pacelc · consistency-models · message-queues-vs-logs · idempotency-and-delivery-semantics · transactional-outbox · rate-limiting · realtime-updates · api-design · contention-and-locking · async-job-processing · timeouts-retries-circuit-breakers · feed-fanout · blob-storage-and-uploads

**Flagships:** `sd.consistent-hashing` (keys moving when a node joins, virtual nodes evening the load) · `sd.cache-invalidation` (interleaved read/write race leaving a stale cache) · `sd.cache-stampede-and-hot-keys` (TTL expiry → herd → request coalescing) · `sd.replication` (replication lag → read-your-writes violation) · `sd.transactional-outbox` (dual-write failure, then the outbox fix) · `sd.rate-limiting` (token bucket vs sliding window counters) · `sd.contention-and-locking` (lock lease expiring mid-work, fencing tokens) · `sd.feed-fanout` (write vs read fan-out, celebrity hybrid) · Tier 2 `sd.raft-consensus` (election + log replication).

**Question-only:** cap-and-pacelc (a misconception-correcting Short at most), api-design, choosing-a-datastore (decision table), interview-delivery-framework (drill). **Case studies** → `sd.q.design-*`, in frequency order: news feed, chat, URL shortener, rate limiter, ticket booking, then notification system, typeahead, web crawler, ride-hailing/proximity, file sync, video streaming, top-k. Each lists the concepts it exercises in the research file.

**Skip:** reciting CAP unprompted, vendor name-dropping, microservices/Kubernetes by default, precise estimation arithmetic, Lambda vs Kappa, Hadoop internals, OSI recitation, Paxos/BFT/blockchain, REST vs GraphQL holy wars, one concept per NoSQL product, OOD/SOLID (low-level design is out of scope).

### Generative AI (`genai.`) — research: `docs/research/genai.md`
**Signal.** There are two interview tracks. Lab/research loops have candidates hand-code attention, often with a KV cache and GQA, and probe inference maths. Applied AI-engineer loops centre on designing a RAG or agent system and **defending its evaluation**, which one 2026 guide calls the round people fail. Fast-moving facts carry dates in the research file.

**Tier 1 (26):** tokenization-bpe · token-embeddings-and-unembedding · scaled-dot-product-attention · causal-mask-and-autoregression · multi-head-attention · transformer-block · positional-encoding-rope · next-token-pretraining · decoding-and-sampling · kv-cache · gqa-mqa · prefill-vs-decode · scaling-laws · sft-instruction-tuning · lora-qlora · rlhf · dpo · quantization · rag-pipeline · embeddings-semantic-similarity · hybrid-search-and-reranking · vector-index-hnsw · llm-evaluation · hallucination · tool-calling-and-agents · prompt-injection

**Flagships:** `genai.scaled-dot-product-attention` + `genai.causal-mask-and-autoregression` (QKᵀ filling, scaling, mask, softmax, weighted V) · `genai.kv-cache` (cache growing per token; memory maths) · `genai.positional-encoding-rope` (vectors rotating by position; relative angle preserved) · `genai.tokenization-bpe` (merges learned on a toy corpus) · `genai.vector-index-hnsw` (greedy descent through layers) · `genai.lora-qlora` (low-rank update beside a frozen W) · Tier 2: `paged-attention`, `speculative-decoding`, `continuous-batching`, `flash-attention` (tiling), `mixture-of-experts` (routing).

**Text + questions (no long animation):** scaling-laws, llm-evaluation, hallucination, dpo (the maths is text), prompt-injection, sft-instruction-tuning.

**Skip:** LangChain/LlamaIndex/CrewAI APIs, vector-DB vendor comparisons, leaderboard numbers, model parameter counts and release dates, prompt-tip lists, every PEFT variant, every RoPE-scaling variant as its own concept, BLEU/ROUGE deep dives, AGI/emergence debates, "multi-agent swarm" as a default, GGUF quant names.

### Core CS (`cs.`) — research: `docs/research/core-cs.md`
**Signal.** It depends on the company. Indian product companies and campus loops ask OS, DBMS and networks directly. US big-tech loops reach them through concurrency, "what happens when you type a URL" and database follow-ups. Keep it about 50 concepts, not 300.

**Tier 1 (after §2 de-duplication, 23):** process-vs-thread · context-switch · user-kernel-mode-syscalls · cpu-scheduling · virtual-memory-paging · tlb · page-faults-demand-paging · fork-exec-copy-on-write · cpu-cache-hierarchy · race-conditions-critical-sections · mutex-semaphore-condvar · deadlock · atomics-cas-memory-ordering · network-layers-model · tcp-handshake-and-teardown · tcp-vs-udp · tcp-reliability-flow-control · tcp-congestion-control · dns-resolution · http-1-2-3 · tls-handshake · what-happens-when-url (capstone hub) · b-tree-vs-lsm-tree

**Flagships:** `cs.virtual-memory-paging` + `cs.tlb` (address split, multi-level page walk, TLB hit/miss) · `cs.tcp-congestion-control` (cwnd slow start, AIMD sawtooth, loss) · `cs.tcp-handshake-and-teardown` (state machine incl. TIME_WAIT) · `cs.deadlock` (cycle forming in a wait-for graph; lock ordering breaks it) · `cs.fork-exec-copy-on-write` (shared pages, write fault, copy) · `cs.what-happens-when-url` (capstone that links DNS → TCP → TLS → HTTP → CDN) · Tier 2 `cs.false-sharing-cache-coherence` (a cache line bouncing between cores).

**Question-only:** network-layers-model, tcp-vs-udp, endianness, IPC mechanisms overview.

**Skip:** Banker's-algorithm arithmetic, Gantt-chart waiting-time sums, disk-arm scheduling, x86 segmentation, Peterson/Bakery in depth, OSI session/presentation trivia, classful IP, CRC/Hamming computation, RAID memorisation, LL/LR parse tables, exact nanosecond latency tables.

### DSA (`dsa.`) — research: `docs/research/dsa.md`
**Signal.** Trees, DP, graphs and hashing cover the most curated-list problems. Candidates struggle most with DP, binary-search boundaries and when to shrink a sliding window. Every pattern is animation-worthy (pointers, windows, tables). The lesson should step 2–3 canonical problems on real data, not cover many problems shallowly.

**Tier 1 (24):** big-o-analysis · hash-map-patterns · two-pointers · sliding-window · prefix-sums · binary-search · binary-search-on-answer · stack · monotonic-stack · linked-list-techniques · fast-slow-pointers · recursion · tree-dfs · tree-bfs · bst · heap-top-k · graph-bfs · graph-dfs · topological-sort · backtracking · dp-fundamentals · dp-knapsack · dp-two-sequences · intervals

**Prerequisite order fix.** The ROADMAP's planned-first lessons (two pointers, sliding window, binary search on answer, BFS/DFS, heaps) depend on `dsa.big-o-analysis`, `dsa.hash-map-patterns`, `dsa.binary-search`, `dsa.recursion` and `dsa.tree-bfs`. Author those first, at Standard size. Full 42-step learning order: research file §4.

**Flagships:** `dsa.sliding-window` (expand/shrink with the invariant shown) · `dsa.binary-search` (loop invariant and boundary variants, `lo/hi` convergence) · `dsa.dp-fundamentals` (recursion tree → memo → table fill order) · `dsa.monotonic-stack` · `dsa.graph-bfs` (frontier layers) · `dsa.topological-sort` (Kahn's in-degree queue) · `dsa.backtracking` (decision tree with pruning) · `dsa.heap-top-k` (sift up/down).

**Skip:** red-black/AVL/B-tree implementations, max-flow, skip lists/splay/treaps, suffix structures, Aho-Corasick/Manacher, HLD/LCA/Mo's, computational geometry, game theory, sorting-algorithm zoos, individual LeetCode problems as concepts. Segment/Fenwick trees stay Tier 3.

### Think Like a Candidate (`think.`) — research: `docs/research/thinking.md`
**Signal.** The failures interviewers cite most are process failures: solving before clarifying, going silent or giving half-thoughts, no trade-offs, reciting templates, vague "we" stories with no numbers. interviewing.io's large dataset finds communication the *least* predictive scored skill on its own. Teach communication as making problem-solving visible, not as performance.

**Tier 1 (20):** clarify-before-solving · state-assumptions · think-aloud-coding · baseline-then-optimize · verify-your-own-code · recover-when-stuck · use-hints-well · handle-i-dont-know · discuss-tradeoffs · scope-requirements · estimate-to-decide · fermi-estimate · star-story-structure · story-bank · survive-follow-ups · failure-story · disagreement-story · explain-simply · answer-first · first-principles

**Format.** Almost all are exercises with a model answer and a good/bad contrast (24 seeds in the research file). Short animations only where structure helps: `think.fermi-estimate` (estimate tree), `think.clarify-before-solving` (how the solution changes as each ambiguity resolves), `think.baseline-then-optimize`.

**Skip:** reciting named frameworks (Porter, 4P, CIRCLES), "never say I don't know", fake-weakness scripts, STAR with a long Situation, narrating every keystroke, asking questions to look engaged, precise latency tables, template designs worked backwards, leadership-principle keyword stuffing, body-language tricks.

---

## 4. Suggested authoring order

Waves balance interview leverage, prerequisite order and animation payoff. Within a wave, the domains can be batched in parallel (`docs/BATCH_PROMPT.md`).

1. **Foundations that unblock the most:** `dsa.big-o-analysis`, `dsa.hash-map-patterns`, `dsa.binary-search`, `dsa.recursion`, `sql.logical-query-order`, `sql.null-three-valued-logic`, `sql.join-semantics`, `py.names-objects-and-binding`, `py.mutability-and-immutability`, `ml.bias-variance-tradeoff`, `cs.process-vs-thread`, `sd.back-of-envelope-estimation`.
2. **The ROADMAP's first lessons plus the top SQL engine trio:** `dsa.two-pointers`, `dsa.sliding-window`, `dsa.binary-search-on-answer`, `dsa.tree-bfs`, `dsa.graph-bfs`, `dsa.heap-top-k`, `sql.b-tree-index`, `sql.join-algorithms`, `sql.query-execution`, `sql.window-functions`.
3. **Highest-signal flagships per domain:** `py.hashing-and-dict-internals`, `py.threads-vs-processes-vs-asyncio`, `sql.mvcc`, `sql.isolation-levels`, `ml.roc-and-pr-curves`, `ml.gradient-boosting`, `de.spark-shuffle`, `de.event-time-and-watermarks`, `aws.iam-policy-evaluation`, `aws.vpc-packet-path`, `sd.consistent-hashing`, `sd.caching-strategies` + `sd.cache-invalidation`, `genai.scaled-dot-product-attention`, `genai.kv-cache`, `cs.virtual-memory-paging`, `cs.tcp-congestion-control`.
4. **Rest of Tier 1**, domain by domain, prerequisites first. Add `think.*` exercises and `*.q.*` seeds (from each research file) alongside.
5. **Tier 2**, only after a domain's Tier 1 is complete. **Tier 3** only on demand.

**Rule of thumb for adding anything not on these lists:** it should (a) show up in real interview reports or burn practitioners in production, (b) have a mechanism worth showing, and (c) not duplicate an owner in §2. If it fails (b), make it a question item. If it fails (a), skip it.

---

## Facts to verify

Flagged by the research as from memory or fast-moving. Check against primary docs before putting them in a lesson. Full lists are at the end of each research file.

- **Python:** 3.14 default multiprocessing start method (`forkserver` on Linux?), the incremental GC status, the free-threading build's status and perf numbers, JIT status.
- **SQL:** Postgres 18 B-tree skip scan and `uuidv7()`; MySQL lost-update behaviour under REPEATABLE READ; MySQL row-value comparison use of indexes in keyset pagination.
- **Core CS:** the TLS 1.3 RFC number (the research cites RFC 9846; the long-standing reference is RFC 8446, so confirm whether an RFC 8446bis has been published); EEVDF as the Linux scheduler since 6.6; JDK 21 generational ZGC.
- **AWS:** the Nov 2024 DynamoDB on-demand price cut, the SQS max message size (1 MiB?), the API Gateway integration-timeout change.
- **DSA:** Blind 75 / NeetCode 150 per-topic problem counts (mostly from memory). Check on neetcode.io before showing them in the app.
- **GenAI / DE:** anything dated 2025–2026 in the research files (model techniques, Kafka 4.0, Airflow 3, Iceberg v3, Spark 4.0 defaults).
