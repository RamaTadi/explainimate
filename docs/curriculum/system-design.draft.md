# System Design (`sd`) — curriculum draft

## Audience & scope
- Serves a fresher who has never designed a system and must reach the point of answering "what is a load balancer / horizontal vs vertical scaling / SQL vs NoSQL / what is caching", then the 2-8 yr level (replication, sharding, queues, consistency, rate limiting, idempotency, microservices trade-offs, observability) and a thin senior layer (consensus, sagas, multi-region).
- Existing content: `content/system-design/` holds only `domain.json` (no concepts, no questions), so there is nothing to map or preserve; every "maps to existing" cell is `—`. Where `docs/CONCEPT_PRIORITIES.md` already fixed a Tier 1 ID (e.g. `sd.cdn`, `sd.sharding`, `sd.consistent-hashing`, `sd.rate-limiting`), I kept that ID for the closest atomic concept and split the rest around it. IDs for bundled Tier 1 items that are split here: `sd.caching-strategies` -> `sd.cache-aside` (kept ID) + `sd.read-through-write-through` + `sd.write-back-write-around`; `sd.replication` -> `sd.replication-basics` + several; `sd.consistency-models` -> `sd.strong-vs-eventual-consistency` + `sd.consistency-models`; `sd.timeouts-retries-circuit-breakers` -> three concepts; `sd.rate-limiting` kept as the "why and where", algorithms split out.
- Case-study designs (URL shortener, news feed, chat...) are NOT concepts: they are question seeds / worked examples (see last section).
- Owned elsewhere, referenced as prerequisites only (IDs per CONCEPT_PRIORITIES section 2, not to be created here): `cs.dns-resolution`, `cs.tcp-vs-udp`, `cs.http-semantics-caching`, `cs.http-1-2-3`, `cs.tls-handshake`, `cs.what-happens-when-url`, `cs.b-tree-vs-lsm-tree`, `cs.race-conditions-critical-sections`, `sql.b-tree-index`, `sql.acid-transactions`, `sql.isolation-levels`, `sql.normalization-and-keys`, `de.change-data-capture`, `de.kafka-fundamentals`. If the other domain agents split these differently, the reviewer must reconcile the prereq IDs.
- Excluded: vendor-by-vendor product tours, low-level design/OOD, Paxos/BFT/blockchain, exact latency-number memorisation, REST-vs-GraphQL wars, Kubernetes/Terraform specifics.

## Learning path
- M1 Client-server & APIs: how a request travels, what an API is, REST basics, latency vs throughput.
- M2 Scaling & load balancing: vertical vs horizontal, stateless services, load balancers, availability.
- M3 Caching & CDN: what a cache is, strategies, eviction, invalidation, failure modes, CDN.
- M4 Data stores: SQL vs NoSQL, the NoSQL families, choosing a store, search, object storage.
- M5 Replication: copies of data, lag, failover.
- M6 Partitioning & sharding: splitting data, choosing keys, consistent hashing, unique IDs.
- M7 Consistency & distributed basics: CAP, eventual vs strong, quorums, consensus intuition, distributed transactions.
- M8 Queues & async processing: queues, pub/sub, delivery semantics, idempotency, outbox.
- M9 Reliability & protection: timeouts, retries, circuit breakers, rate limiting, redundancy, disaster recovery.
- M10 Architecture styles: monolith vs microservices, gateway, discovery, service communication.
- M11 Security basics: authn vs authz, sessions vs tokens, JWT, OAuth, hashing, HTTPS role.
- M12 Observability & operations: monitoring, SLO/SLA, percentiles, deployment strategies.
- M13 Estimation & design patterns: back-of-envelope, real-time updates, fan-out, locking, geo, large files, the interview framework.

## Concepts
Columns: id | title | level | prereqs | anim | question seeds | maps to existing. IDs are `sd.<slug>`; prereqs are written without the prefix when they are `sd.` ids, and with the prefix when external.

