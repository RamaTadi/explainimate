# System Design: content priorities for Backward Propagation (`sd.`)

> Research date: 2026-11-28. **Evidence caveat:** network access in this session was restricted. Only
> github.com could be fetched in full. hellointerview.com, *.substack.com and igotanoffer.com were
> blocked, so their content comes from search-result snippets. The shared web-search budget ran out
> after about 17 searches, so Reddit/HN threads could not be mined directly (Blind threads came up
> through search instead). Each entry is tagged **[S]** when sources back it (named in the entry)
> and **[J]** when the ranking is my own expert judgment.

## Review (2026-11-28, audience: 20–50 LPA)

Reviewed for Indian SDE-2/senior engineers (product, service, startup). All `[J]` / `[S/J]` tags were resolved to `[judgment → confirmed]` or `[judgment → revised: ...]` inline.

**Final Tier 1 (25):** interview-delivery-framework · back-of-envelope-estimation · stateless-services-horizontal-scaling · load-balancing · caching-strategies · cache-invalidation · cache-stampede-and-hot-keys · cdn · choosing-a-datastore · replication · sharding · consistent-hashing · cap-and-pacelc · consistency-models · message-queues-vs-logs · idempotency-and-delivery-semantics · transactional-outbox · rate-limiting · realtime-updates · api-design · contention-and-locking · async-job-processing · timeouts-retries-circuit-breakers · feed-fanout · saga-pattern

**Changes**
- Promoted `sd.saga-pattern` to Tier 1 (asked constantly in microservice/payment designs); demoted `sd.blob-storage-and-uploads` to Tier 2 (narrow pattern, taught through file-storage/video question items).
- Removed per §2 ownership: `sd.storage-engines-lsm-vs-btree` (-> `cs.b-tree-vs-lsm-tree`), `sd.stream-processing-and-windowing` (-> `de.*`), `sd.change-data-capture` (-> `de.change-data-capture`), `sd.dns-and-anycast` (-> `cs.*`). The sd case studies and lessons link to those owners; the case-study table's references to the removed IDs should be read as links to the owners.
- Merged (no standalone IDs): leader-election-and-split-brain into raft + contention; backpressure-and-load-shedding into timeouts/retries and async-job.
- Demoted to Tier 3: `sd.clocks-and-ordering`, `sd.multi-region-architecture`, `sd.top-k-heavy-hitters` (question-only). `sd.notification-delivery` is question-only. `sd.spanner-truetime` and `sd.distributed-file-systems` moved to Skip.
- Added Tier 2: `sd.auth-sessions-jwt-oauth`, `sd.monolith-vs-microservices` (common at this level, missing before).
- Tier 1 items that are text/question-first rather than flagship animations: interview-delivery-framework, choosing-a-datastore, api-design, cap-and-pacelc (matches CONCEPT_PRIORITIES "question-only" list). Scope `consistency-models` and `contention-and-locking` (fencing) to practical depth; `sd.raft-consensus` stays Tier 2 flagship at intuition level.
- Fixed retry-amplification arithmetic (3 attempts/tier = 27x; 3 retries = 4 attempts = 64x).
- Flagships: unchanged.
- Tier 2 final (15): raft-consensus · quorums-and-leaderless-replication · two-phase-commit · unique-id-generation · bloom-filters · geospatial-indexing · search-inverted-index · availability-and-slos · api-gateway-and-service-discovery · read-heavy-scaling-playbook · write-heavy-scaling-playbook · distributed-cache-design · blob-storage-and-uploads · auth-sessions-jwt-oauth · monolith-vs-microservices.
- Out of scope but flagged: low-level/OOD design is heavily asked in India; consider a separate domain.

**Fact verdicts**
- 1M req/day ≈ 12 QPS (86,400 s/day): Verified.
- Snowflake 1+41+10+12 bits, ~69 years, 4,096 IDs/ms/machine: Verified.
- UUIDv7 in RFC 9562 (2024): Verified.
- Raft 150–300 ms election timeouts; Figure 8 commit rule: Verified.
- Redis Cluster 16,384 hash slots, not consistent hashing; commands single-threaded: Verified (I/O may use threads since 6.0).
- Facebook memcache leases (NSDI 2013); Dynamo paper 2007; XFetch (VLDB 2015): Verified.
- mod-N moves ~N/(N+1) of keys; ring ~1/(N+1): Verified.
- Availability: 99.9% ≈ 8.76 h/yr; 99.99% ≈ 52.6 min/yr: Verified.
- 62^7 ≈ 3.5x10^12; estimation example (2.3k write QPS, ~73 TB/yr): Verified.
- Kleppmann 2016 locking post and antirez reply: Verified.
- PACELC: Abadi blog 2010 / IEEE Computer 2012 Verified; "formally proved 2018 per Golab": Unverified (check primary source).
- DDIA 2nd edition chapter titles / the 2026 Kleppmann blog page: Unverified (beyond confident knowledge).
- Hello Interview rubric/patterns/premium list, Blind threads, "8 of 10 interviews" CAP claim, ~350-question ranking: Unverified (second-hand snippets).
- Kafka EOS limited to Kafka-to-Kafka read-process-write: Verified.


## 1. Summary

- Interviewers don't score how many components you name. They score how you handle an ambiguous problem, what trade-offs you pick, and how deep you go on 2–3 components (Hello Interview rubric: problem navigation, solution design, technical excellence, communication). The content should teach **mechanisms + failure modes + trade-offs**, not glossaries.
- Recurring prep canon: donnemartin's primer, Alex Xu Vol 1/2, Hello Interview's Core Concepts, Key Technologies and Patterns, and DDIA. All of them converge on about 25 building blocks: caching, sharding/consistent hashing, replication, consistency/CAP, queues/logs, rate limiting, real-time push, contention/locking, async jobs, blobs, IDs, estimation.
- Hello Interview's "patterns" framing (scaling reads, scaling writes, real-time updates, contention, long-running tasks, large blobs) is the highest-leverage organizing idea. Several Tier-1 items map onto it directly.
- The most animation-worthy material is mechanism with state over time: hash-ring rebalancing, Raft elections and log replication, cache-aside stale-write races, stampedes, token buckets, fan-out, quorum reads/writes, the outbox relay, lock expiry with fencing tokens.
- **Case studies should be questions (`sd.q.design-*`), not concepts.** Each one composes concepts the learner already has, and a rubric-style answer suits recall and FSRS well. 2–3 might later earn an optional "walkthrough" lesson, but don't start there.
- Fluff to avoid: reciting CAP unprompted, vendor-name-dropping, defaulting to microservices or Kubernetes, precise arithmetic in estimates, lambda architecture, and Byzantine or blockchain material.
- Overlap: B-tree index internals, isolation levels and SQL-specific locking belong in `sql.*`. TCP/HTTP basics belong in `core-cs.*`. `sd.*` should link to them as prerequisites, not duplicate them.

---

## 2. Tiers

Format per entry: **ID — Title** · Why · Probes · Misconceptions · Animation · Prereqs.

### Tier 1 — Must-have (25; final list in the Review section; item 25 below is now Tier 2, saga #32 is Tier 1)

**1. `sd.interview-delivery-framework` — Running a design interview: requirements → entities → API → high-level → deep dives**
- Why [S]: "Skipping requirements" is the most cited failure mode (DesignGurus mistakes, Hello Interview "problem navigation" rubric). Senior candidates are judged on proactively picking the deep dives that matter.
- Probes: functional vs non-functional requirements, what's out of scope, which NFR drives the design (latency? consistency?), time management.
- Misconceptions: that a complete box diagram is the goal; that you must cover every component; that estimation must come first and be exhaustive.
- Animation: weak. **Better as text + a short "timeline" visual** (45-minute bar splitting into phases). Could alternatively live in `think.*`.
- Prereqs: none.

