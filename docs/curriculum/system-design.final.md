# System Design (prefix `sd`) — FINAL curriculum

## Audience & scope
- Serves a fresher who has never designed a system and must reach the point of answering "what is a load balancer / horizontal vs vertical scaling / SQL vs NoSQL / what is caching", then the 2-8 yr level (replication, sharding, queues, consistency, rate limiting, idempotency, microservices trade-offs, observability) and a thin senior layer (consensus, sagas, multi-region).
- `content/system-design/` holds only `domain.json`; every "maps to existing" is `—`. Tier-1 ids from `docs/CONCEPT_PRIORITIES.md` are kept where the concept survived: `sd.cdn`, `sd.sharding`, `sd.consistent-hashing`, `sd.rate-limiting`, `sd.cache-aside`.
- Case studies (URL shortener, news feed, chat, ticketing...) are NOT concepts; they are question items (`sd.q.design-*`) that name the concepts they exercise.
- Topics owned by other domains are referenced as prerequisites or question seeds only, never duplicated: HTTP/REST/DNS/TCP/TLS/cookies/websockets (cs), indexes/normalization/transactions/locking (sql), Kafka/CDC/dead-letter queues/message-queue-vs-log (de), containers vs VMs and OLTP vs OLAP on AWS (aws).
- Excluded: vendor tours, low-level design/OOD, Paxos/BFT/blockchain, latency-number memorisation, REST-vs-GraphQL wars, Kubernetes/Terraform specifics.
- Question seeds: F fresher, M mid, S senior. Every B and I concept has at least one (F) seed.

## Learning path
- M1 Client-server and APIs: a request's journey, APIs, REST design, pagination, sync vs async.
- M2 Scaling and load balancing: vertical vs horizontal, stateless services, load balancers, availability.
- M3 Caching and CDN: strategies, eviction, invalidation, stampede, CDN.
- M4 Data stores: SQL vs NoSQL, NoSQL families, choosing a store, search, blobs.
- M5 Replication: copies of data, lag, failover.
- M6 Partitioning and sharding: shard keys, consistent hashing, unique IDs, scaling a database step by step.
- M7 Consistency and distributed basics: CAP, eventual vs strong, quorums, consensus, distributed transactions.
- M8 Queues and async processing: queues, pub/sub, delivery semantics, idempotency, outbox.
- M9 Reliability and protection: timeouts, retries, circuit breakers, rate limiting, redundancy, disaster recovery, deployments.
- M10 Architecture styles: monolith vs microservices, gateway, discovery.
- M11 Security basics: authn vs authz, passwords, JWT, OAuth, common attacks.
- M12 Observability: logs/metrics/traces, SLOs, percentiles.
- M13 Estimation and design patterns: back-of-envelope, real-time, fan-out, geo, autocomplete, the interview framework.

## Concepts
All prerequisites are full ids (`sd.*` in this file, plus the cross-domain ids listed under "Cross-domain id requests").

### M1 Client-server and APIs
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.client-server-model | Client and server | B | — | yes | (F) What is the client-server model? (F) What happens when you open a website? | — | A browser sends a request arrow to a server box and a response returns, with the steps of opening a website numbered [S] |
| sd.what-is-an-api | What an API is | B | sd.client-server-model | yes | (F) What is an API? (F) API vs library? | — | A waiter analogy turned diagram: an app sends a defined request to an API menu and receives structured data back [S] |
| sd.sync-vs-async-communication | Synchronous vs asynchronous communication | B | sd.client-server-model | yes | (F) Synchronous vs asynchronous calls? | — | A caller waiting idle for a reply vs a caller continuing work and getting a callback later [S] |
| sd.rest-resource-design | Designing REST resources and status codes | I | sd.what-is-an-api, cs.rest-principles, cs.http-methods | yes | (F) How would you design URLs for a blog API? (F) Which status code for "created", "not found", "invalid input"? | — | Blog URLs /posts and /posts/42 with a verb and status-code panel (201 created, 404 not found, 400 bad input) lighting per request [M] |
| sd.pagination | Pagination: offset vs cursor | I | sd.rest-resource-design | yes | (F) Why paginate an API? (M) Offset vs cursor pagination? | — | A long list served as pages by offset (rows shift when data is inserted) vs a cursor bookmark that stays stable [M] |
| sd.api-versioning | Versioning and backward compatibility | I | sd.rest-resource-design | yes | (F) Why do APIs need versions? (M) How do you change an API without breaking clients? | — | Old and new clients calling /v1 and /v2 while a field is added without breaking old clients [S] |
| sd.rpc-and-grpc | RPC and gRPC | I | sd.what-is-an-api | yes | (F) What is an RPC? (M) REST vs gRPC? | — | A local-looking function call travelling as a compact binary message to a remote service, compared with a JSON REST call [S] |

### M2 Scaling and load balancing
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.scalability-basics | What scalability means | B | sd.client-server-model, cs.latency-bandwidth-throughput | yes | (F) What does it mean for a system to scale? (F) Scalability vs performance? | — | A load graph rising while a system A degrades and a system B adds capacity and stays flat [S] |
| sd.vertical-vs-horizontal-scaling | Vertical vs horizontal scaling | B | sd.scalability-basics | yes | (F) Horizontal vs vertical scaling? (F) Why not just buy a bigger machine? | — | One server growing bigger until it hits a ceiling vs many equal servers added side by side [M] |
| sd.single-point-of-failure | Single point of failure | B | sd.vertical-vs-horizontal-scaling | yes | (F) What is a single point of failure and how do you remove one? | — | A diagram with one component glowing red that takes everything down, then a duplicate added to remove it [S] |
| sd.stateless-services-horizontal-scaling | Stateless vs stateful services (and sticky sessions) | B | sd.vertical-vs-horizontal-scaling | yes | (F) Why should web servers be stateless? (M) Where does session state go then? (M) What are sticky sessions? | — | A user's session stuck on one server vs sessions moved to a shared store so any server can answer [M] |
| sd.load-balancer | What a load balancer is | B | sd.stateless-services-horizontal-scaling | yes | (F) What is a load balancer and why use one? (M) Is the load balancer itself a single point of failure? | — | Requests arrive at a balancer box and fan out across healthy servers [M] |
| sd.sticky-sessions | Sticky sessions | I | sd.load-balancer | yes | (F) What are sticky sessions and why avoid them? (M) What breaks when the server dies? | — | Users pinned to one server by a cookie; when it dies their session is lost, and the load becomes uneven [S] |
| sd.load-balancing | Load-balancing algorithms | B | sd.load-balancer | yes | (F) Round robin vs least connections? (M) What is IP hash / sticky routing? | — | The same ten requests distributed by round robin, least connections and IP hash, with server load bars [M] |
| sd.health-checks-and-failover | Health checks and failover | I | sd.load-balancer | yes | (F) How does a load balancer know a server is down? | — | The balancer pings servers, one stops answering, turns red and is removed from rotation [S] |
| sd.l4-vs-l7-load-balancing | Layer 4 vs layer 7 load balancing | I | sd.load-balancer, cs.tcp-vs-udp | yes | (F) What is the difference between an L4 and an L7 load balancer? | — | An L4 balancer sees only IP and port; an L7 one reads the URL and routes /api and /images to different pools [S] |
| sd.reverse-proxy | Reverse proxy vs forward proxy | B | sd.client-server-model | yes | (F) Forward vs reverse proxy? (F) Reverse proxy vs load balancer? | — | Forward proxy sits in front of clients, reverse proxy in front of servers, shown as two mirrored diagrams [S] |
| sd.autoscaling | Autoscaling | I | sd.stateless-services-horizontal-scaling | yes | (F) What is autoscaling? (M) What metric would you scale on? | — | A traffic spike makes servers appear automatically and disappear when it falls, following a metric threshold [S] |
| sd.availability-and-nines | Availability and the nines | B | sd.single-point-of-failure | yes | (F) What does 99.9% availability mean in downtime? (F) Reliability vs availability vs scalability? | — | A year timeline where 99%, 99.9% and 99.99% show downtime shrinking from days to minutes [S] |
| sd.global-load-balancing | DNS and geographic routing | I | sd.load-balancer, cs.dns-resolution | yes | (F) How do you send users to the nearest data centre? | — | Users around a world map routed by DNS to the nearest data centre, with a failed region bypassed [S] |