### M1 Client-server & APIs
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.client-server-model | Client and server | B | — | yes | What is the client-server model? (F); What happens when you open a website? (F) | — |
| sd.latency-vs-throughput | Latency vs throughput | B | client-server-model | yes | What is the difference between latency and throughput? (F); Does adding bandwidth reduce latency? (M) | — |
| sd.what-is-an-api | What an API is | B | client-server-model | no | What is an API? (F); API vs library? (F) | — |
| sd.rest-api-basics | REST basics | B | what-is-an-api, cs.http-semantics-caching | no | What is REST? (F); What does stateless mean in REST? (F); PUT vs POST vs PATCH? (F) | — |
| sd.rest-resource-design | Designing REST resources | I | rest-api-basics | no | How would you design URLs for a blog API? (F); Which status code for "created" / "not found" / "invalid input"? (F) | — |
| sd.pagination | Pagination: offset vs cursor | I | rest-resource-design | yes | Why paginate an API? (F); Offset vs cursor pagination? (M); Why does offset get slow on deep pages? (M) | — |
| sd.api-versioning | Versioning and backward compatibility | I | rest-resource-design | no | How do you change an API without breaking clients? (M) | — |
| sd.rpc-and-grpc | RPC and gRPC | I | what-is-an-api | no | REST vs gRPC? (M); When would you pick gRPC between services? (M) | — |
| sd.sync-vs-async-communication | Synchronous vs asynchronous communication | B | client-server-model | yes | Synchronous vs asynchronous calls? (F) | — |

### M2 Scaling & load balancing
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.scalability-basics | What scalability means | B | latency-vs-throughput | no | What does it mean for a system to scale? (F); Scalability vs performance? (F) | — |
| sd.vertical-vs-horizontal-scaling | Vertical vs horizontal scaling | B | scalability-basics | yes | Horizontal vs vertical scaling? (F); Why not just buy a bigger machine? (F) | — |
| sd.single-point-of-failure | Single point of failure | B | vertical-vs-horizontal-scaling | yes | What is a single point of failure and how do you remove one? (F) | — |
| sd.stateless-services-horizontal-scaling | Stateless vs stateful services | B | vertical-vs-horizontal-scaling | yes | Why should web servers be stateless? (F); Where does session state go then? (M) | — |
| sd.load-balancer | What a load balancer is | B | stateless-services-horizontal-scaling | yes | What is a load balancer and why use one? (F); Is the load balancer itself a single point of failure? (M) | — |
| sd.load-balancing | Load-balancing algorithms | B | load-balancer | yes | Round robin vs least connections? (F); When is weighted round robin useful? (M); What is IP hash / sticky routing? (M) | — |
| sd.l4-vs-l7-load-balancing | Layer 4 vs layer 7 load balancing | I | load-balancer, cs.tcp-vs-udp | no | L4 vs L7 load balancer? (M) | — |
| sd.health-checks-and-failover | Health checks and failover | I | load-balancer | yes | How does a load balancer know a server is down? (F) | — |
| sd.sticky-sessions | Sticky sessions | I | load-balancer | no | What are sticky sessions and why avoid them? (M) | — |
| sd.reverse-proxy | Reverse proxy vs forward proxy | B | client-server-model | no | Forward vs reverse proxy? (F); Reverse proxy vs load balancer? (F) | — |
| sd.autoscaling | Autoscaling | I | stateless-services-horizontal-scaling | yes | What is autoscaling and what metric would you scale on? (M) | — |
| sd.availability-and-nines | Availability and the nines | B | single-point-of-failure | no | What does 99.9% availability mean in downtime? (F); Reliability vs availability vs scalability? (F) | — |
| sd.global-load-balancing | DNS and geographic routing | I | load-balancer, cs.dns-resolution | no | How do you send users to the nearest data centre? (M) | — |