**2. `sd.back-of-envelope-estimation` — Back-of-envelope estimation (QPS, storage, bandwidth)**
- Why [S]: In every book (Xu Vol 1 ch 2, primer appendix "latency numbers" and "powers of two"). Blind threads disagree about its value: some interviewers skip it, others "check a box". The consensus is short estimates that change a decision.
- Probes: daily active users → QPS (1 day ≈ 86,400 s ≈ 10^5 s, so 1M requests/day ≈ 12 QPS), peak factor (2–10×), storage per year, whether it fits in memory on one box, read:write ratio.
- Misconceptions: precision matters (it doesn't; orders of magnitude do); spending 10 minutes on it; computing numbers that never inform a choice.
- Animation: **yes, moderately.** Show a funnel: 100M DAU × actions → requests/s → peak → bytes/s → TB/yr. Then a "latency ladder" log scale: L1 ~1 ns, RAM ~100 ns, SSD random read ~tens–100 µs, intra-DC RTT ~0.5 ms, cross-continent ~150 ms. Notes should say the numbers are approximate and hardware-dependent.
- Prereqs: none.

**3. `sd.stateless-services-horizontal-scaling` — Vertical vs horizontal scaling and stateless services**
- Why [S]: Xu Vol 1 ch 1 "Scale from zero to millions"; primer "Performance vs scalability". Underlies everything.
- Probes: where session state goes (client token, shared store), why statelessness enables autoscaling, when vertical scaling is the right answer (often: modern single nodes are big).
- Misconceptions: "horizontal is always better"; stateless means no state anywhere (it means state is pushed to a shared tier).
- Animation: yes. One server saturating, then a cloned fleet behind a load balancer, then a sticky-session failure (a user's session dies with its node) fixed by an external session store.
- Prereqs: none.

**4. `sd.load-balancing` — Load balancing: L4 vs L7, algorithms, health checks**
- Why [S]: Primer has a dedicated section (active-passive / active-active, L4/L7). Present in every case study.
- Probes: round-robin vs least-connections vs power-of-two-choices; health checks and connection draining; sticky sessions; how the LB itself avoids being a single point of failure (pairs with a floating VIP, DNS/anycast); L7 routing by path/header; WebSocket connections and L4.
- Misconceptions: the LB is a SPOF (it is only if deployed as one); round-robin balances load (not with heterogeneous request cost); L7 is "always better" (it costs TLS termination CPU and latency).
- Animation: **yes.** Requests as dots flowing to servers. Round-robin piles up on a slow server while least-connections adapts. A health check fails and traffic drains. Power-of-two-choices samples two queues.
- Prereqs: `sd.stateless-services-horizontal-scaling`.

**5. `sd.caching-strategies` — Caching: where to cache, cache-aside / read-through / write-through / write-back, eviction**
- Why [S]: Primer "Cache" section lists exactly these update strategies. Hello Interview "scaling reads" pattern; Core Concepts includes caching.
- Probes: what to cache (hot, read-heavy, tolerant of staleness), hit rate math (how a 90% vs 99% hit rate changes DB load 10×), LRU/LFU, TTL choice, cache tier sizing, what happens on cache cluster loss (cold-start stampede).
- Misconceptions: "add a cache" fixes everything; write-back is safe (data loss on node failure); caches are a source of truth.
- Animation: **yes.** Side-by-side lanes for the four strategies, showing the order of writes to cache vs DB and where the data-loss window sits in write-back. LRU list reorder on hits.
- Prereqs: `sd.back-of-envelope-estimation`.

**6. `sd.cache-invalidation` — Cache invalidation and cache/DB consistency races**
- Why [J, with general backing from the primer and Hello Interview's "cache invalidation" subpage] **[judgment → confirmed]**: Frequently the first "deep dive" after a candidate adds a cache. Separates seniors from juniors.
- Probes: update-then-delete vs delete-then-update; the classic cache-aside race; TTL as safety net; versioned keys; CDC-driven invalidation; Facebook memcache *leases* (NSDI 2013).
- Misconceptions: "update the cache on write" (concurrent writers interleave and leave the wrong value); deleting the cache makes it consistent (a racing reader can repopulate stale data).
- Animation: **strongly yes, a flagship.** Two-actor timeline: reader misses → reads DB (v1) → writer updates DB to v2 and deletes the key → the reader, delayed, SETs v1 → stale until TTL. Then replay with a lease or version check rejecting the stale set.
- Prereqs: `sd.caching-strategies`.

**7. `sd.cache-stampede-and-hot-keys` — Cache stampedes, thundering herds and hot keys**
- Why [S]: Wikipedia "Cache stampede"; Cloudflare "Sometimes I cache" on probabilistic early expiration; the XFetch paper (Vattani et al., VLDB 2015); Redis docs. A standard follow-up ("what happens when the celebrity's key expires?").
- Probes: request coalescing (single-flight per process), a distributed lock to rebuild, stale-while-revalidate, probabilistic early refresh, TTL jitter, hot-key replication (key#1..key#N), local in-process cache for ultra-hot keys.
- Misconceptions: TTL jitter fixes a single hot key (it doesn't: one key still expires once); single-flight is global (it's per process, so N servers still issue N queries).
- Animation: **yes.** A hot key expires and 1,000 arrows slam the DB. Rewind and apply single-flight per server (N arrows), then a distributed lock (1 arrow), then early refresh (no miss window).
- Prereqs: `sd.caching-strategies`.

**8. `sd.cdn` — CDNs: pull vs push, cache keys, TTLs, purging, signed URLs**
- Why [S]: Primer "Content delivery network" (push/pull). Every media case study (YouTube, Instagram, Netflix).
- Probes: what is cacheable at the edge, cache-control headers, cache key design (query strings, headers), purge/versioned URLs, origin shield, signed URLs for private content, edge compute.
- Misconceptions: CDNs are only for static files; purge is instant and global (it is fast but eventually consistent; versioned filenames are safer).
- Animation: yes, moderate. A world map of edge PoPs: the first request misses to origin and later ones hit locally; an origin shield collapses misses.
- Prereqs: `sd.caching-strategies`.

**9. `sd.choosing-a-datastore` — Choosing a datastore: relational vs key-value vs document vs wide-column (by access pattern)**
- Why [S]: Primer "SQL or NoSQL"; Hello Interview Key Technologies leads with "core database", Postgres/MySQL named as default.
- Probes: access patterns drive the schema; when Postgres is enough (usually); DynamoDB/Cassandra partition key + sort key modeling; secondary indexes and their cost; transactions needed?
- Misconceptions: "NoSQL scales, SQL doesn't"; NoSQL means schemaless and therefore no modeling; picking Cassandra for a 10 GB dataset.
- Animation: weak-moderate. The same entity laid out three ways (normalized rows, nested document, partition+clustering key). Mostly **text + comparison table + questions**.
- Prereqs: `sql.*` indexing basics.

**10. `sd.replication` — Replication: leader-follower, multi-leader, leaderless; sync vs async; replication lag**
- Why [S]: DDIA Part II (replication chapter); primer "master-slave / master-master". Hello Interview "scaling reads" → read replicas.
- Probes: read-your-writes after a replica read; monotonic reads; failover (promoting a follower, losing unreplicated async writes, split brain); semi-synchronous replication; multi-leader conflict resolution.
- Misconceptions: read replicas are "free" read scaling with no correctness cost; failover is lossless with async replication; multi-leader is just "more throughput".
- Animation: **yes.** Leader writes a log, followers apply with visible lag. A user writes then reads from a lagging follower and sees old data; fix by routing the user's reads to the leader for T seconds. Then the leader dies, a follower is promoted, and an unreplicated write vanishes.
- Prereqs: `sd.stateless-services-horizontal-scaling`.

**11. `sd.sharding` — Sharding / partitioning: range vs hash, partition keys, hot partitions, resharding**
- Why [S]: Hello Interview "scaling writes" pattern (sharding, batching); primer "Sharding"; DDIA partitioning chapter.
- Probes: choosing the shard key from access patterns; cross-shard queries and joins; secondary indexes (local vs global); hot partitions (celebrity, today's date in range keys); resharding with no downtime; directory-based shard maps.
- Misconceptions: hash sharding prevents hot spots (not for a single hot key); "shard by user_id" always works (fails for group/chat queries); sharding is the first step (it's usually the last after indexing, caching and replicas).
- Animation: **yes.** Rows dropping into shards by range (all new writes hit the last shard), then by hash (spread, but range scans fan out). A celebrity key overheats one shard and gets fixed by key salting.
- Prereqs: `sd.choosing-a-datastore`, `sd.replication`.

**12. `sd.consistent-hashing` — Consistent hashing and virtual nodes**
- Why [S]: Hello Interview Core Concepts lists it; Xu Vol 1 has a full chapter; Dynamo/Cassandra lineage.
- Probes: why `hash(k) mod N` remaps almost everything when N changes (about N/(N+1) of keys move) while a ring moves only about 1/(N+1); virtual nodes for balance and heterogeneous capacity; replication to the next R distinct nodes; alternatives (rendezvous hashing, jump hash); where it's actually used (client-side cache routing, Dynamo-style stores) vs where range partitioning with a metadata service is used instead.
- Misconceptions: consistent hashing solves hot keys (no); every sharded DB uses it (many use range splits plus a shard map, e.g. Spanner, CockroachDB, HBase); no data moves on join (about 1/N of it does).
- Animation: **flagship.** A ring with node tokens. Keys walk clockwise to their owner. A node joins and only the arc between its predecessor and itself turns color and moves, while a mod-N table shows every key reshuffling. Then vnodes even out the arcs.
- Prereqs: `sd.sharding`.

**13. `sd.cap-and-pacelc` — CAP and PACELC (what they actually say)**
- Why [S]: Hello Interview Core Concepts includes CAP. Interviewers complain it is recited unprompted in about 8 of 10 interviews (nextpath "Stop talking about the CAP theorem", seen via search). PACELC from Abadi (2010 blog post, 2012 IEEE Computer paper; formally proved 2018 per Golab) is the more useful framing.
- Probes: C in CAP = linearizability; A = every non-failing node responds; P isn't optional; the "else" trade-off: latency vs consistency during normal operation; classify Dynamo/Cassandra (PA/EL by default) vs Spanner-style (PC/EC); per-operation choice (Ticketmaster seat booking = CP, the feed = AP).
- Misconceptions: "pick 2 of 3"; CAP-C equals ACID-C; a system is globally "CP" (choices are per operation and tunable); CAP applies when there's no partition.
- Animation: yes, moderately. Two replicas, the link cut, a client write on one side. Branch A refuses (CP) or accepts and diverges (AP). Then heal. Then with no partition, show a sync-replication latency bar vs async (the ELC half).
- Prereqs: `sd.replication`.

**14. `sd.consistency-models` — Consistency models: linearizable, sequential, causal, read-your-writes, eventual**
- Why [S]: Primer "Consistency patterns" (weak/eventual/strong); DDIA "Consistency and Consensus" chapter. The vocabulary interviewers expect instead of "CAP".
- Probes: which guarantee a feature truly needs (bank balance vs like count vs DM ordering); session guarantees as a cheap middle ground; causal ordering in chat (a reply shown before its question).
- Misconceptions: "eventual" means "soon" (it promises no bound); strong consistency requires a single node; serializability (transactions) and linearizability (single object, recency) are the same thing.
- Animation: **yes.** Timelines of clients' operations with overlapping intervals; show which read results are legal under each model (linearizable vs eventual). Very visual and hard to get from text.
- Prereqs: `sd.replication`, `sd.cap-and-pacelc`.

**15. `sd.message-queues-vs-logs` — Message queues vs event logs (SQS/RabbitMQ vs Kafka)**
- Why [S]: Primer "Asynchronism: message queues, task queues, back pressure"; Xu Vol 2 "Distributed message queue" chapter; Hello Interview Key Technologies includes queues and Kafka.
- Probes: per-message ack/delete vs offset-based consumption; partitions and ordering (ordered only within a partition); consumer groups (at most one consumer per partition within a group); retention and replay; partition key choice and hot partitions; visibility timeouts; dead-letter queues.
- Misconceptions: Kafka guarantees global ordering; adding consumers beyond partitions adds throughput; a queue makes the system "reliable" by itself (it moves failure handling to consumers).
- Animation: **yes.** A queue where messages disappear on ack vs a log where messages stay and per-group offset pointers advance. Rebalance when a consumer dies. Two partitions with order kept per key.
- Prereqs: `sd.stateless-services-horizontal-scaling`.

**16. `sd.idempotency-and-delivery-semantics` — Delivery semantics and idempotency (at-most/at-least/"exactly" once, idempotency keys)**
- Why [S]: Stripe's "Designing robust and predictable APIs with idempotency" (Brandur Leach) and Stripe docs (keys saved with the first response; retries return the saved result). Essential for payments, Ticketmaster and any queue consumer.
- Probes: where the key comes from (client-generated UUID), where it's stored, the TTL, a concurrent duplicate in flight (needs a unique constraint or lock), consumer dedupe tables, natural idempotency (PUT, SET vs INCR).
- Misconceptions: "exactly-once delivery" exists end-to-end (in practice: at-least-once + idempotent effects; Kafka EOS covers Kafka-to-Kafka read-process-write, not external side effects); retries are safe by default.
- Animation: **yes.** A client POSTs a charge and the response is lost on the wire. The retry causes a double charge. Replay with an idempotency key: the server finds the key and returns the stored response. Then a consumer crashes before committing its offset, the message is redelivered, and a dedupe table absorbs it.
- Prereqs: `sd.message-queues-vs-logs`.

**17. `sd.transactional-outbox` — The dual-write problem and the transactional outbox (and CDC)**
- Why [S]: Confluent's dual-write blog and course, Red Hat "Avoiding dual writes". The standard senior follow-up to "then you publish an event".
- Probes: why "write DB, then publish" loses or duplicates events; outbox table in the same transaction; relay via polling vs log-based CDC (Debezium); at-least-once, so consumers must dedupe; ordering per aggregate.
- Misconceptions: wrapping the DB write and the Kafka publish in one DB transaction fixes it (the broker isn't in the transaction); publishing first then writing is safer.
- Animation: **yes.** Service writes the order, then crashes before publishing, so the event is lost. Replay with outbox: one atomic write of the row plus the outbox row, then the relay tails and publishes; the relay crashes after the publish and before marking it, so there is a duplicate and the consumer dedupes.
- Prereqs: `sd.idempotency-and-delivery-semantics`.

**18. `sd.rate-limiting` — Rate limiting algorithms and distributed rate limiters**
- Why [S]: Xu Vol 1 chapter; a Hello Interview breakdown exists (Substack "Design a rate limiter"). Both a building block and a case study.
- Probes: token bucket (capacity b allows bursts, refill r), leaky bucket (smooths output), fixed window (up to 2× burst at the boundary), sliding log (exact, memory per request), sliding-window counter (weighted approximation); atomicity in Redis (Lua / single command); where to enforce (gateway vs service); 429 + Retry-After; fail-open vs fail-closed; per-user vs per-IP vs global.
- Misconceptions: fixed window is "good enough" without noting the boundary burst; GET-then-SET in Redis is atomic; a local in-memory limiter works behind a load balancer (limits are multiplied by the instance count).
- Animation: **yes, flagship.** A token bucket filling at r and draining on requests, with a burst absorbed and then rejections. A fixed-window boundary showing 2× traffic in one second. A sliding-window-counter weighting formula visualized as overlapping windows.
- Prereqs: `sd.stateless-services-horizontal-scaling`.

**19. `sd.realtime-updates` — Real-time updates: polling, long polling, SSE, WebSockets, and the server-side fan-out hop**
- Why [S]: Hello Interview pattern "Real-time updates", which frames two hops: server→client (polling default; SSE for one-way; WebSockets for bidirectional) and source→server (pub/sub). Chat, live comments, Uber and collaborative editors all depend on it.
- Probes: connection registry (which gateway holds user X's socket), pub/sub (Redis or Kafka) between gateways, reconnect and missed-message catch-up (cursor/sequence), LB for long-lived connections, heartbeats, scale per box (connections, memory).
- Misconceptions: WebSockets are always the answer (polling is fine for many cases); SSE can't scale; once you have a socket, delivery is guaranteed (it isn't; you still need acks and sequence numbers).
- Animation: **yes.** The four transports as message-sequence charts. Then a 3-gateway cluster: a message for user B arrives at gateway 1, a lookup finds B on gateway 3, and pub/sub delivers it.
- Prereqs: `sd.load-balancing`, `sd.message-queues-vs-logs`.

**20. `sd.api-design` — API design: REST vs gRPC vs GraphQL, resource modeling, cursor pagination, versioning**
- Why [S]: Hello Interview Core Concepts includes API design; Meta's "product architecture" round emphasizes APIs and data modeling (Blind threads; DesignGurus).
- Probes: endpoints for the core entities; cursor vs offset pagination (offset is slow and skips/duplicates under inserts); idempotent methods; auth from a token, not a body `userId`; backward-compatible evolution.
- Misconceptions: GraphQL is "faster"; passing user_id in the request body is fine; offset pagination is fine for feeds.
- Animation: moderate. Offset pagination on an inserting feed shows a duplicated row on page 2; a cursor keeps position. The rest is **text/questions**.
- Prereqs: none (link `core-cs` HTTP).

**21. `sd.contention-and-locking` — Dealing with contention: pessimistic vs optimistic concurrency, distributed locks, leases and fencing tokens**
- Why [S]: Hello Interview pattern "Dealing with contention"; Ticketmaster breakdowns (optimistic version columns, per-seat TTL holds, row locks); Kleppmann "How to do distributed locking" vs antirez's reply.
- Probes: `SELECT … FOR UPDATE` vs version column CAS; a hold with expiry (reservation state machine); Redis lock with TTL and what happens when the holder pauses past the TTL; fencing tokens checked by the resource; whether a lock is for efficiency or correctness; avoiding locks via single-writer partitioning or queues.
- Misconceptions: a Redis lock with TTL guarantees mutual exclusion (GC pause or clock issue → two holders); Redlock is safe for correctness without fencing; optimistic locking is better under high contention (it's worse because retries storm).
- Animation: **flagship.** Client A takes a lock, then GC-pauses; the lease expires; B acquires and writes; A wakes and writes stale data. Replay with fencing tokens 33 and 34: storage rejects 33. Also: two buyers racing on seat 12A with a version-column CAS.
- Prereqs: `sd.consistency-models`; `sql` transactions/isolation.

**22. `sd.async-job-processing` — Long-running and async work: job queues, workers, retries, DLQs, backpressure**
- Why [S]: Hello Interview pattern "Managing long-running tasks" (accept, enqueue, return a job ID, workers, status/callback, DLQ for poison messages); primer "task queues, back pressure".
- Probes: job status tracking, visibility timeout vs processing time, poison messages, retry with backoff, priority queues, autoscaling workers on queue depth, backpressure vs unbounded queues, heartbeat for very long jobs.
- Misconceptions: queues absorb unlimited load (unbounded queues become latency bombs); retrying immediately is fine; workers can't double-process (they can on timeout, hence idempotency).
- Animation: **yes.** Upload → 202 + job ID → queue depth grows → workers scale → a poison message retries 3× then moves to the DLQ; the client polls status.
- Prereqs: `sd.message-queues-vs-logs`, `sd.idempotency-and-delivery-semantics`.

**23. `sd.timeouts-retries-circuit-breakers` — Timeouts, retries with backoff and jitter, circuit breakers, load shedding**
- Why [J; widely documented, e.g. AWS Builders' Library and Architecture Blog "Exponential backoff and jitter"] **[judgment → confirmed]**: "What happens when X is slow or down?" is the canonical deep-dive question; cascading failure is how real systems die.
- Probes: setting timeouts (from p99), retry amplification across layers (3 attempts per layer × 3 layers = 27×; with 3 retries, i.e. 4 attempts, per layer it is 4³ = 64×), jitter, retry budgets, circuit breaker states (closed → open → half-open), bulkheads, graceful degradation, load shedding by priority.
- Misconceptions: more retries = more reliability; timeouts can be infinite or default; circuit breakers fix overload (they shed load on dependencies, not on you).
- Animation: **yes.** A dependency slows down; synchronized retries form waves; jitter smooths them. A circuit-breaker state machine flips open and probes half-open. Retry amplification across a 3-tier call tree.
- Prereqs: `sd.load-balancing`.

**24. `sd.feed-fanout` — Fan-out on write vs fan-out on read (and the celebrity hybrid)**
- Why [S/J] **[judgment → confirmed]**: Twitter/Facebook feed is the top social case study (primer solution #2; Xu Vol 1 news feed; prep sites rank social feeds as the most common category). The pattern recurs in notifications, Instagram and inboxes.
- Probes: write amplification for users with 100M followers; hybrid (push for normal users, pull and merge for celebrities); feed cache size per user (only the latest N IDs); ranking at read time; inactive-user skipping.
- Misconceptions: pure push works for everyone; pull is always too slow; feeds store full posts (they store IDs and hydrate).
- Animation: **yes.** A post fans out into follower inboxes (push), then a celebrity post shows 100M arrows (impossible), then the hybrid merges celebrity posts at read time.
- Prereqs: `sd.caching-strategies`, `sd.message-queues-vs-logs`.

**25. `sd.blob-storage-and-uploads` [now Tier 2: presigned URLs/multipart are a narrow pattern, taught via the file-storage and video case-study questions; **[judgment → revised]**] — Large blobs: object storage, presigned URLs, multipart/resumable uploads, metadata separation**
- Why [S]: Hello Interview pattern "Handling large blobs"; Key Technologies includes blob storage; Dropbox, YouTube and Instagram breakdowns.
- Probes: never stream big files through app servers; presigned PUT/GET URLs; multipart and resumable upload with chunk tracking; content hashing for dedupe; metadata DB vs object store; upload-complete events to trigger processing (transcoding); CDN in front for reads.
- Misconceptions: store blobs in the database; app servers must proxy uploads for auth (presigned URLs carry the auth); S3 is a filesystem (rename is copy+delete; no partial overwrite).
- Animation: **yes.** Client asks the API for a presigned URL, uploads chunks directly to object storage in parallel, chunk 3 fails and resumes, the completion event fires a transcode job, then CDN serving.
- Prereqs: `sd.cdn`, `sd.async-job-processing`.

### Tier 2 — Strong (15 after review; entries marked REMOVED/MERGED/[now Tier 3] are not authored as Tier 2)

**26. `sd.unique-id-generation` [**[judgment → confirmed]**] — Unique ID generation: auto-increment, UUIDv4/v7, Snowflake**
- Why [S]: Xu Vol 1 chapter; needed by URL shortener, tweets, chat messages.
- Probes: Snowflake layout (1 sign bit + 41-bit ms timestamp ≈ 69 years + 10-bit machine ID + 12-bit sequence = 4,096 IDs/ms/machine); clock skew or clock going backwards; k-sortable vs random (index locality); UUIDv7 (RFC 9562, 2024) as a time-ordered standard; ticket servers / range allocation.
- Misconceptions: UUIDv4 primary keys are free (random inserts fragment B-trees); time-ordered IDs give exact global ordering across machines.
- Animation: yes. A 64-bit field packing animation; two machines generating interleaved IDs; a clock rollback creating a collision risk.
- Prereqs: `sd.sharding`.

**27. `sd.raft-consensus` — Consensus with Raft: leader election, log replication, commit rules**
- Why [S/J] **[judgment → revised: stays Tier 2 and flagship, but teach at intuition level (election, majority commit, stale leader); no log-matching proofs or membership changes; asked mainly in infra-track rounds]**: Listed in the brief; DDIA "Consistency and Consensus". Asked mainly in infra-track/senior rounds (via "how does etcd/ZooKeeper pick a leader?"). Few product rounds ask for it, but it underpins leader election, locks and config stores (ZooKeeper listed in Hello Interview Key Technologies).
- Probes: terms; randomized election timeouts (the paper's example is 150–300 ms); majority votes; the election restriction (vote only for candidates whose log is at least as up to date); an entry is committed once a current-term entry is stored on a majority; why 2f+1 nodes tolerate f failures; linearizable reads (ReadIndex/leases); why you use etcd/ZooKeeper rather than building this.
- Misconceptions: majority ack of any entry means committed (a leader can't commit previous-term entries by counting replicas alone; the Raft paper's Figure 8); even cluster sizes help; consensus makes a system fast.
- Animation: **flagship, very animation-worthy.** Five nodes with timers; one times out, requests votes, wins; heartbeats; client entries replicate with match-index arrows; leader crash; split vote and retry; a partitioned stale leader whose writes never commit.
- Prereqs: `sd.replication`, `sd.consistency-models`.

**28. ~~`sd.leader-election-and-split-brain`~~ — MERGED into 27 / 21 (no standalone ID).** Leader election, leases and split brain in practice
- Why [J] **[judgment → revised: merge into `sd.raft-consensus` (election/leases chapter) and `sd.contention-and-locking` (fencing); no standalone ID]**: The practical cousin of Raft: "a single scheduler/cron must run once". Many interview designs need a singleton.
- Probes: lease-based leadership through etcd/ZooKeeper; fencing a deposed leader; STONITH; why heartbeats alone cause split brain.
- Misconceptions: heartbeat timeout means the old leader is dead.
- Animation: moderate. Could be a chapter inside `sd.raft-consensus` or `sd.contention-and-locking`. **Consider merging into those.**
- Prereqs: `sd.raft-consensus`.

**29. `sd.quorums-and-leaderless-replication` [**[judgment → confirmed]**] — Leaderless (Dynamo-style) replication: N/W/R quorums, read repair, hinted handoff, anti-entropy**
- Why [S]: Dynamo lineage; Xu Vol 1 "Design a key-value store"; DDIA leaderless section.
- Probes: W + R > N overlap; tunable consistency (Cassandra ONE/QUORUM); sloppy quorums and hinted handoff; Merkle-tree anti-entropy; conflict handling (LWW vs vector clocks / siblings).
- Misconceptions: W + R > N gives linearizability (not with sloppy quorums, concurrent writes, or LWW under clock skew); LWW is harmless (it silently drops writes).
- Animation: **yes.** N=3 replicas; a write lands on 2; a read of 2 overlaps at least one fresh copy; read repair fixes the stale one; a node down gets a hinted handoff.
- Prereqs: `sd.replication`, `sd.consistent-hashing`.

**30. `sd.clocks-and-ordering` [now Tier 3] — Time and ordering: clock skew, Lamport clocks, vector clocks, LWW**
- Why [J] **[judgment → revised: demote to Tier 3; rarely probed at this level beyond "why not wall-clock time?"; cover in a chapter of `sd.consistency-models` and question items]**: Underlies chat ordering, conflict resolution and Snowflake caveats; DDIA "trouble with distributed systems".
- Probes: why wall clocks can't order events across machines; Lamport timestamps (consistent with causality, but don't detect concurrency); vector clocks detect concurrency; TrueTime (Spanner) as an aside.
- Misconceptions: NTP makes clocks safe for ordering; Lamport clocks detect concurrent writes.
- Animation: **yes.** Space-time diagram of 3 processes with messages; counters updating; two concurrent events highlighted by vector comparison.
- Prereqs: `sd.consistency-models`.

**31. `sd.two-phase-commit` [**[judgment → confirmed]**] — Distributed transactions: two-phase commit and why it blocks**
- Why [S]: Brief; DDIA transactions/consensus. Standard contrast with sagas.
- Probes: prepare/commit; coordinator crash after prepare leaves participants blocked holding locks; XA; why microservices avoid it; Spanner-style commit over Paxos groups.
- Misconceptions: 2PC is the same as consensus; 2PC is non-blocking.
- Animation: **yes.** Coordinator and 3 participants vote YES; the coordinator dies; participants sit in "uncertain" holding locks.
- Prereqs: `sd.raft-consensus` (optional), `sql` transactions.

**32. `sd.saga-pattern` [now Tier 1 #26, replacing blob-storage in Tier 1] — Sagas: orchestration vs choreography, compensations, lack of isolation**
- Why [S/J] **[judgment → revised: promote to Tier 1; saga and compensation are asked constantly in microservices-heavy Indian product and service-company interviews]**: Brief; payment, booking and e-commerce designs (Xu Vol 2 hotel reservation, payment system).
- Probes: compensating actions (refund, not "rollback"); orchestrator state machine; intermediate states visible to others (semantic locks, pending statuses); idempotent steps; pivot transaction.
- Misconceptions: sagas give ACID; compensation equals undo.
- Animation: **yes.** Booking saga: reserve hotel → charge card → book flight fails → compensations run in reverse, with a "pending" state visible meanwhile.
- Prereqs: `sd.transactional-outbox`, `sd.idempotency-and-delivery-semantics`.

**33. ~~`sd.storage-engines-lsm-vs-btree`~~ — REMOVED (§2 ownership): owned by `cs.b-tree-vs-lsm-tree`; sd lessons link to it. Original notes kept for reference.** Storage engines: LSM trees vs B-trees (write vs read amplification)
- Why [S]: DDIA "Storage and Retrieval"; explains why Cassandra/RocksDB suit write-heavy loads (metrics, chat, logs).
- Probes: memtable → SSTable flush → compaction; Bloom filters per SSTable; write amplification vs read amplification; when to pick which.
- Misconceptions: LSMs are always faster; B-trees can't handle writes.
- Animation: **yes.** Writes into a memtable, flush to L0 SSTables, compaction merging; a read checking Bloom filters level by level.
- Prereqs: `sql` B-tree index concept, `sd.bloom-filters`.

**34. `sd.bloom-filters` — Bloom filters (and probabilistic structures in design)**
- Why [S/J] **[judgment → confirmed]**: Used in the web crawler (seen URLs), LSM reads, and the "username taken?" check; Xu's web crawler chapter.
- Probes: false positives but no false negatives; sizing (m bits, k hashes); can't delete (counting Bloom filters); where it saves I/O.
- Misconceptions: Bloom filters can say "definitely present".
- Animation: **yes.** Bit array, k hash arrows setting bits; a lookup on a never-inserted item hits all-1 bits (false positive).
- Prereqs: none. (Possibly owned by `dsa.*`; cross-link if so.)

**35. `sd.geospatial-indexing` [**[judgment → confirmed]**; keep to geohash/quadtree intuition] — Geospatial indexing: geohash, quadtrees, S2/H3, Redis GEO/PostGIS**
- Why [S]: Xu Vol 2 opens with Proximity Service, Nearby Friends and Google Maps; Hello Interview breakdowns include Yelp, Uber and Strava (from the Premium page listing).
- Probes: geohash prefix = cell; boundary problem (query the 8 neighbors); quadtree adaptive splitting for dense cities; high-frequency driver location updates (in-memory, not DB writes per ping); radius vs k-nearest.
- Misconceptions: query only the user's own cell; store every GPS ping in a relational DB with lat/lng B-tree indexes.
- Animation: **yes.** A map subdividing into geohash cells with prefixes lengthening; a user near a cell edge missing a neighbor; a quadtree splitting where points cluster.
- Prereqs: `sd.sharding`.

**36. `sd.search-inverted-index` [Tier 2] — Search: inverted indexes, Elasticsearch, keeping the index in sync**
- Why [S/J] **[judgment → confirmed]**: Twitter search (primer solution #2), Yelp/Ticketmaster event search, autocomplete-adjacent.
- Probes: tokenization → postings lists; near-real-time refresh; sync via CDC rather than dual writes; sharding the index; ranking basics (BM25 as a name drop is fine).
- Misconceptions: use `LIKE '%term%'` at scale; Elasticsearch as a primary store.
- Animation: moderate-yes. Documents tokenized into a term → postings table; a query intersecting postings lists.
- Prereqs: `sd.transactional-outbox` (CDC).

**37. ~~`sd.stream-processing-and-windowing`~~ — REMOVED (§2 ownership): owned by `de.event-time-and-watermarks` / `de.stream-windowing`; sd links to them. Original notes kept for reference.** Stream processing: windows, event time vs processing time, watermarks, aggregation
- Why [S]: Xu Vol 2 "Ad click event aggregation" and "Metrics monitoring"; Hello Interview Ad Click Aggregator breakdown; DDIA streaming chapter.
- Probes: tumbling/hopping/session windows; late events and watermarks; exactly-once state via checkpoints (Flink); pre-aggregation; reconciliation with batch.
- Misconceptions: processing time is good enough for billing; exactly-once in Flink means external sinks are deduplicated automatically.
- Animation: **yes.** Event-time timeline with windows; an out-of-order event arriving after the watermark; counts updating.
- Prereqs: `sd.message-queues-vs-logs`.

**38. `sd.top-k-heavy-hitters` [now Tier 3 / question-only: `sd.q.design-top-k`; count-min sketch is niche for this audience, **[judgment → revised]**] — Top-K / heavy hitters at scale (count-min sketch vs exact aggregation)**
- Why [S]: Hello Interview Top-K breakdown; "trending hashtags/top songs" is a common prompt.
- Probes: exact counts via sharded counters + periodic heap merge; approximate via count-min sketch (overestimates only); time windows; hot-key counters.
- Misconceptions: a count-min sketch can return top-K by itself (it needs a heap alongside).
- Animation: yes. A CMS grid incremented by d hashes; a query taking the min across rows; per-shard heaps merging.
- Prereqs: `sd.stream-processing-and-windowing`, `sd.bloom-filters`.

**39. ~~`sd.change-data-capture`~~ — REMOVED (§2 ownership): owned by `de.change-data-capture`. Original notes kept for reference.** Change data capture and derived data (search indexes, caches, analytics)
- Why [J; DDIA Part III "derived data"] **[judgment → revised: do NOT create `sd.change-data-capture`; owned by `de.change-data-capture` per §2. `sd.transactional-outbox` links to it]**: The senior answer to keeping caches, search and warehouses in sync.
- Probes: log-based CDC (WAL/binlog) vs polling; ordering; backfills/snapshots; schema evolution.
- Misconceptions: CDC is real-time and lossless by default.
- Animation: moderate. The DB's WAL entries stream to Kafka, then to cache invalidation and a search-index updater. **Could merge into `sd.transactional-outbox` as a chapter.**
- Prereqs: `sd.transactional-outbox`.

**40. `sd.availability-and-slos` [text-first; **[judgment → confirmed]**] — Availability math: nines, SLOs/error budgets, redundancy and failure domains**
- Why [S]: Primer "Availability in numbers" (serial vs parallel availability).
- Probes: 99.9% ≈ 8.76 h/yr downtime, 99.99% ≈ 52.6 min/yr; serial components multiply (0.999² ≈ 0.998); redundancy in parallel; zones/regions as failure domains.
- Misconceptions: adding components increases availability (serially it decreases); "five nines" claimed with a single region.
- Animation: moderate. Availability blocks in series and in parallel, with numbers recomputing. Mostly **text + questions**.
- Prereqs: `sd.back-of-envelope-estimation`.

**41. `sd.multi-region-architecture` [now Tier 3] — Multi-region: active-passive vs active-active, data residency, geo-routing**
- Why [J] **[judgment → revised: demote to Tier 3; staff-level follow-up, covered by questions on replication lag and RPO/RTO]**: Senior/staff follow-up ("how do you survive a region loss?").
- Probes: RPO/RTO; async cross-region replication lag; write conflict handling; DNS/anycast failover; home-region per user.
- Misconceptions: active-active is simply better; failover is just DNS.
- Animation: moderate-yes. Two regions; region A fails; traffic shifts; un-replicated writes are lost (RPO > 0).
- Prereqs: `sd.replication`, `sd.cap-and-pacelc`.

**42. `sd.api-gateway-and-service-discovery` [text-first; **[judgment → confirmed]**] — API gateway, reverse proxy, service discovery**
- Why [S]: Primer "Reverse proxy", "Service discovery".
- Probes: what belongs at the gateway (auth, rate limits, routing, TLS) vs in services; client-side vs server-side discovery; health-aware registries.
- Misconceptions: the gateway should hold business logic.
- Animation: low. **Better as text + questions.**
- Prereqs: `sd.load-balancing`.

**43. `sd.read-heavy-scaling-playbook` [text-first; **[judgment → confirmed]**] — Scaling reads: indexes → caching → replicas → denormalization/materialized views**
- Why [S]: Hello Interview pattern "Scaling reads" (database optimization, horizontal scaling, intelligent caching; read traffic grows faster than writes).
- Probes: order of interventions and their costs; denormalization trade-offs; precomputed counters (like counts).
- Misconceptions: jump straight to sharding.
- Animation: moderate. A load meter dropping as each lever is applied. **Synthesis lesson; could be text-first.**
- Prereqs: `sd.caching-strategies`, `sd.replication`.

**44. `sd.write-heavy-scaling-playbook` [text-first; **[judgment → confirmed]**] — Scaling writes: sharding, batching, write-behind buffers, counters, LSM stores**
- Why [S]: Hello Interview pattern "Scaling writes" (sharding, batching, load management).
- Probes: batching and its latency cost; sharded counters for likes/views; queue-buffered writes; choosing write-optimized stores.
- Misconceptions: a queue in front of a DB increases its capacity (it smooths spikes; sustained load still needs capacity).
- Animation: yes. A single counter row hot-locked vs N sharded counters summed on read.
- Prereqs: `sd.sharding`, `sd.storage-engines-lsm-vs-btree`.

**45. ~~`sd.backpressure-and-load-shedding`~~ — MERGED into 23 / 22 (no standalone ID).** Backpressure, admission control and load shedding
- Why [S/J] **[judgment → revised: merge as a chapter of `sd.timeouts-retries-circuit-breakers` (load shedding) and `sd.async-job-processing` (bounded queues); no standalone ID]**: Primer "Back pressure"; flash-sale and Ticketmaster virtual waiting rooms.
- Probes: bounded queues; reject early vs queue forever; waiting rooms with tokens; priority shedding.
- Misconceptions: queueing is free; autoscaling handles spikes instantly.
- Animation: yes. Latency explodes with an unbounded queue, then a bounded queue with 503s keeps the p99 flat. **Could be a chapter of `sd.timeouts-retries-circuit-breakers`; merge if trimming.**
- Prereqs: `sd.async-job-processing`.

**46. `sd.distributed-cache-design` [**[judgment → confirmed]**] — Distributed cache internals: Redis/Memcached clustering, replication, eviction, persistence**
- Why [S]: Hello Interview "Distributed Cache" breakdown (Premium page listing); Redis appears in almost every design.
- Probes: Redis Cluster hash slots (16,384) vs client-side consistent hashing; replica failover and lost writes; single-threaded command execution; memory fragmentation; persistence (RDB/AOF).
- Misconceptions: Redis is durable like a DB by default; Redis Cluster uses consistent hashing (it uses fixed hash slots).
- Animation: moderate. Hash slots mapped to nodes, migrating a slot range during resharding.
- Prereqs: `sd.consistent-hashing`, `sd.caching-strategies`.

**47. `sd.notification-delivery` [now question-only: `sd.q.design-notification-system`; **[judgment → confirmed]**] — Notification systems: fan-out, provider integration (APNs/FCM), dedupe, preferences, retries**
- Why [S]: Xu Vol 1 notification system chapter; Hello Interview notification breakdown (Premium list).
- Probes: per-channel queues, user preferences/opt-outs, rate limiting per user, dedupe, templating, delivery tracking.
- Misconceptions: send synchronously from the request path.
- Animation: low-moderate. **Probably better as a case-study question** (`sd.q.design-notification-system`) reusing fan-out, queues and idempotency. Keep only if a gap appears.
- Prereqs: `sd.async-job-processing`, `sd.feed-fanout`.

**48. `sd.auth-sessions-jwt-oauth` — Authentication in system design: sessions vs JWT, OAuth2/OIDC flows, API keys (NEW, added in review)**
- Why [J, added in review]: "How do you authenticate users across stateless servers?" and "JWT vs session cookie" are routine at Indian product and service-company interviews; the existing file only mentions auth in passing.
- Probes: server-side session store vs signed token; JWT revocation problem and short expiry plus refresh tokens; OAuth2 authorization-code flow (with PKCE) in words; API keys vs tokens; where verification happens (gateway).
- Misconceptions: JWT is encryption (it is signed, payload readable); JWTs can be revoked instantly; OAuth is authentication (OIDC adds identity).
- Animation: moderate. Message-sequence chart of the authorization-code flow; cookie vs bearer token request path. Text-first acceptable.
- Prereqs: `sd.stateless-services-horizontal-scaling`.

**49. `sd.monolith-vs-microservices` — Monolith vs microservices: when to split, data ownership, cost of distribution (NEW, added in review)**
- Why [J, added in review]: A near-universal discussion question at service and product companies; the skip list bans microservices-by-default, so this lesson teaches the cost side (network failures, distributed transactions, ops overhead) and links to `sd.saga-pattern`, `sd.timeouts-retries-circuit-breakers`.
- Probes: database-per-service, sync vs async between services, when a modular monolith is right, team-boundary-driven splits.
- Misconceptions: microservices are always better; services sharing one DB are still decoupled.
- Animation: low-moderate. Text + comparison table + questions.
- Prereqs: `sd.api-gateway-and-service-discovery`.

### Tier 3 — Niche / optional (10 original; see additions and Skip moves in the table)

| ID | Title | Why optional | Animation? |
|---|---|---|---|
| `sd.clocks-and-ordering` (from Tier 2) | Clock skew, Lamport/vector clocks | **[judgment → revised]** rarely probed at this level | Yes: space-time diagram |
| `sd.multi-region-architecture` (from Tier 2) | Active-passive/active-active, RPO/RTO | **[judgment → revised]** staff-level follow-up | Moderate |
| `sd.top-k-heavy-hitters` (from Tier 2) | Top-K, count-min sketch | **[judgment → revised]** question-only | Yes |
| `sd.crdts-and-ot` | CRDTs vs operational transform (collaborative editing) | Only for the Google Docs prompt; deep and rarely probed beyond "OT vs CRDT trade-off" | Yes: two cursors' concurrent inserts converging |
| `sd.event-sourcing-cqrs` | Event sourcing and CQRS | Buzzword-prone; useful for ledgers/audit. **[judgment → revised: stays Tier 3 but is a common microservices question at service companies; question items first]** | Moderate: event log → rebuilt projections |
| `sd.gossip-and-failure-detection` | Gossip protocols, phi-accrual failure detection | Dynamo/Cassandra deep dives only | Yes: infection-style spread across nodes |
| `sd.video-streaming-abr` | Video transcoding pipeline and adaptive bitrate (HLS/DASH) | YouTube/Netflix only; mostly a DAG + CDN | Yes: segments and bitrate ladder switching on bandwidth drop |
| `sd.web-crawler-politeness` | Crawl frontier, politeness, dedupe | Single case study; better as a question | Low |
| `sd.merkle-trees` | Merkle trees for anti-entropy/sync | Fold into quorums or Dropbox sync | Yes: diffing hash trees |
| ~~`sd.distributed-file-systems`~~ | GFS/HDFS-style chunk servers + master | **[judgment → revised: moved to Skip]** dated for product rounds | — |
| `sd.observability` | Metrics, logs, traces, alerting on SLOs | Mentioned at wrap-up; rarely a deep dive | Low → text |
| ~~`sd.dns-and-anycast`~~ | DNS resolution, TTLs, anycast routing | **[judgment → revised: do not create; §2 says `cs.cdn-and-anycast` / `cs.dns-resolution` own it]** | — |
| ~~`sd.spanner-truetime`~~ | Externally consistent transactions with TrueTime | **[judgment → revised: moved to Skip]** staff-only | — |

---

## 3. Case studies

**Recommendation: questions, not concepts.** Format: `sd.q.design-<slug>`. Each answer is a structured rubric:
requirements (functional + 2–3 key NFRs) → core entities → API → high-level design → **2–3 named deep dives
linking to concept IDs** → common follow-ups and pitfalls. Recall-friendly prompts: "What breaks first at 10×?",
"Name the deep dive and the fix." Rationale [J]: case studies are compositions. Animating each one would duplicate
the building-block lessons and bloat the catalog, and interviewers explicitly penalize memorized end-to-end
designs (Blind "leetcodified" threads, Hello Interview "stop memorizing, start pattern matching"). Optional later:
one flagship "walkthrough" lesson (`sd.url-shortener-walkthrough`) demonstrating the delivery framework end to end.

Frequency ranking [S where noted, ordering is J]: social/feed, messaging, URL shortener, rate limiter and file
storage recur across every list (primer, Xu, prep-site rankings that cite about 350 FAANG-reported questions,
Hello Interview breakdowns). Booking/contention and proximity rose in prominence with Hello Interview and Xu Vol 2.

| # | Question ID | Prompt | Key deep dives (building blocks) |
|---|---|---|---|
| 1 | `sd.q.design-news-feed` | Twitter/Instagram/Facebook feed | `sd.feed-fanout`, `sd.cache-stampede-and-hot-keys`, `sd.sharding`, `sd.api-design` (cursor), `sd.blob-storage-and-uploads` (media) |
| 2 | `sd.q.design-chat-system` | WhatsApp/Messenger 1:1 + group | `sd.realtime-updates`, `sd.message-queues-vs-logs`, `sd.unique-id-generation` (ordering), `sd.clocks-and-ordering`, `sd.storage-engines-lsm-vs-btree`, offline delivery and acks |
| 3 | `sd.q.design-url-shortener` | TinyURL/Bitly | `sd.unique-id-generation` (base62: 62^7 ≈ 3.5×10^12), `sd.caching-strategies`, 301 vs 302 (301 is cached by browsers, so analytics are lost), `sd.back-of-envelope-estimation`, `sd.sharding` |
| 4 | `sd.q.design-rate-limiter` | Distributed API rate limiter | `sd.rate-limiting`, `sd.distributed-cache-design`, fail-open vs fail-closed, `sd.api-gateway-and-service-discovery` |
| 5 | `sd.q.design-ticketmaster` | Event booking with seat holds | `sd.contention-and-locking`, `sd.backpressure-and-load-shedding` (waiting room), `sd.idempotency-and-delivery-semantics`, `sd.search-inverted-index`, `sd.saga-pattern` (payment) |
| 6 | `sd.q.design-file-storage` | Dropbox/Google Drive sync | `sd.blob-storage-and-uploads` (chunking, presigned, resumable), `sd.realtime-updates` (sync notifications), conflict handling, `sd.merkle-trees` |
| 7 | `sd.q.design-video-platform` | YouTube/Netflix | `sd.blob-storage-and-uploads`, `sd.async-job-processing` (transcode DAG), `sd.cdn`, `sd.video-streaming-abr` |
| 8 | `sd.q.design-ride-sharing` | Uber/Lyft matching | `sd.geospatial-indexing`, high-frequency location writes (in-memory), `sd.contention-and-locking` (one driver, one ride), `sd.realtime-updates` |
| 9 | `sd.q.design-proximity-service` | Yelp/nearby places | `sd.geospatial-indexing`, `sd.read-heavy-scaling-playbook`, `sd.search-inverted-index` |
| 10 | `sd.q.design-notification-system` | Multi-channel notifications | `sd.async-job-processing`, `sd.feed-fanout`, `sd.idempotency-and-delivery-semantics`, `sd.rate-limiting` |
| 11 | `sd.q.design-ad-click-aggregator` | Real-time click counts for billing | `sd.stream-processing-and-windowing`, `sd.idempotency-and-delivery-semantics` (dedupe clicks), reconciliation, `sd.write-heavy-scaling-playbook` |
| 12 | `sd.q.design-top-k` | Trending/top-K songs or hashtags | `sd.top-k-heavy-hitters`, `sd.stream-processing-and-windowing` |
| 13 | `sd.q.design-key-value-store` | Dynamo-style KV store (infra track) | `sd.consistent-hashing`, `sd.quorums-and-leaderless-replication`, `sd.clocks-and-ordering`, `sd.gossip-and-failure-detection` |
| 14 | `sd.q.design-web-crawler` | Crawler | `sd.bloom-filters`, politeness queues, `sd.async-job-processing`, DNS caching |
| 15 | `sd.q.design-typeahead` | Search autocomplete | Trie / prefix → top-K precompute, `sd.caching-strategies`, `sd.cdn`, sampling of query logs |

Ranks 1–10 are core. 11–15 are strong second-wave (Xu Vol 2 and Hello Interview staples; KV store and crawler
are mainly infra-track). Further candidates if demanded: payment system, hotel reservation, metrics monitoring,
Google Docs (`sd.crdts-and-ot`), distributed job scheduler, LeetCode-style online judge, stock exchange (Xu Vol 2 ch 13).

---

## 4. Fluff / skip list

- **Reciting CAP unprompted / "pick 2 of 3".** Interviewers call it a negative signal. Teach the trade-off per operation instead (`sd.cap-and-pacelc` covers it correctly).
- **Vendor name-dropping without justification** ("use Kafka, Cassandra, Redis"). Interviewers probe the why (Fahim ul Haq / Educative). Teach mechanisms, and treat vendors as examples.
- **Microservices-by-default / Kubernetes / service mesh deep dives.** Rarely evaluated; they burn interview time.
- **Precise estimation arithmetic.** Orders of magnitude only; skip exhaustive capacity tables (Blind interviewers skip estimation entirely).
- **Lambda vs Kappa architecture.** A dated taxonomy; windowing and reprocessing cover the substance.
- **Hadoop/MapReduce internals, HDFS.** Dated for product rounds (Tier 3 at most).
- **OSI 7-layer recitation.** Only the L4 vs L7 distinction matters (inside `sd.load-balancing`).
- **Paxos proofs / Byzantine fault tolerance / blockchain.** Not asked outside niche roles; Raft intuition suffices.
- **Spanner/TrueTime, GFS/HDFS-style file systems** (moved from Tier 3 to Skip: staff-only or dated; see the Tier 3 table).
- **Low-level / object-oriented design** is out of scope for `sd.*` (flag to the coordinator: it is heavily asked at Indian product companies, so a separate `lld.` domain may be worth considering).
- **"Add a cache/queue/shard" as reflexes.** Every lesson should teach the cost side; don't create "benefits of X" concepts.
- **REST vs GraphQL holy wars.** One comparison table in `sd.api-design`; no standalone concept.
- **Multi-cloud / vendor-agnosticism.** No interview signal.
- **SOLID/OOD in HLD rounds.** Belongs to low-level design, a separate domain if ever needed.
- **Separate concepts for each NoSQL product.** One `sd.choosing-a-datastore` plus access-pattern modeling is enough.
- **Memorized full case-study architectures as lessons.** Penalized when requirements change; use questions.

---

## 5. Interview question seeds (conceptual, `sd.q.*`)

1. `sd.q.cache-aside-stale-race`: "With cache-aside and delete-on-write, how can the cache still end up stale? How do you fix it?" (read-miss/set race; leases, versions, TTL)
2. `sd.q.mod-n-vs-ring-remap`: "You have 10 cache nodes using hash mod N and add one. Roughly what fraction of keys move? With a consistent-hash ring?" (≈10/11 vs ≈1/11)
3. `sd.q.hot-key-expiry`: "A celebrity's profile key expires under 200k RPS. Walk through what happens and three mitigations." (stampede; single-flight, lock, early refresh, replicated hot keys)
4. `sd.q.exactly-once-myth`: "Your consumer must charge a card exactly once from a Kafka topic. What guarantee do you actually get and how do you get the effect?" (at-least-once + idempotency key / dedupe table)
5. `sd.q.dual-write-event`: "After writing an order to Postgres you publish OrderCreated to Kafka. What can go wrong and what's the standard fix?" (outbox/CDC)
6. `sd.q.lock-ttl-gc-pause`: "A worker holds a Redis lock with a 10 s TTL and pauses for 15 s in GC. What happens and how do you make it safe?" (fencing tokens checked by the storage layer)
7. `sd.q.fixed-window-burst`: "A fixed-window limiter allows 100 req/min. Show how a client sends 200 in two seconds. Which algorithm avoids it?" (boundary burst; sliding window counter / token bucket)
8. `sd.q.read-your-writes-replica`: "A user edits their bio and refreshes, but sees the old one. Why, and name two fixes." (replica lag; read from leader for T seconds, LSN/session tokens)
9. `sd.q.websocket-routing`: "User A on gateway 1 messages user B on gateway 7. How does the message get there, and what if B is offline?" (connection registry, pub/sub, store-and-forward, sequence numbers)
10. `sd.q.offset-vs-cursor-pagination`: "Why does offset pagination break on a live feed? Design the cursor." (inserts shift rows; cursor on (created_at, id))
11. `sd.q.quorum-not-linearizable`: "N=3, W=2, R=2. Is this linearizable? Give a counterexample." (sloppy quorum, concurrent writes + LWW, failed partial writes)
12. `sd.q.raft-commit-rule`: "A Raft leader sees an entry from a previous term on a majority. Can it mark it committed? Why or why not?" (no; must commit a current-term entry; Figure 8)
13. `sd.q.fanout-celebrity`: "Fan-out on write works until a user with 50M followers posts. What do you do?" (hybrid push/pull, merge at read)
14. `sd.q.retry-amplification`: "Three service tiers each retry 3 times. A database slows down. What happens to its load?" (3 attempts per tier gives 3³ = 27× at the bottom, 4 attempts gives 64×; backoff + jitter, retry budgets, circuit breakers)
15. `sd.q.estimate-qps-storage`: "100M DAU, 2 posts/day, 1 KB each, read:write 100:1. Estimate write QPS, peak read QPS and yearly storage." (≈2.3k write QPS, ~230k reads avg, ×peak factor; ~73 TB/yr before replication)

---

## 6. Sources

Fetched in full:
- https://github.com/donnemartin/system-design-primer: full topic index (CAP, consistency/availability patterns, CDN push/pull, LB L4/L7, cache update strategies, asynchronism/back pressure, availability numbers) and its 8 solved questions.

Read via search-result snippets (direct fetch blocked by the session network):
- https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts: core concepts include scaling, API design, caching, CAP, consistent hashing, data modeling.
- https://www.hellointerview.com/learn/system-design/in-a-hurry/key-technologies: core DB (Postgres/MySQL default), blob storage, queues, ZooKeeper, time-series, vector DBs.
- https://www.hellointerview.com/learn/system-design/in-a-hurry/patterns: patterns: real-time updates (two hops), contention, scaling reads/writes, long-running tasks (job ID + DLQ).
- https://hellointerview.substack.com/p/what-your-system-design-interviewer: rubric of problem navigation, solution design, technical excellence/trade-offs, communication.
- https://hellointerview.com/learn/system-design/patterns/dealing-with-contention and https://www.hellointerview.com/learn/system-design/problem-breakdowns/ticketmaster: optimistic concurrency vs TTL seat locks.
- https://www.hellointerview.com/premium: breakdown list including Yelp, Instagram, Strava, Distributed Cache, Payments, Notifications, Flash Sale; Dropbox, Top-K, Ad Click Aggregator.
- https://hellointerview.substack.com/p/stop-memorizing-start-pattern-matching: anti-memorization framing.
- https://www.hellointerview.com/blog/meta-system-vs-product-design and https://www.teamblind.com/post/meta-product-architecture-interview-zkuq0mgs: Meta product-architecture round emphasizes APIs and data modeling.
- https://www.goodreads.com/book/show/35158217 and https://bookbot.com/g/8650174: Xu Vol 1 chapter titles (scale, estimation, framework, consistent hashing, KV store, URL shortener, autocomplete, YouTube, Drive).
- https://blog.bytebytego.com/p/system-design-interview-books-volume: Xu Vol 2 chapters (proximity, nearby friends, maps, message queue, metrics, ad click aggregation, hotel reservation, stock exchange).
- https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html and the O'Reilly DDIA 2e pages: DDIA 2e chapter titles (trade-offs, data models, storage, encoding, transactions, consistency and consensus, streaming).
- https://nextpath.substack.com/p/stop-talking-about-the-cap-theorem: interviewer reports CAP raised in about 8/10 interviews, often misapplied.
- https://designgurus.substack.com/p/why-knowing-cap-theorem-wont-help: CAP is baseline, not a differentiator.
- https://dev.to/fahimulhaq/how-not-to-design-netflix-in-your-45-minute-system-design-interview: buzzword name-dropping gets probed.
- https://www.designgurus.io/blog/system-design-interview-mistakes: skipping requirements as the top mistake.
- https://www.teamblind.com/post/is-back-of-the-envelope-estimation-expectedrequired-in-a-system-design-interview-8hhizas2 (and related Blind threads): interviewers split on estimation; many skip it.
- https://www.teamblind.com/post/system-design-interviews-have-become-leetcodified-b7igeeck and https://www.teamblind.com/post/poll-have-system-design-interviews-degenerated-to-being-pointless-potentially-even-more-than-leetcode-kbkcjqkp: template-answer fatigue.
- https://igotanoffer.com/blogs/tech/system-design-interviews: ranking built from about 350 FAANG-reported questions; social and business-domain prompts dominate.
- https://designgurus.substack.com/p/30-system-design-interview-questions: social and messaging categories most common (vendor claim).
- https://en.wikipedia.org/wiki/Cache_stampede, https://blog.cloudflare.com/sometimes-i-cache/, https://redis.antirez.com/fundamental/cache-stampede-prevention.html: stampede mitigations; XFetch (VLDB 2015).
- https://www.confluent.io/blog/dual-write-problem/ and https://developers.redhat.com/articles/2021/07/30/avoiding-dual-writes-event-driven-applications: dual-write problem, outbox gives at-least-once.
- https://en.wikipedia.org/wiki/PACELC_theorem and https://cs.umd.edu/~abadi/papers/abadi-pacelc.pdf: PACELC origin; Dynamo/Cassandra PA/EL; 2018 formal proof.
- https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html and https://www.antirez.com/news/101: fencing tokens; efficiency vs correctness locks; the Redlock debate.
- https://stripe.com/blog/idempotency and https://docs.stripe.com/api/idempotent_requests: idempotency keys; stored first response; retries with backoff and jitter.
- https://cs145.stanford.edu/Module4C-End-to-End-TM/problem-solving.html: Ticketmaster lock-scope narrowing case.

From expert knowledge (not fetched this session; verify before stating specifics in lessons): Raft paper
(Ongaro & Ousterhout 2014: randomized 150–300 ms timeouts, Figure 8 commit rule); Facebook "Scaling Memcache"
(NSDI 2013, leases); Amazon Dynamo paper (2007); AWS Architecture Blog "Exponential Backoff and Jitter";
RFC 9562 (UUIDv7, 2024); Twitter Snowflake bit layout; Redis Cluster 16,384 hash slots.