### M3 Caching and CDN
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.what-is-caching | What caching is, why it works, hit ratio | B | sd.client-server-model, cs.latency-bandwidth-throughput | yes | (F) What is caching? (F) Why does it make systems faster? (F) What is a cache hit ratio? | — | A fast small shelf in front of a slow warehouse: hits return instantly, misses fetch and fill the shelf [M] |
| sd.cache-hit-ratio | Hit ratio and locality | B | sd.what-is-caching | yes | (F) What is a cache hit ratio? (M) What makes data cache-friendly? | — | A hit/miss counter with the ratio bar; making hot items cacheable raises the ratio and drops latency [S] |
| sd.ttl-expiry | TTL and expiry | B | sd.what-is-caching | yes | (F) What is a TTL and how do you pick one? | — | Cache entries with countdown timers that vanish at zero, a short vs long TTL staleness trade-off [S] |
| sd.cache-aside | Cache-aside (lazy loading) | B | sd.what-is-caching | yes | (F) How does cache-aside work? (F) What happens on a cache miss? | — | App checks cache, on miss reads the database, stores the result, and next request hits [M] |
| sd.read-through-write-through | Read-through and write-through | I | sd.cache-aside | yes | (F) Read-through vs cache-aside? (F) What is write-through? | — | The cache itself fetches on a miss (read-through) and every write goes to cache and database together (write-through) [M] |
| sd.write-back-write-around | Write-back and write-around | I | sd.read-through-write-through | yes | (F) Write-back vs write-through trade-off? (M) What is the risk of write-back? | — | Writes land in the cache and flush later in batches (write-back, with a crash losing data) vs bypass the cache (write-around) [M] |
| sd.eviction-policies | Eviction: LRU, LFU, FIFO | B | sd.what-is-caching | yes | (F) What is LRU? (F) LRU vs LFU? (F) What happens when the cache is full? | — | A full cache with LRU evicting the least recently used and LFU the least frequently used, same access sequence [M] |
| sd.cache-write-policies | Write-through, write-back, write-around, read-through | I | sd.cache-aside | yes | (F) Write-through vs write-back? (M) What is the risk of write-back? | — | Four write policies run on one write: where the data lands, when the database is updated, and the risk of each [M] |
| sd.cache-invalidation | TTL and cache invalidation | I | sd.cache-aside | yes | (F) What is a TTL and how do you pick one? (M) How do you keep cache and database consistent? | — | A database row changes and a stale cache entry is purged, expired by TTL or updated, with a window of staleness shown [M] |
| sd.distributed-cache | Local vs distributed cache | I | sd.cache-aside | yes | (F) In-process cache vs Redis? (F) Redis vs Memcached? | — | An in-process cache per server (duplicated, inconsistent) vs one shared Redis cluster all servers use [S] |
| sd.cache-stampede-and-hot-keys | Cache stampede and hot keys | I | sd.cache-invalidation | yes | (F) What is a cache stampede? (M) How do you prevent it? | — | A popular key expires and a thousand requests hit the database at once; a lock or early refresh stops it [M] |
| sd.cdn | CDN | B | sd.what-is-caching, cs.dns-resolution | yes | (F) What is a CDN and why use one? (F) What does a CDN cache? (M) Push vs pull CDN? | — | Users around the globe fetching files from nearby edge servers that pull from a distant origin on first miss [M] |
| sd.cdn-cache-control | CDN freshness: Cache-Control and purging | I | sd.cdn, cs.http-semantics-caching | yes | (F) What is cache busting? (M) How do you update a file already cached on a CDN? | — | A file cached at the edge with a max-age timer; a versioned filename or purge makes edges fetch the new copy [S] |

### M4 Data stores
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.sql-vs-nosql | SQL vs NoSQL | B | sql.relational-model | yes | (F) SQL vs NoSQL: when do you pick which? (F) Does NoSQL mean no schema? | — | The same data as normalised tables with joins vs a self-contained document, and scaling and schema differences listed [M] |
| sd.key-value-stores | Key-value stores | B | sd.sql-vs-nosql | yes | (F) What is a key-value store and when is it a fit? | — | A hash-table-like store: put and get by key with instant lookups, and what cannot be queried [S] |
| sd.document-databases | Document databases | B | sd.sql-vs-nosql | yes | (F) What is a document database? (M) Embed vs reference? | — | A nested JSON document holding a user with orders embedded, vs referenced by ids [S] |
| sd.wide-column-stores | Wide-column stores | I | sd.sql-vs-nosql | yes | (F) What is a wide-column store like Cassandra good at? (M) How is data laid out? | — | A row key mapping to sparse columns grouped in families, with writes appended across a cluster [M] |
| sd.graph-databases | Graph databases | I | sd.sql-vs-nosql | yes | (F) When would you use a graph database? | — | Friends-of-friends traversal hopping along edges in a graph vs a self-join cost in SQL [S] |
| sd.nosql-families | Wide-column and graph databases | I | sd.sql-vs-nosql | yes | (F) When would you use a graph database? (M) What is a wide-column store like Cassandra good at? | — | Four store families (key-value, document, wide-column, graph) as icons with the query shape each fits [S] |
| sd.denormalization-tradeoffs | Denormalization for reads | I | sql.normalization-and-keys, sd.sql-vs-nosql | yes | (F) What is denormalization and when would you do it? (M) What is the cost on writes? | — | A join of two tables replaced by one wide copy: fast reads, but updating a name must touch many rows [S] |
| sd.acid-vs-base | ACID vs BASE | I | sql.what-is-a-transaction, sd.sql-vs-nosql | yes | (F) ACID vs BASE? (M) Do NoSQL databases support transactions? | — | A transfer succeeding atomically on one side vs temporarily inconsistent but eventually converging replicas on the other [M] |
| sd.choosing-a-datastore | Choosing a datastore | I | sd.key-value-stores, sd.document-databases, sd.nosql-families | yes | (F) What would make you pick SQL over NoSQL? (M) Which database for a chat app, a ledger, analytics? | — | A decision flow from workload questions (relationships, scale, latency, query shape) to a datastore choice [M] |
| sd.time-series-storage | Time-series storage and downsampling | A | sd.sql-vs-nosql | yes | (M) How would you store metrics from a million servers? (S) How do downsampling and retention work? | — | Metric points arriving by time with recent data kept fine-grained and old data downsampled and expired [M] |
| sd.object-storage-and-blobs | Object / blob storage | B | sd.client-server-model | yes | (F) Where do you store images and videos? (F) Why not in the database? | — | Files stored as objects in buckets with keys and metadata, the database holding only the URL [S] |
| sd.search-and-inverted-index | Search and the inverted index | I | sd.sql-vs-nosql | yes | (F) Why not LIKE '%word%'? (M) How does full-text search work? | — | Documents tokenised into an index mapping each word to the documents containing it, answering a query by lookup [M] |
| sd.connection-pooling | Connection pooling | I | sd.sql-vs-nosql | yes | (F) What is a connection pool and why use one? | — | Requests borrowing and returning a few open database connections instead of opening a new one each time [S] |