### M3 Caching & CDN
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.what-is-caching | What caching is and why it works | B | latency-vs-throughput | yes | What is caching? (F); Why does caching make systems faster? (F); Where can you cache? (F) | — |
| sd.cache-hit-ratio | Hit ratio and locality | B | what-is-caching | yes | What is a cache hit ratio? (F); What makes data cache-friendly? (M) | — |
| sd.cache-aside | Cache-aside (lazy loading) | B | what-is-caching | yes | How does cache-aside work? (F); What happens on a cache miss? (F) | — |
| sd.read-through-write-through | Read-through and write-through | I | cache-aside | yes | Write-through vs cache-aside? (M) | — |
| sd.write-back-write-around | Write-back and write-around | I | read-through-write-through | yes | Write-back vs write-through trade-off? (M); Risk of write-back? (M) | — |
| sd.eviction-policies | Eviction: LRU, LFU, FIFO | B | what-is-caching | yes | What is LRU? (F); LRU vs LFU? (F); What happens when the cache is full? (F) | — |
| sd.ttl-expiry | TTL and expiry | B | what-is-caching | yes | What is a TTL and how do you pick one? (F) | — |
| sd.cache-invalidation | Cache invalidation | I | cache-aside, ttl-expiry | yes | How do you keep cache and database consistent? (M); Why is invalidation hard? (M) | — |
| sd.distributed-cache | Local vs distributed cache | I | cache-aside | no | In-process cache vs Redis? (F); Redis vs Memcached? (F) | — |
| sd.cache-stampede-and-hot-keys | Cache stampede and hot keys | I | cache-invalidation | yes | What is a cache stampede and how do you prevent it? (M); What is a hot key? (M) | — |
| sd.cache-penetration-and-bloom-filter | Cache penetration and Bloom filters | A | cache-aside | yes | What if clients keep asking for keys that do not exist? (S); What is a Bloom filter? (M) | — |
| sd.cdn | CDN | B | what-is-caching, cs.dns-resolution | yes | What is a CDN and why use one? (F); Push vs pull CDN? (M); What does a CDN cache? (F) | — |
| sd.cdn-cache-control | CDN freshness: Cache-Control and purging | I | cdn, cs.http-semantics-caching | no | How do you update a file already cached on a CDN? (M); What is cache busting? (M) | — |

### M4 Data stores
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.relational-database-recap | Relational model for system design | B | sql.normalization-and-keys | no | Why do systems use a relational database? (F) | — |
| sd.sql-vs-nosql | SQL vs NoSQL | B | relational-database-recap | no | SQL vs NoSQL: when do you pick which? (F); Does NoSQL mean no schema? (F) | — |
| sd.key-value-stores | Key-value stores | B | sql-vs-nosql | yes | What is a key-value store and when is it a fit? (F) | — |
| sd.document-databases | Document databases | B | sql-vs-nosql | no | What is a document database? (F); Embed vs reference? (M) | — |
| sd.wide-column-stores | Wide-column stores | I | sql-vs-nosql | no | What is a wide-column store like Cassandra good at? (M) | — |
| sd.graph-databases | Graph databases | I | sql-vs-nosql | no | When would you use a graph database? (F) | — |
| sd.acid-vs-base | ACID vs BASE | I | sql.acid-transactions, sql-vs-nosql | no | ACID vs BASE? (F); Do NoSQL databases support transactions? (M) | — |
| sd.indexes-for-scale | Indexes and read/write trade-off | I | sql.b-tree-index | no | Why not index every column? (F) | — |
| sd.denormalization-tradeoffs | Denormalization for reads | I | sql.normalization-and-keys | no | When would you denormalize? (M) | — |
| sd.choosing-a-datastore | Choosing a datastore | I | sql-vs-nosql, key-value-stores, document-databases | no | Which database for a chat app / ledger / analytics? (M); What would make you pick SQL over NoSQL? (F) | — |
| sd.object-storage-and-blobs | Object / blob storage | B | client-server-model | no | Where do you store images and videos? (F); Why not in the database? (F) | — |
| sd.search-and-inverted-index | Search and the inverted index | I | sql-vs-nosql | yes | How does full-text search work? (M); Why not LIKE '%word%'? (F) | — |
| sd.connection-pooling | Connection pooling | I | relational-database-recap | yes | What is a connection pool and why? (M) | — |
| sd.oltp-vs-olap | OLTP vs OLAP | I | relational-database-recap | no | OLTP vs OLAP? (F); Why not run analytics on the production database? (M) | — |