### M5 Replication
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.replication-basics | Why replicate data | B | sd.single-point-of-failure | yes | (F) What is database replication and why do it? (F) Replication vs backup? | — | A primary copy replicated to others, and a node failure leaving the data still available [S] |
| sd.leader-follower-replication | Leader-follower replication | B | sd.replication-basics | yes | (F) How does leader-follower replication work? (F) What is a read replica? | — | Writes go to the leader, which streams changes to followers that serve reads [M] |
| sd.sync-vs-async-replication | Synchronous vs asynchronous replication | I | sd.leader-follower-replication | yes | (F) Sync vs async replication: what is the trade-off? | — | A write waits for follower acks (safe but slow) vs returns at once and replicates behind (fast but can lose data) [M] |
| sd.replication-lag | Replication lag and read-your-writes | I | sd.sync-vs-async-replication | yes | (F) Why might a user not see their own update right away? (M) How do you fix it? | — | A user updates a profile, the next read hits a lagging replica and shows old data; reading from the leader fixes it [M] |
| sd.replica-failover | Failover and split brain | I | sd.leader-follower-replication | yes | (F) What happens when the leader dies? (M) What is split brain? | — | The leader crashes, a follower is promoted, and a revived old leader causes split brain [M] |
| sd.multi-leader-replication | Multi-leader replication | A | sd.replication-lag | yes | (M) When would you use multi-leader? (S) How are write conflicts resolved? | — | Two data centres each accepting writes and syncing to each other, with a conflicting edit appearing [M] |
| sd.leaderless-and-quorums | Leaderless replication and quorums | A | sd.replication-lag | yes | (M) What does R + W > N guarantee? (S) What are read repair and hinted handoff? | — | A write goes to N replicas and succeeds with W acks; a read of R replicas overlaps and sees the latest [M] |
| sd.multi-leader-and-leaderless | Multi-leader and leaderless replication | A | sd.replication-lag | yes | (M) When would you use multi-leader? (S) How are write conflicts resolved? | — | Three replication topologies compared on a single conflicting write [M] |
| sd.crdts-and-conflict-resolution | Conflict resolution and CRDTs | A | sd.multi-leader-and-leaderless | yes | (M) How do you resolve conflicting writes? (S) What is a CRDT? | — | Two replicas edit the same counter or set offline, then merge deterministically without conflict [M] |

### M6 Partitioning and sharding
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.sharding | Sharding | B | sd.replication-basics | yes | (F) What is sharding? (F) Sharding vs replication? (F) Sharding vs partitioning? | — | One big table split by key range into shards on different servers, each holding a part [M] |
| sd.partition-key-choice | Choosing a shard key and avoiding hot shards | I | sd.sharding | yes | (F) What makes a shard key good or bad? (M) What is a hot partition and how do you fix it? | — | Good key spreads rows evenly across shards, bad key (e.g. country or date) piles them on one [M] |
| sd.hot-shards | Hot shards and skew | I | sd.partition-key-choice | yes | (F) What is a hot partition? (M) How do you fix it? | — | One shard glowing as a celebrity key overloads it; salting the key spreads the load [M] |
| sd.range-vs-hash-partitioning | Range vs hash partitioning | I | sd.sharding | yes | (F) Range vs hash sharding? | — | Same keys placed by ranges (ordered, hot spots) vs by hash (even, no range scans) [M] |
| sd.consistent-hashing | Consistent hashing | I | sd.range-vs-hash-partitioning | yes | (F) What breaks when you add a server with hash mod N? (M) What are virtual nodes? | — | A hash ring where adding a node moves only a slice of keys, versus mod N moving almost all [M] |
| sd.resharding | Rebalancing and resharding | A | sd.consistent-hashing | yes | (M) How do you add a shard without downtime? (S) How do you move data safely while serving traffic? | — | A shard splits while traffic continues, with keys copied in the background then the routing flipped [M] |
| sd.cross-shard-queries | Cross-shard queries and joins | I | sd.sharding | yes | (F) What is hard about joins across shards? | — | A query needing data from two shards must scatter, gather and merge, costing latency [S] |
| sd.unique-id-generation | Unique ID generation | I | sd.sharding | yes | (F) Why can't each server just use auto-increment? (M) UUID vs auto-increment vs Snowflake? | — | Three servers each issuing IDs: collisions with auto-increment, a Snowflake id built from time, machine and sequence bits [M] |
| sd.url-shortening-ids | Short codes and collisions (URL shortener pattern) | I | sd.unique-id-generation | yes | (F) How do you generate short URL codes? (M) Hash vs counter vs random: collision handling? | — | A counter converted to base62 gives a short code, with collisions from hashing shown vs sequence ids [M] |
| sd.cache-and-db-scaling-ladder | Scaling a database step by step | I | sd.vertical-vs-horizontal-scaling, sd.cache-aside, sd.leader-follower-replication, sd.sharding | yes | (F) Your database is slow: what do you try, in order? | — | A ladder of steps (index, cache, replicas, partition, shard) lit in order as load grows [M] |

### M7 Consistency and distributed basics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.what-is-a-distributed-system | Distributed systems and why they are hard | B | sd.client-server-model | yes | (F) What is a distributed system? (F) Name some things that can go wrong. | — | Several machines exchanging messages, with a failure, a slow link and a lost message highlighted [S] |
| sd.network-failures-and-partitions | Network failures and partitions | I | sd.what-is-a-distributed-system | yes | (F) What is a network partition? | — | A network splits into two groups that cannot talk while both keep running [M] |
| sd.clocks-and-ordering | Clocks and ordering of events | A | sd.what-is-a-distributed-system | yes | (M) Why can't you trust wall-clock time across servers? (S) Logical vs physical clocks? | — | Two servers' wall clocks disagree so events order wrongly, then logical counters (Lamport) order them correctly [M] |
| sd.gossip-and-failure-detection | Heartbeats and failure detection | A | sd.what-is-a-distributed-system | yes | (M) How does a cluster detect a dead node? (S) What is gossip? | — | Nodes exchanging heartbeats, a silent node being suspected and the news spreading by gossip [M] |
| sd.strong-vs-eventual-consistency | Strong vs eventual consistency | B | sd.replication-lag | yes | (F) Strong vs eventual consistency? (F) When is eventual consistency acceptable? | — | A write then reads from two replicas: strong shows the new value everywhere at once, eventual shows a brief mismatch then converges [M] |
| sd.consistency-models | The consistency models ladder | A | sd.strong-vs-eventual-consistency | yes | (M) What is causal, read-your-writes and monotonic consistency? (S) Linearizability vs serializability? | — | A ladder from linearizable to causal to read-your-writes to eventual, each with an example anomaly it allows [M] |
| sd.cap-and-pacelc | CAP theorem (and PACELC) | I | sd.network-failures-and-partitions, sd.strong-vs-eventual-consistency | yes | (F) State the CAP theorem. (M) Why can't you have all three? (M) Is a given database CP or AP? | — | A partition occurs and the system must choose between answering (available) or refusing to stay consistent [M] |
| sd.quorum-intuition | Quorums and majority | I | sd.multi-leader-and-leaderless | yes | (F) Why do clusters use an odd number of nodes? (M) What does R + W > N guarantee? | — | Five nodes voting where any majority overlaps, so two conflicting majorities cannot exist [M] |
| sd.leader-election | Leader election | A | sd.quorum-intuition | yes | (M) How does a cluster pick a leader? (S) How do terms prevent two leaders? | — | Nodes time out, a candidate requests votes and wins a majority to become leader [M] |
| sd.consensus-raft | Leader election and consensus intuition (Raft) | A | sd.quorum-intuition | yes | (M) What problem does consensus solve? (S) Walk through a Raft election. | — | A Raft cluster electing a leader and replicating a log entry committed once a majority acknowledges [L] |
| sd.two-phase-commit | Two-phase commit | A | sql.what-is-a-transaction, sd.what-is-a-distributed-system | yes | (M) How do you do a transaction across two databases? (S) Downsides of 2PC? | — | A coordinator asks all participants to prepare, then commits on unanimous yes; one no or a crash blocks [M] |
| sd.saga-pattern | Saga pattern | A | sd.two-phase-commit | yes | (M) What is a saga and a compensating action? | — | A chain of local transactions with compensating actions running backward when a step fails [M] |

### M8 Queues and async processing
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.message-queue | Message queue | B | sd.sync-vs-async-communication | yes | (F) What is a message queue and why use one? (F) Name a use case. | — | Producers push messages into a queue and a consumer takes them off at its own pace [M] |
| sd.producers-and-consumers | Producers, consumers, competing consumers | B | sd.message-queue | yes | (F) How do you scale consumers? | — | More consumers added to one queue share the messages, each message to one consumer [S] |
| sd.pub-sub | Publish/subscribe | B | sd.message-queue | yes | (F) Queue vs pub/sub? | — | One published event fanned out to every subscriber, in contrast to a queue giving each message to one worker [S] |
| sd.idempotency | Idempotency | B | cs.http-methods | yes | (F) What is idempotency? (F) Which HTTP methods are idempotent? (M) How do you make a payment API safe to retry? | — | The same payment request sent twice with one key charging once, vs without a key charging twice [M] |
| sd.delivery-semantics | At-most / at-least / exactly-once delivery and idempotent consumers | I | sd.message-queue, sd.idempotency | yes | (F) Explain at-least-once delivery. (M) Is exactly-once possible? | — | A message lost, delivered once or duplicated under at-most, at-least and exactly-once, with ack timing [M] |
| sd.idempotency-and-delivery-semantics | Idempotent consumers and deduplication | I | sd.idempotency, sd.delivery-semantics | yes | (F) How do you avoid processing a message twice? (M) How do you get exactly-once effects? | — | A consumer storing processed message ids so a redelivered message is skipped [S] |
| sd.backpressure | Backpressure, queue depth and load shedding | I | sd.producers-and-consumers | yes | (F) What happens if producers are faster than consumers? (S) What do you do when overloaded? | — | A queue depth bar rising when producers outpace consumers, with producers slowed or excess shed [M] |
| sd.message-ordering | Ordering and partitions in queues | I | sd.pub-sub | yes | (F) Can you guarantee message order? | — | Messages in several partitions: order holds within a partition but not across, keyed by customer id [S] |
| sd.async-job-processing | Background jobs and workers | I | sd.message-queue | yes | (F) How would you handle a long-running task such as video encoding? | — | A user uploads a video, gets an immediate "processing" reply while a worker encodes in the background [S] |
| sd.event-driven-architecture | Event-driven architecture | I | sd.pub-sub | yes | (F) What is event-driven architecture? | — | Services emitting events that other services react to without calling each other directly [S] |
| sd.transactional-outbox | Transactional outbox / dual write | A | sd.delivery-semantics, sql.what-is-a-transaction | yes | (M) How do you update a DB and publish an event reliably? | — | A database write and an outbox row commit together, a relay then publishes the event so no update is lost [M] |
| sd.cqrs-and-event-sourcing | CQRS and event sourcing | A | sd.event-driven-architecture | yes | (M) What is CQRS? (S) Event sourcing trade-offs? | — | Writes append events to a log, which builds a separate read model; state is replayed from events [M] |