### M5 Replication
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.replication-basics | Why replicate data | B | single-point-of-failure | yes | What is database replication and why do it? (F); Replication vs backup? (F) | — |
| sd.leader-follower-replication | Leader-follower replication | B | replication-basics | yes | How does leader-follower replication work? (F); What is a read replica? (F) | — |
| sd.sync-vs-async-replication | Synchronous vs asynchronous replication | I | leader-follower-replication | yes | Sync vs async replication trade-off? (M) | — |
| sd.replication-lag | Replication lag and read-your-writes | I | sync-vs-async-replication | yes | Why might a user not see their own update right away? (M); How do you fix read-your-writes? (M) | — |
| sd.replica-failover | Failover and split brain | I | leader-follower-replication | yes | What happens when the leader dies? (M); What is split brain? (M) | — |
| sd.multi-leader-replication | Multi-leader replication | A | replication-lag | yes | When would you use multi-leader? (S); How are write conflicts resolved? (S) | — |
| sd.leaderless-and-quorums | Leaderless replication and quorums | A | replication-lag | yes | What does R + W > N guarantee? (M/S) | — |

### M6 Partitioning & sharding
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.sharding | Sharding | B | replication-basics | yes | What is sharding? (F); Sharding vs replication? (F); Sharding vs partitioning? (F) | — |
| sd.partition-key-choice | Choosing a shard key | I | sharding | yes | How do you choose a shard key? (M); What makes a shard key bad? (M) | — |
| sd.range-vs-hash-partitioning | Range vs hash partitioning | I | sharding | yes | Range vs hash sharding? (M) | — |
| sd.hot-shards | Hot shards and skew | I | partition-key-choice | yes | What is a hot partition and how do you fix it? (M) | — |
| sd.consistent-hashing | Consistent hashing | I | range-vs-hash-partitioning | yes | Why consistent hashing instead of hash mod N? (M); What are virtual nodes? (M) | — |
| sd.resharding | Rebalancing and resharding | A | consistent-hashing | yes | How do you add a shard without downtime? (S) | — |
| sd.cross-shard-queries | Cross-shard queries and joins | I | sharding | no | What is hard about joins across shards? (M) | — |
| sd.unique-id-generation | Unique ID generation | I | sharding | yes | How do you generate unique IDs across servers? (M); UUID vs auto-increment vs Snowflake? (M) | — |
| sd.cache-and-db-scaling-ladder | Scaling a database step by step | I | vertical-vs-horizontal-scaling, cache-aside, leader-follower-replication, sharding | no | Your database is slow: what do you try, in order? (F/M) | — |

### M7 Consistency & distributed basics
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.what-is-a-distributed-system | Distributed systems and why they are hard | B | client-server-model | no | What is a distributed system? (F); Name some things that can go wrong. (F) | — |
| sd.network-failures-and-partitions | Network failures and partitions | I | what-is-a-distributed-system | yes | What is a network partition? (F) | — |
| sd.cap-and-pacelc | CAP theorem (and PACELC) | I | network-failures-and-partitions, replication-lag | yes | State the CAP theorem. (F); Why can't you have all three? (M); Is a given database "CP" or "AP"? (M) | — |
| sd.strong-vs-eventual-consistency | Strong vs eventual consistency | B | replication-lag | yes | Strong vs eventual consistency? (F); When is eventual consistency acceptable? (F) | — |
| sd.consistency-models | Consistency models ladder | A | strong-vs-eventual-consistency | no | What is causal / read-your-writes / monotonic reads? (M/S) | — |
| sd.quorum-intuition | Quorums and majority | I | leaderless-and-quorums | yes | Why do clusters use odd node counts? (M) | — |
| sd.leader-election | Leader election | A | quorum-intuition | yes | How does a cluster pick a leader? (S) | — |
| sd.raft-consensus | Consensus intuition (Raft) | A | leader-election | yes | What problem does consensus solve? (S); Walk through a Raft election. (S) | — |
| sd.clocks-and-ordering | Clocks and ordering of events | A | what-is-a-distributed-system | yes | Why can't you trust wall-clock time across servers? (S); Logical vs physical clocks? (S) | — |
| sd.two-phase-commit | Two-phase commit | A | sql.acid-transactions, what-is-a-distributed-system | yes | How do you do a transaction across two databases? (S); Downsides of 2PC? (S) | — |
| sd.saga-pattern | Saga pattern | A | two-phase-commit, message-queue | yes | What is a saga and what is a compensating action? (M/S) | — |
| sd.gossip-and-failure-detection | Heartbeats and failure detection | A | what-is-a-distributed-system | yes | How does a cluster detect a dead node? (S) | — |

### M8 Queues & async processing
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.message-queue | Message queue | B | sync-vs-async-communication | yes | What is a message queue and why use one? (F); Name a use case. (F) | — |
| sd.producers-and-consumers | Producers, consumers, competing consumers | B | message-queue | yes | How do you scale consumers? (F) | — |
| sd.pub-sub | Publish/subscribe | B | message-queue | yes | Queue vs pub/sub? (F) | — |
| sd.message-queues-vs-logs | Queues vs logs (Kafka-style) | I | pub-sub, de.kafka-fundamentals | yes | RabbitMQ vs Kafka? (M); Why can a log be replayed? (M) | — |
| sd.delivery-semantics | At-most / at-least / exactly-once delivery | I | message-queue | yes | Explain at-least-once delivery. (F/M); Is exactly-once possible? (M) | — |
| sd.idempotency | Idempotency | B | rest-api-basics | yes | What is idempotency? (F); Which HTTP methods are idempotent? (F); How do you make a payment API safe to retry? (M) | — |
| sd.idempotency-and-delivery-semantics | Idempotent consumers and dedup | I | idempotency, delivery-semantics | yes | How do you process a message exactly once effectively? (M) | — |
| sd.dead-letter-queue | Dead-letter queues and poison messages | I | message-queue | yes | What is a dead-letter queue? (F/M) | — |
| sd.backpressure | Backpressure and queue depth | I | message-queue | yes | What happens if producers are faster than consumers? (M) | — |
| sd.message-ordering | Ordering and partitions in queues | I | message-queues-vs-logs | yes | Can you guarantee message order? (M) | — |
| sd.async-job-processing | Background jobs and workers | I | message-queue | yes | How would you handle a long-running task (e.g. video encoding)? (F/M) | — |
| sd.transactional-outbox | Transactional outbox / dual write | A | delivery-semantics, sql.acid-transactions | yes | How do you update a DB and publish an event reliably? (M/S) | — |
| sd.event-driven-architecture | Event-driven architecture | I | pub-sub | no | What is event-driven architecture? (F/M) | — |
| sd.cqrs-and-event-sourcing | CQRS and event sourcing | A | event-driven-architecture | yes | What is CQRS? (M/S); Event sourcing trade-offs? (S) | — |