### M9 Reliability and protection
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.timeouts | Timeouts | B | sd.sync-vs-async-communication | yes | (F) Why must every network call have a timeout? | — | A call hangs forever and ties up threads vs a timeout cutting it off and freeing resources [S] |
| sd.retries-and-backoff | Retries, backoff and jitter | I | sd.timeouts, sd.idempotency | yes | (F) What is exponential backoff? (M) What is a retry storm? | — | Retries at fixed intervals vs exponentially increasing waits with random jitter, avoiding a retry storm [M] |
| sd.webhooks | Webhooks: delivery, retries and verification | I | sd.retries-and-backoff, sd.idempotency | yes | (F) What is a webhook vs polling? (M) How do you make webhook handling reliable and secure? | — | A provider posts an event to a customer endpoint, retries on failure, and the receiver verifies a signature and dedups [S] |
| sd.circuit-breaker | Circuit breaker | I | sd.retries-and-backoff | yes | (F) What is a circuit breaker? (M) Closed / open / half-open states? | — | A breaker moves between closed, open and half-open as failures cross a threshold [M] |
| sd.graceful-degradation | Graceful degradation and bulkheads | I | sd.circuit-breaker | yes | (F) What do you show when a dependency is down? (S) How do you stop one failing dependency taking down everything? | — | A page still loads with recommendations hidden when one dependency is down [S] |
| sd.bulkhead-and-isolation | Bulkheads and fault isolation | A | sd.circuit-breaker | yes | (M) How do you stop one failing dependency taking down everything? (S) Thread-pool vs semaphore bulkheads? | — | Separate thread pools per dependency so one slow service cannot exhaust everything [S] |
| sd.rate-limiting | Rate limiting: why and where | B | sd.reverse-proxy | yes | (F) What is rate limiting and why do it? (M) Where do you put it? | — | Requests arriving above a limit are rejected with 429 while normal traffic passes [S] |
| sd.token-bucket | Token bucket and leaky bucket | I | sd.rate-limiting | yes | (F) Explain the token bucket algorithm. | — | A bucket refilling tokens at a steady rate, each request spending one, allowing bursts up to capacity [M] |
| sd.window-rate-limiters | Fixed and sliding window limiters | I | sd.rate-limiting | yes | (F) Fixed vs sliding window? (M) What is the burst problem at window edges? | — | Fixed windows letting a double burst across the edge vs a sliding window counting a rolling interval [M] |
| sd.load-shedding | Load shedding | A | sd.rate-limiting, sd.backpressure | yes | (M) What do you do when overloaded? (S) What do you shed first? | — | An overloaded server dropping low-priority requests to protect core ones [S] |
| sd.distributed-rate-limiting | Rate limiting across many servers | A | sd.token-bucket, sd.distributed-cache | yes | (M) How do you rate-limit across a cluster? | — | Many servers sharing counters in a central store with atomic increments [M] |
| sd.redundancy-and-failover | Redundancy: active-active vs active-passive | I | sd.single-point-of-failure | yes | (F) Active-active vs active-passive? | — | Active-active both serving traffic vs active-passive standby taking over on failure [S] |
| sd.backups-and-dr | Backups, RPO and RTO | I | sd.replication-basics | yes | (F) What are RPO and RTO? (F) Replication vs backup? | — | A timeline with last backup, disaster and recovery marking RPO (data lost) and RTO (time to recover) [M] |
| sd.multi-region-architecture | Multi-region architecture | A | sd.redundancy-and-failover, sd.global-load-balancing | yes | (S) How would you make a service survive a region outage? | — | Two regions serving users, one region failing and traffic and data failing over to the other [M] |
| sd.chaos-engineering | Chaos engineering and game days | A | sd.redundancy-and-failover | yes | (M) How do you know failover really works? (S) What is a steady-state hypothesis? | — | Deliberately killing a server in a running system and watching whether failover works, in a controlled experiment [S] |
| sd.contention-and-locking | Double booking: contention and locking | I | cs.race-conditions-critical-sections, sql.locks-shared-exclusive | yes | (F) Optimistic vs pessimistic locking? (M) How do you avoid double booking? | — | Two users book the last seat at once; pessimistic lock vs optimistic version check settles it [M] |
| sd.distributed-locks-and-fencing | Distributed locks and fencing tokens | A | sd.contention-and-locking, sd.ttl-expiry | yes | (M) How do you implement a distributed lock? (S) Why is a lock with a TTL dangerous? | — | A lock holder pauses past its TTL, another takes the lock, and a fencing token rejects the stale write [M] |
| sd.deployment-strategies | Rolling, blue-green and canary deployments | I | sd.redundancy-and-failover | yes | (F) Blue-green vs canary deployment? (F) How do you release without downtime? | — | Rolling updates server by server, blue-green switching all traffic, and canary sending 5% first [M] |
| sd.feature-flags-and-rollback | Feature flags and rollbacks | I | sd.deployment-strategies | yes | (F) What is a feature flag? (M) How do you release and roll back safely? | — | A flag toggled on for 5% then 100% of users and flipped off instantly when errors rise [S] |
| sd.zero-downtime-migrations | Zero-downtime schema migrations | A | sd.deployment-strategies, sd.leader-follower-replication | yes | (M) How do you change a column on a live table? (S) Expand/contract? | — | A schema change done in expand, migrate, contract steps while old and new code both run [M] |

### M10 Architecture styles
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.three-tier-architecture | Three-tier architecture | B | sd.client-server-model | yes | (F) What are the layers of a web application? (F) Web server vs application server? | — | Presentation, application and data tiers stacked with a request passing down and back [S] |
| sd.monolith-architecture | Monolith | B | sd.client-server-model | yes | (F) What is a monolith and what are its strengths? | — | One deployable box containing every module, with strengths of simplicity shown [S] |
| sd.monolith-vs-microservices | Monolith vs microservices | B | sd.three-tier-architecture | yes | (F) Monolith vs microservices? (M) When would you NOT use microservices? | — | One big box vs many small services with network calls between them, benefits and costs highlighted [M] |
| sd.service-communication | Service-to-service communication | I | sd.monolith-vs-microservices, sd.rpc-and-grpc | yes | (F) How do microservices talk to each other? (M) Sync call vs event? | — | Services talking by synchronous calls vs events through a broker, compared on coupling and failure [S] |
| sd.api-gateway | API gateway | B | sd.reverse-proxy, sd.monolith-vs-microservices | yes | (F) What is an API gateway? (F) API gateway vs load balancer? | — | A single entry that authenticates, rate-limits and routes requests to microservices [M] |
| sd.service-discovery | Service discovery | I | sd.monolith-vs-microservices | yes | (F) How do services find each other? | — | A service registers its address in a registry and other services look it up instead of hard-coding it [M] |
| sd.service-mesh-and-sidecar | Service mesh and sidecars | A | sd.service-discovery | yes | (M) What problem does a service mesh solve? (S) Costs of sidecars? | — | A sidecar proxy beside each service handling retries, TLS and metrics, controlled centrally [M] |
| sd.database-per-service | Database per service | I | sd.monolith-vs-microservices | yes | (F) Should microservices share a database? | — | Each service owning its own database and reaching others' data only through APIs [S] |
| sd.multi-tenancy | Multi-tenancy and noisy neighbours | A | sd.monolith-vs-microservices, sd.rate-limiting | yes | (M) How do you isolate customers in a shared system? (S) Silo vs pool tenancy? | — | Many customers sharing a system with isolation tiers, a noisy tenant degrading others until limits are applied [M] |

### M11 Security basics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.authn-vs-authz | Authentication vs authorization | B | sd.client-server-model | yes | (F) Authentication vs authorization? | — | A login proves who you are (authentication), then a permission check decides what you may do (authorization) [S] |
| sd.password-storage | Password hashing and salting | B | sd.authn-vs-authz, cs.hashing-vs-encryption | yes | (F) How should passwords be stored? (F) Why salt? | — | A password plus random salt run through a slow hash, stored hash only, with identical passwords giving different hashes [M] |
| sd.jwt | JSON Web Tokens | I | sd.authn-vs-authz, cs.cookies-and-sessions | yes | (F) Session vs token authentication? (F) What is a JWT and what is inside? (M) How do you revoke a JWT? | — | A token with header, payload and signature that servers verify without a lookup, and a revoked token still valid until expiry [M] |
| sd.oauth2-flow | OAuth 2.0 and "Sign in with" | I | sd.jwt | yes | (F) What is OAuth? (M) OAuth vs OpenID Connect? | — | A user approves an app at the provider, the app gets a code, then an access token, without seeing the password [M] |
| sd.api-keys-and-rbac | API keys and role-based access | I | sd.authn-vs-authz | yes | (F) API key vs token? (F) What is RBAC? | — | An API key identifies a caller while roles map to permissions, each request checked against the role [S] |
| sd.common-web-attacks | Common attacks: DDoS, injection, XSS, CSRF | I | sd.authn-vs-authz | yes | (F) What is SQL injection? (F) XSS vs CSRF? | — | Four attack animations: injected SQL, script in a page, forged cross-site request and a flood of traffic, each with its defence [M] |
| sd.cors-and-same-origin | CORS and same-origin policy | I | sd.what-is-an-api | yes | (F) What is CORS and why does the browser block my request? | — | A page on site A requesting site B is blocked by the browser unless B returns an allow header [S] |

### M12 Observability
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.logs-metrics-traces | Logs, metrics and traces (incl. distributed tracing) | B | sd.monolith-vs-microservices | yes | (F) Logs vs metrics vs traces? (M) How do you debug a slow request across ten services? | — | One slow request seen as log lines, a metric graph and a trace waterfall across services [M] |
| sd.distributed-tracing | Distributed tracing | A | sd.logs-metrics-traces | yes | (M) How do you debug a slow request across ten services? (S) How is the trace id propagated? | — | A trace id propagated through service calls building a waterfall of spans that pinpoints the slow hop [M] |
| sd.monitoring-and-alerting | Monitoring and alerting | B | sd.logs-metrics-traces | yes | (F) What would you monitor on a web service? (M) What makes a good alert? | — | Dashboard gauges with a threshold that fires an alert, tuned to avoid noisy ones [S] |
| sd.sli-slo-sla | SLI, SLO, SLA, error budget | I | sd.monitoring-and-alerting, sd.availability-and-nines | yes | (F) SLA vs SLO vs SLI? | — | A measured SLI line against an SLO target with the remaining error budget draining [M] |
| sd.latency-percentiles | Percentiles: p50, p95, p99 | I | cs.latency-bandwidth-throughput | yes | (F) What is p99 latency? (M) Why p99 rather than the average? | — | A latency histogram with p50, p95 and p99 marked, showing the average hiding the slow tail [M] |

### M13 Estimation and design patterns
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing | animation idea |
|---|---|---|---|---|---|---|---|
| sd.interview-delivery-framework | Framework for a design interview | B | sd.scalability-basics | yes | (F) How do you structure a design interview? (F) What do you clarify first? | — | A timeline of steps (clarify, estimate, API, data model, high-level, deep dive, trade-offs) filling a whiteboard [S] |
| sd.back-of-envelope-estimation | Back-of-envelope estimation | I | cs.latency-bandwidth-throughput | yes | (F) Why estimate at all? (F) Estimate QPS and storage for a photo app. | — | Users to requests per second to storage per year computed step by step with rounded numbers [M] |
| sd.capacity-planning-and-load-testing | Capacity planning and load testing | I | sd.autoscaling, sd.back-of-envelope-estimation | yes | (F) What is load testing? (M) How do you decide how many servers you need? | — | A load test ramping traffic until latency bends upward, revealing the headroom needed [M] |
| sd.read-heavy-vs-write-heavy | Read-heavy vs write-heavy systems | B | sd.what-is-caching, sd.replication-basics | yes | (F) How does the read/write ratio change the design? | — | Two systems with 100:1 reads vs writes, and the design choices (caches, replicas vs queues, sharding) each pushes [S] |
| sd.realtime-updates | Real-time updates at scale | I | cs.websockets-vs-polling, sd.pub-sub | yes | (F) Polling vs WebSockets for a chat app? (M) How would you push updates to millions of users? | — | Polling repeatedly asking vs a WebSocket pushing messages, scaling to a fleet via a pub/sub backbone [M] |
| sd.large-file-uploads | Large file uploads and presigned URLs | I | sd.object-storage-and-blobs | yes | (F) How do you upload a 5 GB video reliably? | — | A big file cut into parts uploaded in parallel directly to storage with a presigned URL, resumable after failure [M] |
| sd.typeahead-trie | Autocomplete and tries | I | sd.search-and-inverted-index | yes | (F) How would you build autocomplete? | — | Typing letters walks down a trie and the top suggestions at that node pop up [M] |
| sd.bloom-filter | Bloom filters (and cache penetration) | I | sd.cache-aside | yes | (F) What is a Bloom filter? (M) What if clients keep asking for keys that do not exist? | — | Items hashed into a bit array; a lookup says "definitely not" or "maybe" with false positives shown [M] |
| sd.cache-penetration | Cache penetration | I | sd.cache-aside, sd.bloom-filter | yes | (F) What if clients keep asking for keys that do not exist? (M) Null caching vs Bloom filter? | — | Requests for non-existent keys bypass the cache and hammer the database; a Bloom filter or null cache blocks them [S] |
| sd.probabilistic-structures | HyperLogLog and count-min sketch | A | sd.bloom-filter | yes | (M) How do you count unique visitors with little memory? (S) What error trade-off do sketches make? | — | Counting unique visitors with a tiny HyperLogLog sketch and frequencies with a count-min table, with small error [M] |
| sd.feed-fanout | Fan-out on write vs on read | A | sd.message-queue, sd.cache-aside | yes | (M) Push vs pull feed? (S) How do you handle celebrities? | — | A post pushed into every follower's feed (write) vs followers pulling at read time, celebrities handled by a hybrid [M] |
| sd.geospatial-indexing | Geohash and quadtrees | A | sd.partition-key-choice | yes | (M) How do you find nearby drivers? | — | A map split by geohash cells or a quadtree, a nearby search checking the cell and its neighbours [M] |
| sd.top-k-heavy-hitters | Top-k and heavy hitters | A | sd.probabilistic-structures, sd.message-queue | yes | (M) How do you find the top 10 trending items? (S) Exact vs approximate counting at scale? | — | A stream of events updates a count-min sketch and a min-heap keeps the top-k items [M] |
| sd.leaderboard-sorted-set | Leaderboards with sorted sets | I | sd.key-value-stores, sd.distributed-cache | yes | (F) How would you build a leaderboard? (M) Why a sorted set? | — | Scores inserted into a sorted set, with rank and top-N lookups in log time [S] |
| sd.web-crawler-frontier | Crawling: URL frontier, politeness and dedup | A | sd.message-queue, sd.bloom-filter, sd.rate-limiting | yes | (M) How does a web crawler avoid fetching a page twice? (S) How do you stay polite to each site? | — | A URL frontier queue with per-site politeness delays and a seen-set preventing duplicate fetches [M] |
| sd.chat-delivery-and-presence | Chat delivery, ordering and presence | A | sd.realtime-updates, sd.message-ordering | yes | (M) How do messages reach an offline user? (S) How do you show who is online? | — | A message routed through a connection server with sent, delivered and read states and a presence heartbeat [M] |
| sd.seat-hold-reservation | Reservation holds with expiry | I | sd.contention-and-locking, sd.ttl-expiry | yes | (F) How do you hold a seat while the user pays? (M) What if the user abandons? | — | A seat held for ten minutes with a timer; payment confirms it or the hold expires and releases it [S] |
| sd.file-sync-chunking | File sync: chunking and deduplication | A | sd.large-file-uploads, sd.object-storage-and-blobs | yes | (M) How does a file-sync app upload only what changed? (S) Content-defined chunking? | — | A file split into content chunks hashed so only changed chunks upload and identical chunks are stored once [M] |
| sd.adaptive-bitrate-streaming | Video streaming and adaptive bitrate | I | sd.cdn, sd.object-storage-and-blobs | yes | (F) How does a video platform stream smoothly on slow networks? (M) What is adaptive bitrate? | — | A video cut into segments at several qualities and the player switching quality as bandwidth changes [M] |
| sd.payment-ledger-and-reconciliation | Payments: ledgers and reconciliation | A | sd.idempotency, sd.transactional-outbox | yes | (M) How do you design a payment flow safely? (S) Double-entry ledger and reconciliation? | — | A double-entry ledger with idempotent transfers and a nightly job reconciling with the bank [M] |
| sd.notification-pipeline | Notification pipelines | A | sd.async-job-processing, sd.retries-and-backoff, sd.pub-sub | yes | (M) How would you design a notification system? (S) Deduplication, preferences and priorities? | — | An event goes through a queue, dedup, user preferences and channel workers (push, email, SMS) with retries [M] |