### M9 Reliability & protection
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.timeouts | Timeouts | B | sync-vs-async-communication | yes | Why must every network call have a timeout? (F/M) | — |
| sd.retries-and-backoff | Retries, backoff and jitter | I | timeouts, idempotency | yes | What is exponential backoff? (F/M); What is a retry storm? (M) | — |
| sd.circuit-breaker | Circuit breaker | I | retries-and-backoff | yes | What is a circuit breaker? (M); Closed/open/half-open states? (M) | — |
| sd.bulkhead-and-isolation | Bulkheads and fault isolation | A | circuit-breaker | no | How do you stop one failing dependency taking down everything? (S) | — |
| sd.graceful-degradation | Graceful degradation | I | circuit-breaker | no | What do you show when a dependency is down? (M) | — |
| sd.rate-limiting | Rate limiting: why and where | B | reverse-proxy | yes | What is rate limiting and why do it? (F); Where do you put it? (M) | — |
| sd.token-bucket | Token bucket and leaky bucket | I | rate-limiting | yes | Explain the token bucket algorithm. (M) | — |
| sd.window-rate-limiters | Fixed and sliding window limiters | I | rate-limiting | yes | Fixed vs sliding window? (M); What is the burst problem at window edges? (M) | — |
| sd.distributed-rate-limiting | Rate limiting across many servers | A | token-bucket, distributed-cache | yes | How do you rate-limit across a cluster? (S) | — |
| sd.load-shedding | Load shedding | A | rate-limiting, backpressure | no | What do you do when overloaded? (S) | — |
| sd.redundancy-and-failover | Redundancy: active-active vs active-passive | I | single-point-of-failure | yes | Active-active vs active-passive? (F/M) | — |
| sd.backups-and-dr | Backups, RPO and RTO | I | replication-basics | no | What are RPO and RTO? (F/M); Replication vs backup? (F) | — |
| sd.multi-region-architecture | Multi-region architecture | A | redundancy-and-failover, global-load-balancing | yes | How would you make a service survive a region outage? (S) | — |
| sd.contention-and-locking | Contention, optimistic vs pessimistic locking | I | cs.race-conditions-critical-sections | yes | Optimistic vs pessimistic locking? (F/M); How do you avoid double booking? (M) | — |
| sd.distributed-locks-and-fencing | Distributed locks and fencing tokens | A | contention-and-locking, ttl-expiry | yes | Why is a lock with a TTL dangerous? (S) | — |

### M10 Architecture styles
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.monolith-architecture | Monolith | B | client-server-model | no | What is a monolith and what are its strengths? (F) | — |
| sd.monolith-vs-microservices | Monolith vs microservices | B | monolith-architecture | yes | Monolith vs microservices? (F); When would you NOT use microservices? (M) | — |
| sd.service-communication | Service-to-service communication | I | monolith-vs-microservices, rpc-and-grpc | no | How do microservices talk to each other? (F/M) | — |
| sd.api-gateway | API gateway | B | reverse-proxy, monolith-vs-microservices | yes | What is an API gateway? (F); API gateway vs load balancer? (F) | — |
| sd.service-discovery | Service discovery | I | monolith-vs-microservices | yes | How do services find each other? (M) | — |
| sd.database-per-service | Database per service | I | monolith-vs-microservices | no | Should microservices share a database? (M) | — |
| sd.service-mesh-and-sidecar | Service mesh and sidecars | A | service-discovery | no | What problem does a service mesh solve? (S) | — |
| sd.three-tier-architecture | Three-tier architecture | B | client-server-model | no | What are the layers of a web application? (F) | — |
| sd.containers-and-orchestration | Containers and orchestration (concepts only) | I | monolith-vs-microservices | no | Container vs virtual machine? (F); What does an orchestrator do? (F/M) | — |

### M11 Security basics
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.authn-vs-authz | Authentication vs authorization | B | client-server-model | no | Authentication vs authorization? (F) | — |
| sd.password-storage | Password hashing and salting | B | authn-vs-authz | yes | How should passwords be stored? (F); Why salt? (F/M) | — |
| sd.sessions-and-cookies | Sessions and cookies | B | authn-vs-authz | yes | How does login persist between requests? (F); Session vs token auth? (F/M) | — |
| sd.jwt | JSON Web Tokens | I | sessions-and-cookies | yes | What is a JWT and what is inside? (F/M); How do you revoke a JWT? (M) | — |
| sd.oauth2-flow | OAuth 2.0 and "Sign in with" | I | jwt | yes | What is OAuth? (F/M); OAuth vs OpenID Connect? (M) | — |
| sd.api-keys-and-rbac | API keys and role-based access | I | authn-vs-authz | no | API key vs token? (F); What is RBAC? (F) | — |
| sd.https-and-encryption-overview | HTTPS and encryption at rest/in transit | B | cs.tls-handshake | no | Why HTTPS? (F); Encryption in transit vs at rest? (F) | — |
| sd.common-web-attacks | Common attacks: DDoS, injection, XSS, CSRF | I | authn-vs-authz | no | What is SQL injection / XSS / CSRF? (F) | — |
| sd.cors-and-same-origin | CORS and same-origin policy | I | rest-api-basics | no | What is CORS? (F/M) | — |