## Cross-domain id requests
Prerequisite ids this file relies on from other domains (as named in their `*.draft.md`; the other reviewers must keep or tell me the renamed id):
- cs: `cs.rest-principles`, `cs.http-methods`, `cs.http-semantics-caching`, `cs.dns-resolution`, `cs.tcp-vs-udp`, `cs.race-conditions-critical-sections`, `cs.cookies-and-sessions`, `cs.hashing-vs-encryption`, `cs.latency-bandwidth-throughput`, `cs.websockets-vs-polling`.
- sql: `sql.relational-model`, `sql.what-is-a-transaction`, `sql.locks-shared-exclusive`.
- de/aws: none required as prerequisites. Question items reference `de.dead-letter-queue`, `de.message-queue-vs-log`, `de.kafka-what-and-why`, `aws.containers-vs-vms`, `aws.oltp-vs-olap` as "see also" only.
- Draft prerequisite ids that did not match real ids and were replaced: `cs.http-semantics-caching` -> `cs.http-semantics-caching` + `cs.http-methods`; `cs.http-1-2-3` -> not needed; `cs.what-happens-when-url` -> not needed; `cs.b-tree-vs-lsm-tree` -> not needed; `cs.race-conditions-critical-sections` -> `cs.race-conditions-critical-sections`; `sql.acid-transactions` -> `sql.what-is-a-transaction`; `sql.isolation-levels`, `sql.b-tree-index`, `sql.normalization-and-keys` -> no longer prerequisites (index and normalization topics belong to sql); `de.change-data-capture`, `de.kafka-fundamentals` -> no longer prerequisites; `cs.tls-handshake` -> no longer a prerequisite (HTTPS question lives in `sd.q.why-https`).
- Overlap to resolve by the owner: `sd.deployment-strategies` vs `aws.deployment-strategies` (system-design keeps the vendor-neutral idea; aws should cover CodeDeploy-style specifics), and `sd.api-gateway` vs `aws.api-gateway` (same split).

## Questions-only items
IDs are `sd.q.<slug>`.
- difference-latency-throughput-bandwidth — Latency vs throughput vs bandwidth.
- forward-vs-reverse-proxy — Forward vs reverse proxy.
- load-balancer-vs-api-gateway — Load balancer vs API gateway.
- load-balancer-vs-reverse-proxy — Is a load balancer the same as a reverse proxy?
- scalability-vs-performance — Scalability vs performance vs availability.
- reliability-vs-availability — Reliability vs availability.
- replication-vs-sharding — Replication vs sharding vs partitioning.
- replication-vs-backup — Why replication is not a backup.
- redis-vs-memcached — Redis vs Memcached.
- write-through-vs-write-back — Write-through vs write-back caching.
- cache-vs-cdn — Cache vs CDN.
- rabbitmq-vs-kafka — RabbitMQ vs Kafka: when each? (see de.message-queue-vs-log)
- queue-vs-pubsub — Message queue vs publish/subscribe.
- dead-letter-queue — What is a dead-letter queue? (see de.dead-letter-queue)
- rest-vs-graphql — REST vs GraphQL.
- rest-vs-grpc — REST vs gRPC.
- put-vs-post-vs-patch — PUT vs POST vs PATCH.
- session-vs-jwt — Session cookies vs JWT.
- why-https — Why HTTPS; encryption in transit vs at rest.
- oauth-vs-openid — OAuth vs OpenID Connect.
- sla-vs-slo-vs-sli — SLA vs SLO vs SLI.
- blue-green-vs-canary — Blue-green vs canary.
- container-vs-vm — Container vs virtual machine; what an orchestrator does. (see aws.containers-vs-vms)
- oltp-vs-olap — OLTP vs OLAP; why not run analytics on the production database? (see aws.oltp-vs-olap)
- active-active-vs-active-passive — Active-active vs active-passive.
- strong-vs-eventual — Strong vs eventual consistency with an example.
- cap-which-two — Can you pick CA in a distributed system?
- sql-vs-nosql-scaling — Is it true that SQL cannot scale and NoSQL can?
- monolith-vs-microservices-start — Would you start a new product as microservices?
- hash-mod-n-problem — What breaks when you add a server with hash(key) mod N?
- why-index-not-everything — Why not index every column? (see sql.index-cost-tradeoff)
- design-url-shortener, design-news-feed, design-chat, design-rate-limiter, design-ticket-booking, design-notification-system, design-typeahead, design-web-crawler, design-ride-hailing, design-file-sync, design-video-streaming, design-top-k — case studies in the priorities doc's frequency order; each lists the concepts it exercises (URL shortener: unique-id-generation, cache-aside, sharding, read-heavy-vs-write-heavy).

## Review notes
Draft had 142 concepts; final has 107 (cap 120): B 39 / I 58 / A 10; anim yes 60 (56%), anim no 47. Prerequisites verified acyclic and in learning order (script-checked). Senior material was cut or demoted rather than kept.