### M12 Observability & operations
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.logs-metrics-traces | Logs, metrics, traces | B | monolith-vs-microservices | no | Logs vs metrics vs traces? (F/M) | — |
| sd.monitoring-and-alerting | Monitoring and alerting | B | logs-metrics-traces | no | What would you monitor on a web service? (F); What makes a good alert? (M) | — |
| sd.sli-slo-sla | SLI, SLO, SLA, error budget | I | monitoring-and-alerting, availability-and-nines | no | SLA vs SLO vs SLI? (F/M) | — |
| sd.latency-percentiles | Percentiles: p50, p95, p99 | I | latency-vs-throughput | yes | Why p99 rather than average? (M) | — |
| sd.distributed-tracing | Distributed tracing | A | logs-metrics-traces | yes | How do you debug a slow request across 10 services? (M/S) | — |
| sd.deployment-strategies | Rolling, blue-green, canary | I | redundancy-and-failover | yes | Blue-green vs canary deployment? (F/M) | — |
| sd.feature-flags-and-rollback | Feature flags and rollbacks | I | deployment-strategies | no | How do you release safely? (M) | — |

### M13 Estimation & design patterns
| id | title | lvl | prereqs | anim | fresher-question seeds | maps |
|---|---|---|---|---|---|---|
| sd.back-of-envelope-estimation | Back-of-envelope estimation | I | latency-vs-throughput | yes | Estimate QPS and storage for a photo app. (F/M); Why estimate at all? (F) | — |
| sd.read-heavy-vs-write-heavy | Read-heavy vs write-heavy systems | B | what-is-caching, replication-basics | no | How does the read/write ratio change the design? (F/M) | — |
| sd.polling-vs-websockets | Polling, long polling, SSE, WebSockets | B | client-server-model | yes | Polling vs WebSockets? (F); What is long polling? (F/M) | — |
| sd.realtime-updates | Real-time updates at scale | I | polling-vs-websockets, pub-sub | yes | How would you push updates to millions of users? (M) | — |
| sd.feed-fanout | Fan-out on write vs on read | A | message-queue, cache-aside | yes | Push vs pull feed? (M); How to handle celebrities? (S) | — |
| sd.large-file-uploads | Large file uploads and presigned URLs | I | object-storage-and-blobs | yes | How do you upload a 5 GB video reliably? (M) | — |
| sd.geospatial-indexing | Geohash and quadtrees | A | partition-key-choice | yes | How do you find nearby drivers? (M/S) | — |
| sd.typeahead-trie | Autocomplete and tries | I | search-and-inverted-index | yes | How would you build autocomplete? (M) | — |
| sd.probabilistic-structures | Bloom filter, HyperLogLog, count-min (intuition) | A | cache-penetration-and-bloom-filter | yes | Count unique visitors with little memory? (S) | — |
| sd.url-shortening-ids | Short codes and collisions (worked pattern) | I | unique-id-generation | yes | How do you generate short URL codes? (F/M) | — |
| sd.interview-delivery-framework | Framework for a design interview | B | scalability-basics | no | How do you structure a design interview? (F); What do you clarify first? (F) | — |

## Cut list
- Case studies as concepts (URL shortener, news feed, chat, ticketing, etc.): questions only.
- Paxos/BFT/blockchain, Spanner/TrueTime, GFS/HDFS internals, Lambda vs Kappa: senior-trivia, per priorities doc.
- Storage engines (LSM vs B-tree), CDC, stream windowing, DNS/anycast: owned by cs/de domains; used as prereqs only.
- ACID/MVCC/isolation levels, TCP, TLS handshake, HTTP semantics: owned by sql/cs.
- Vendor tours (DynamoDB, Cassandra, Redis commands, Kafka config): product trivia; only the underlying idea.
- REST vs GraphQL as a concept: kept as a question item only.
- CRDTs, vector clocks (beyond one `clocks-and-ordering` lesson), Merkle trees, hinted handoff: rare outside specialist roles.
- Kubernetes/Docker/Terraform detail: one `containers-and-orchestration` concept only.
- Low-level/OOD/SOLID: out of scope for `sd.`.
- WebRTC, video streaming/transcoding internals, notification delivery, top-k: question seeds, not concepts.
- Microservice sub-patterns (strangler, BFF, sidecar variants, outbox variants): only gateway, discovery, database-per-service, mesh kept.

## Counts
- Total concepts: 142 (slightly above the 140 ceiling; the reviewer may cut ~10-15 from: sd.sticky-sessions, sd.three-tier-architecture, sd.feature-flags-and-rollback, sd.cors-and-same-origin, sd.common-web-attacks, sd.gossip-and-failure-detection, sd.probabilistic-structures, sd.url-shortening-ids, sd.bulkhead-and-isolation, sd.cache-and-db-scaling-ladder).
- Level B: 48; I: 71; A: 23.
- anim yes: 92 (65%; above the 40-60% guide because queues, caching, replication and sharding are all state-over-time; the reviewer may flip ~10 to no, e.g. sd.pagination, sd.connection-pooling, sd.latency-percentiles).

## Questions-only items
IDs are `sd.q.<slug>`.
- `difference-latency-throughput-bandwidth`: What is the difference between latency, throughput and bandwidth?
- `forward-vs-reverse-proxy`: What is the difference between a forward proxy and a reverse proxy?
- `load-balancer-vs-api-gateway`: Load balancer vs API gateway: what is the difference?
- `load-balancer-vs-reverse-proxy`: Is a load balancer the same as a reverse proxy?
- `scalability-vs-performance`: Scalability vs performance vs availability?
- `reliability-vs-availability`: What is the difference between reliability and availability?
- `replication-vs-sharding`: Replication vs sharding vs partitioning?
- `replication-vs-backup`: Why is replication not a backup?
- `redis-vs-memcached`: Redis vs Memcached?
- `write-through-vs-write-back`: Write-through vs write-back caching?
- `cache-vs-cdn`: Cache vs CDN?
- `rabbitmq-vs-kafka`: RabbitMQ vs Kafka: when each?
- `queue-vs-pubsub`: Message queue vs publish/subscribe?
- `rest-vs-graphql`: REST vs GraphQL: when would you choose each?
- `rest-vs-grpc`: REST vs gRPC?
- `put-vs-post-vs-patch`: PUT vs POST vs PATCH?
- `session-vs-jwt`: Session cookies vs JWT?
- `authn-vs-authz`: Authentication vs authorization?
- `oauth-vs-openid`: OAuth vs OpenID Connect?
- `sla-vs-slo-vs-sli`: SLA vs SLO vs SLI?
- `blue-green-vs-canary`: Blue-green vs canary deployment?
- `container-vs-vm`: Container vs virtual machine?
- `active-active-vs-active-passive`: Active-active vs active-passive?
- `strong-vs-eventual`: Strong vs eventual consistency, with an example of each.
- `cap-which-two`: Can you pick CA in a distributed system?
- `sql-vs-nosql-scaling`: Is it true that SQL cannot scale and NoSQL can?
- `monolith-vs-microservices-start`: Would you start a new product as microservices? Why or why not?
- `hash-mod-n-problem`: What breaks when you add a server with hash(key) mod N?
- `design-url-shortener`, `design-news-feed`, `design-chat`, `design-rate-limiter`, `design-ticket-booking`, `design-notification-system`, `design-typeahead`, `design-web-crawler`, `design-ride-hailing`, `design-file-sync`, `design-video-streaming`, `design-top-k` (case studies, in the priorities doc's frequency order; each lists the concepts exercised, e.g. URL shortener = unique-id-generation, cache-aside, sharding, read-heavy-vs-write-heavy).