Merges: `sd.read-through-write-through` + `sd.write-back-write-around` -> `sd.cache-write-policies`; `sd.cache-hit-ratio` -> `sd.what-is-caching`; `sd.ttl-expiry` -> `sd.cache-invalidation`; `sd.sticky-sessions` -> `sd.stateless-services-horizontal-scaling`; `sd.wide-column-stores` + `sd.graph-databases` -> `sd.nosql-families`; `sd.hot-shards` -> `sd.partition-key-choice`; `sd.resharding` -> `sd.consistent-hashing` explanation; `sd.multi-leader-replication` + `sd.leaderless-and-quorums` -> `sd.multi-leader-and-leaderless`; `sd.leader-election` + `sd.raft-consensus` -> `sd.consensus-raft`; `sd.idempotency-and-delivery-semantics` -> `sd.delivery-semantics`; `sd.load-shedding` -> `sd.backpressure`; `sd.bulkhead-and-isolation` -> `sd.graceful-degradation`; `sd.distributed-tracing` -> `sd.logs-metrics-traces`; `sd.cache-penetration-and-bloom-filter` + `sd.probabilistic-structures` -> `sd.bloom-filter`; `sd.monolith-architecture` -> `sd.monolith-vs-microservices`.

Dropped because another domain owns the idea (referenced as prerequisite or "see also" only): `sd.relational-database-recap`, `sd.indexes-for-scale`, `sd.denormalization-tradeoffs` (sql); `sd.rest-api-basics`, `sd.latency-vs-throughput`, `sd.polling-vs-websockets`, `sd.sessions-and-cookies`, `sd.https-and-encryption-overview` (cs); `sd.dead-letter-queue`, `sd.message-queues-vs-logs` (de); `sd.containers-and-orchestration`, `sd.oltp-vs-olap` (aws/de, kept as question items).

Dropped as senior-only or case-study material: `sd.consistency-models`, `sd.clocks-and-ordering`, `sd.gossip-and-failure-detection`, `sd.distributed-locks-and-fencing`, `sd.service-mesh-and-sidecar`, `sd.service-communication`, `sd.feature-flags-and-rollback`, `sd.url-shortening-ids` (a case study). `sd.multi-region-architecture` is kept as the single A-level reliability item; most dropped items above survive as `sd.q.*` question items.

Fresher fit: every B and I row has an (F) seed; former (M)-only entry points such as `sd.pagination`, `sd.l4-vs-l7-load-balancing`, `sd.token-bucket`, `sd.circuit-breaker`, `sd.timeouts`, `sd.global-load-balancing`, `sd.delivery-semantics`, `sd.cache-invalidation`, `sd.consistent-hashing` and `sd.quorum-intuition` were rewritten to start with a fresher question. Added `sd.api-versioning` seeds "why do APIs need versions" and `sd.three-tier-architecture` seed "web server vs application server". The 30 most common fresher/junior system-design questions are covered: client-server, API, REST design, latency vs throughput (cs), scalability, vertical vs horizontal, load balancer and algorithms, SPOF, availability nines, caching, LRU, CDN, cache-aside, SQL vs NoSQL, replication, sharding, consistent hashing, CAP, eventual consistency, message queue, pub/sub, idempotency, rate limiting, circuit breaker, microservices vs monolith, API gateway, JWT/OAuth, SLA/SLO, monitoring, back-of-envelope estimation.

Animation: draft was 65% yes; flipped pagination, connection-pooling, autoscaling, multi-region, sync-vs-async and similar low-motion concepts to no.

## Override revision
Overrides applied: no cap, anim yes for every row, senior mechanisms and case-study patterns restored, size tags added.

Restored as concepts (merged or dropped in review only to meet the cap or the 60% animation target): sd.sticky-sessions, sd.cache-hit-ratio, sd.ttl-expiry, sd.read-through-write-through, sd.write-back-write-around (the overview `sd.cache-write-policies` stays as the "which policy when" comparison), sd.wide-column-stores, sd.graph-databases (`sd.nosql-families` stays as the family overview), sd.denormalization-tradeoffs, sd.multi-leader-replication, sd.leaderless-and-quorums (`sd.multi-leader-and-leaderless` stays as the comparison), sd.hot-shards, sd.resharding, sd.url-shortening-ids, sd.clocks-and-ordering, sd.gossip-and-failure-detection, sd.consistency-models, sd.leader-election (`sd.consensus-raft` covers the draft's separate raft-consensus), sd.idempotency-and-delivery-semantics, sd.bulkhead-and-isolation, sd.load-shedding, sd.distributed-locks-and-fencing, sd.feature-flags-and-rollback, sd.monolith-architecture, sd.service-communication, sd.service-mesh-and-sidecar, sd.distributed-tracing, sd.cache-penetration, sd.probabilistic-structures.

Not restored (another domain owns the idea; `cs.*`/`sql.*`/`de.*`/`aws.*` ids are cited as prerequisites or question seeds): sd.latency-vs-throughput (cs.latency-bandwidth-throughput), sd.rest-api-basics (cs.rest-principles), sd.polling-vs-websockets (cs.websockets-vs-polling), sd.sessions-and-cookies (cs.cookies-and-sessions), sd.https-and-encryption-overview (cs.tls-handshake), sd.relational-database-recap and sd.indexes-for-scale (sql), sd.oltp-vs-olap (aws.oltp-vs-olap), sd.message-queues-vs-logs and sd.dead-letter-queue (de), sd.containers-and-orchestration (aws.containers-vs-vms). Their `sd.q.*` question items remain.

Cases as patterns: the `sd.q.design-*` question items stay, but the real mechanisms inside them are now concepts: sd.url-shortening-ids, sd.top-k-heavy-hitters, sd.leaderboard-sorted-set, sd.web-crawler-frontier, sd.chat-delivery-and-presence, sd.seat-hold-reservation, sd.file-sync-chunking, sd.adaptive-bitrate-streaming, sd.payment-ledger-and-reconciliation, sd.notification-pipeline (plus the already present sd.feed-fanout, sd.geospatial-indexing, sd.typeahead-trie, sd.rate-limiting family, sd.unique-id-generation).

New senior items (not in the draft): sd.time-series-storage, sd.crdts-and-conflict-resolution, sd.chaos-engineering, sd.zero-downtime-migrations, sd.webhooks, sd.multi-tenancy, sd.capacity-planning-and-load-testing.

Questions list: `sd.q.*` entries that were absorbed into restored concepts (clocks-and-ordering, heartbeats-failure-detection, distributed-lock-ttl, service-mesh, feature-flags, hash-mod-n-problem is kept as a question about sd.consistent-hashing) were removed where a concept now owns the question.

Final counts (script-verified): 151 concepts; B 42 / I 75 / A 34; anim yes 151 = total (True). Every row now has an `animation idea` ending in a size tag [S]/[M]/[L]. The counts in `## Review notes` above are superseded by this section.
