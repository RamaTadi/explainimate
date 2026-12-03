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
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.client-server-model | Client and server | B | — | yes | (F) What is the client-server model? (F) What happens when you open a website? | — |
| sd.what-is-an-api | What an API is | B | sd.client-server-model | no | (F) What is an API? (F) API vs library? | — |
| sd.sync-vs-async-communication | Synchronous vs asynchronous communication | B | sd.client-server-model | no | (F) Synchronous vs asynchronous calls? | — |
| sd.rest-resource-design | Designing REST resources and status codes | I | sd.what-is-an-api, cs.rest-principles, cs.http-methods | no | (F) How would you design URLs for a blog API? (F) Which status code for "created", "not found", "invalid input"? | — |
| sd.pagination | Pagination: offset vs cursor | I | sd.rest-resource-design | no | (F) Why paginate an API? (M) Offset vs cursor pagination? | — |
| sd.api-versioning | Versioning and backward compatibility | I | sd.rest-resource-design | no | (F) Why do APIs need versions? (M) How do you change an API without breaking clients? | — |
| sd.rpc-and-grpc | RPC and gRPC | I | sd.what-is-an-api | no | (F) What is an RPC? (M) REST vs gRPC? | — |

### M2 Scaling and load balancing
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.scalability-basics | What scalability means | B | sd.client-server-model, cs.latency-bandwidth-throughput | no | (F) What does it mean for a system to scale? (F) Scalability vs performance? | — |
| sd.vertical-vs-horizontal-scaling | Vertical vs horizontal scaling | B | sd.scalability-basics | yes | (F) Horizontal vs vertical scaling? (F) Why not just buy a bigger machine? | — |
| sd.single-point-of-failure | Single point of failure | B | sd.vertical-vs-horizontal-scaling | yes | (F) What is a single point of failure and how do you remove one? | — |
| sd.stateless-services-horizontal-scaling | Stateless vs stateful services (and sticky sessions) | B | sd.vertical-vs-horizontal-scaling | yes | (F) Why should web servers be stateless? (M) Where does session state go then? (M) What are sticky sessions? | — |
| sd.load-balancer | What a load balancer is | B | sd.stateless-services-horizontal-scaling | yes | (F) What is a load balancer and why use one? (M) Is the load balancer itself a single point of failure? | — |
| sd.load-balancing | Load-balancing algorithms | B | sd.load-balancer | yes | (F) Round robin vs least connections? (M) What is IP hash / sticky routing? | — |
| sd.health-checks-and-failover | Health checks and failover | I | sd.load-balancer | yes | (F) How does a load balancer know a server is down? | — |
| sd.l4-vs-l7-load-balancing | Layer 4 vs layer 7 load balancing | I | sd.load-balancer, cs.tcp-vs-udp | no | (F) What is the difference between an L4 and an L7 load balancer? | — |
| sd.reverse-proxy | Reverse proxy vs forward proxy | B | sd.client-server-model | no | (F) Forward vs reverse proxy? (F) Reverse proxy vs load balancer? | — |
| sd.autoscaling | Autoscaling | I | sd.stateless-services-horizontal-scaling | no | (F) What is autoscaling? (M) What metric would you scale on? | — |
| sd.availability-and-nines | Availability and the nines | B | sd.single-point-of-failure | no | (F) What does 99.9% availability mean in downtime? (F) Reliability vs availability vs scalability? | — |
| sd.global-load-balancing | DNS and geographic routing | I | sd.load-balancer, cs.dns-resolution | no | (F) How do you send users to the nearest data centre? | — |

### M3 Caching and CDN
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.what-is-caching | What caching is, why it works, hit ratio | B | sd.client-server-model, cs.latency-bandwidth-throughput | yes | (F) What is caching? (F) Why does it make systems faster? (F) What is a cache hit ratio? | — |
| sd.cache-aside | Cache-aside (lazy loading) | B | sd.what-is-caching | yes | (F) How does cache-aside work? (F) What happens on a cache miss? | — |
| sd.eviction-policies | Eviction: LRU, LFU, FIFO | B | sd.what-is-caching | yes | (F) What is LRU? (F) LRU vs LFU? (F) What happens when the cache is full? | — |
| sd.cache-write-policies | Write-through, write-back, write-around, read-through | I | sd.cache-aside | yes | (F) Write-through vs write-back? (M) What is the risk of write-back? | — |
| sd.cache-invalidation | TTL and cache invalidation | I | sd.cache-aside | yes | (F) What is a TTL and how do you pick one? (M) How do you keep cache and database consistent? | — |
| sd.distributed-cache | Local vs distributed cache | I | sd.cache-aside | no | (F) In-process cache vs Redis? (F) Redis vs Memcached? | — |
| sd.cache-stampede-and-hot-keys | Cache stampede and hot keys | I | sd.cache-invalidation | yes | (F) What is a cache stampede? (M) How do you prevent it? | — |
| sd.cdn | CDN | B | sd.what-is-caching, cs.dns-resolution | yes | (F) What is a CDN and why use one? (F) What does a CDN cache? (M) Push vs pull CDN? | — |
| sd.cdn-cache-control | CDN freshness: Cache-Control and purging | I | sd.cdn, cs.http-semantics-caching | no | (F) What is cache busting? (M) How do you update a file already cached on a CDN? | — |

### M4 Data stores
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.sql-vs-nosql | SQL vs NoSQL | B | sql.relational-model | no | (F) SQL vs NoSQL: when do you pick which? (F) Does NoSQL mean no schema? | — |
| sd.key-value-stores | Key-value stores | B | sd.sql-vs-nosql | yes | (F) What is a key-value store and when is it a fit? | — |
| sd.document-databases | Document databases | B | sd.sql-vs-nosql | no | (F) What is a document database? (M) Embed vs reference? | — |
| sd.nosql-families | Wide-column and graph databases | I | sd.sql-vs-nosql | no | (F) When would you use a graph database? (M) What is a wide-column store like Cassandra good at? | — |
| sd.acid-vs-base | ACID vs BASE | I | sql.what-is-a-transaction, sd.sql-vs-nosql | no | (F) ACID vs BASE? (M) Do NoSQL databases support transactions? | — |
| sd.choosing-a-datastore | Choosing a datastore | I | sd.key-value-stores, sd.document-databases, sd.nosql-families | no | (F) What would make you pick SQL over NoSQL? (M) Which database for a chat app, a ledger, analytics? | — |
| sd.object-storage-and-blobs | Object / blob storage | B | sd.client-server-model | no | (F) Where do you store images and videos? (F) Why not in the database? | — |
| sd.search-and-inverted-index | Search and the inverted index | I | sd.sql-vs-nosql | yes | (F) Why not LIKE '%word%'? (M) How does full-text search work? | — |
| sd.connection-pooling | Connection pooling | I | sd.sql-vs-nosql | no | (F) What is a connection pool and why use one? | — |

### M5 Replication
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.replication-basics | Why replicate data | B | sd.single-point-of-failure | yes | (F) What is database replication and why do it? (F) Replication vs backup? | — |
| sd.leader-follower-replication | Leader-follower replication | B | sd.replication-basics | yes | (F) How does leader-follower replication work? (F) What is a read replica? | — |
| sd.sync-vs-async-replication | Synchronous vs asynchronous replication | I | sd.leader-follower-replication | yes | (F) Sync vs async replication: what is the trade-off? | — |
| sd.replication-lag | Replication lag and read-your-writes | I | sd.sync-vs-async-replication | yes | (F) Why might a user not see their own update right away? (M) How do you fix it? | — |
| sd.replica-failover | Failover and split brain | I | sd.leader-follower-replication | yes | (F) What happens when the leader dies? (M) What is split brain? | — |
| sd.multi-leader-and-leaderless | Multi-leader and leaderless replication | A | sd.replication-lag | yes | (M) When would you use multi-leader? (S) How are write conflicts resolved? | — |

### M6 Partitioning and sharding
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.sharding | Sharding | B | sd.replication-basics | yes | (F) What is sharding? (F) Sharding vs replication? (F) Sharding vs partitioning? | — |
| sd.partition-key-choice | Choosing a shard key and avoiding hot shards | I | sd.sharding | yes | (F) What makes a shard key good or bad? (M) What is a hot partition and how do you fix it? | — |
| sd.range-vs-hash-partitioning | Range vs hash partitioning | I | sd.sharding | yes | (F) Range vs hash sharding? | — |
| sd.consistent-hashing | Consistent hashing | I | sd.range-vs-hash-partitioning | yes | (F) What breaks when you add a server with hash mod N? (M) What are virtual nodes? | — |
| sd.cross-shard-queries | Cross-shard queries and joins | I | sd.sharding | no | (F) What is hard about joins across shards? | — |
| sd.unique-id-generation | Unique ID generation | I | sd.sharding | yes | (F) Why can't each server just use auto-increment? (M) UUID vs auto-increment vs Snowflake? | — |
| sd.cache-and-db-scaling-ladder | Scaling a database step by step | I | sd.vertical-vs-horizontal-scaling, sd.cache-aside, sd.leader-follower-replication, sd.sharding | no | (F) Your database is slow: what do you try, in order? | — |

### M7 Consistency and distributed basics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.what-is-a-distributed-system | Distributed systems and why they are hard | B | sd.client-server-model | no | (F) What is a distributed system? (F) Name some things that can go wrong. | — |
| sd.network-failures-and-partitions | Network failures and partitions | I | sd.what-is-a-distributed-system | yes | (F) What is a network partition? | — |
| sd.strong-vs-eventual-consistency | Strong vs eventual consistency | B | sd.replication-lag | yes | (F) Strong vs eventual consistency? (F) When is eventual consistency acceptable? | — |
| sd.cap-and-pacelc | CAP theorem (and PACELC) | I | sd.network-failures-and-partitions, sd.strong-vs-eventual-consistency | yes | (F) State the CAP theorem. (M) Why can't you have all three? (M) Is a given database CP or AP? | — |
| sd.quorum-intuition | Quorums and majority | I | sd.multi-leader-and-leaderless | yes | (F) Why do clusters use an odd number of nodes? (M) What does R + W > N guarantee? | — |
| sd.consensus-raft | Leader election and consensus intuition (Raft) | A | sd.quorum-intuition | yes | (M) What problem does consensus solve? (S) Walk through a Raft election. | — |
| sd.two-phase-commit | Two-phase commit | A | sql.what-is-a-transaction, sd.what-is-a-distributed-system | yes | (M) How do you do a transaction across two databases? (S) Downsides of 2PC? | — |
| sd.saga-pattern | Saga pattern | A | sd.two-phase-commit | yes | (M) What is a saga and a compensating action? | — |

### M8 Queues and async processing
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.message-queue | Message queue | B | sd.sync-vs-async-communication | yes | (F) What is a message queue and why use one? (F) Name a use case. | — |
| sd.producers-and-consumers | Producers, consumers, competing consumers | B | sd.message-queue | yes | (F) How do you scale consumers? | — |
| sd.pub-sub | Publish/subscribe | B | sd.message-queue | yes | (F) Queue vs pub/sub? | — |
| sd.idempotency | Idempotency | B | cs.http-methods | yes | (F) What is idempotency? (F) Which HTTP methods are idempotent? (M) How do you make a payment API safe to retry? | — |
| sd.delivery-semantics | At-most / at-least / exactly-once delivery and idempotent consumers | I | sd.message-queue, sd.idempotency | yes | (F) Explain at-least-once delivery. (M) Is exactly-once possible? | — |
| sd.backpressure | Backpressure, queue depth and load shedding | I | sd.producers-and-consumers | yes | (F) What happens if producers are faster than consumers? (S) What do you do when overloaded? | — |
| sd.message-ordering | Ordering and partitions in queues | I | sd.pub-sub | no | (F) Can you guarantee message order? | — |
| sd.async-job-processing | Background jobs and workers | I | sd.message-queue | no | (F) How would you handle a long-running task such as video encoding? | — |
| sd.event-driven-architecture | Event-driven architecture | I | sd.pub-sub | no | (F) What is event-driven architecture? | — |
| sd.transactional-outbox | Transactional outbox / dual write | A | sd.delivery-semantics, sql.what-is-a-transaction | yes | (M) How do you update a DB and publish an event reliably? | — |
| sd.cqrs-and-event-sourcing | CQRS and event sourcing | A | sd.event-driven-architecture | no | (M) What is CQRS? (S) Event sourcing trade-offs? | — |

### M9 Reliability and protection
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.timeouts | Timeouts | B | sd.sync-vs-async-communication | yes | (F) Why must every network call have a timeout? | — |
| sd.retries-and-backoff | Retries, backoff and jitter | I | sd.timeouts, sd.idempotency | yes | (F) What is exponential backoff? (M) What is a retry storm? | — |
| sd.circuit-breaker | Circuit breaker | I | sd.retries-and-backoff | yes | (F) What is a circuit breaker? (M) Closed / open / half-open states? | — |
| sd.graceful-degradation | Graceful degradation and bulkheads | I | sd.circuit-breaker | no | (F) What do you show when a dependency is down? (S) How do you stop one failing dependency taking down everything? | — |
| sd.rate-limiting | Rate limiting: why and where | B | sd.reverse-proxy | yes | (F) What is rate limiting and why do it? (M) Where do you put it? | — |
| sd.token-bucket | Token bucket and leaky bucket | I | sd.rate-limiting | yes | (F) Explain the token bucket algorithm. | — |
| sd.window-rate-limiters | Fixed and sliding window limiters | I | sd.rate-limiting | yes | (F) Fixed vs sliding window? (M) What is the burst problem at window edges? | — |
| sd.distributed-rate-limiting | Rate limiting across many servers | A | sd.token-bucket, sd.distributed-cache | yes | (M) How do you rate-limit across a cluster? | — |
| sd.redundancy-and-failover | Redundancy: active-active vs active-passive | I | sd.single-point-of-failure | no | (F) Active-active vs active-passive? | — |
| sd.backups-and-dr | Backups, RPO and RTO | I | sd.replication-basics | no | (F) What are RPO and RTO? (F) Replication vs backup? | — |
| sd.multi-region-architecture | Multi-region architecture | A | sd.redundancy-and-failover, sd.global-load-balancing | no | (S) How would you make a service survive a region outage? | — |
| sd.contention-and-locking | Double booking: contention and locking | I | cs.race-conditions-critical-sections, sql.locks-shared-exclusive | no | (F) Optimistic vs pessimistic locking? (M) How do you avoid double booking? | — |
| sd.deployment-strategies | Rolling, blue-green and canary deployments | I | sd.redundancy-and-failover | yes | (F) Blue-green vs canary deployment? (F) How do you release without downtime? | — |

### M10 Architecture styles
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.three-tier-architecture | Three-tier architecture | B | sd.client-server-model | no | (F) What are the layers of a web application? (F) Web server vs application server? | — |
| sd.monolith-vs-microservices | Monolith vs microservices | B | sd.three-tier-architecture | no | (F) Monolith vs microservices? (M) When would you NOT use microservices? | — |
| sd.api-gateway | API gateway | B | sd.reverse-proxy, sd.monolith-vs-microservices | yes | (F) What is an API gateway? (F) API gateway vs load balancer? | — |
| sd.service-discovery | Service discovery | I | sd.monolith-vs-microservices | yes | (F) How do services find each other? | — |
| sd.database-per-service | Database per service | I | sd.monolith-vs-microservices | no | (F) Should microservices share a database? | — |

### M11 Security basics
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.authn-vs-authz | Authentication vs authorization | B | sd.client-server-model | no | (F) Authentication vs authorization? | — |
| sd.password-storage | Password hashing and salting | B | sd.authn-vs-authz, cs.hashing-vs-encryption | no | (F) How should passwords be stored? (F) Why salt? | — |
| sd.jwt | JSON Web Tokens | I | sd.authn-vs-authz, cs.cookies-and-sessions | yes | (F) Session vs token authentication? (F) What is a JWT and what is inside? (M) How do you revoke a JWT? | — |
| sd.oauth2-flow | OAuth 2.0 and "Sign in with" | I | sd.jwt | yes | (F) What is OAuth? (M) OAuth vs OpenID Connect? | — |
| sd.api-keys-and-rbac | API keys and role-based access | I | sd.authn-vs-authz | no | (F) API key vs token? (F) What is RBAC? | — |
| sd.common-web-attacks | Common attacks: DDoS, injection, XSS, CSRF | I | sd.authn-vs-authz | no | (F) What is SQL injection? (F) XSS vs CSRF? | — |
| sd.cors-and-same-origin | CORS and same-origin policy | I | sd.what-is-an-api | no | (F) What is CORS and why does the browser block my request? | — |

### M12 Observability
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.logs-metrics-traces | Logs, metrics and traces (incl. distributed tracing) | B | sd.monolith-vs-microservices | no | (F) Logs vs metrics vs traces? (M) How do you debug a slow request across ten services? | — |
| sd.monitoring-and-alerting | Monitoring and alerting | B | sd.logs-metrics-traces | no | (F) What would you monitor on a web service? (M) What makes a good alert? | — |
| sd.sli-slo-sla | SLI, SLO, SLA, error budget | I | sd.monitoring-and-alerting, sd.availability-and-nines | no | (F) SLA vs SLO vs SLI? | — |
| sd.latency-percentiles | Percentiles: p50, p95, p99 | I | cs.latency-bandwidth-throughput | yes | (F) What is p99 latency? (M) Why p99 rather than the average? | — |

### M13 Estimation and design patterns
| id | title | level | prereqs | anim | fresher-question seeds | maps to existing |
|---|---|---|---|---|---|---|
| sd.interview-delivery-framework | Framework for a design interview | B | sd.scalability-basics | no | (F) How do you structure a design interview? (F) What do you clarify first? | — |
| sd.back-of-envelope-estimation | Back-of-envelope estimation | I | cs.latency-bandwidth-throughput | yes | (F) Why estimate at all? (F) Estimate QPS and storage for a photo app. | — |
| sd.read-heavy-vs-write-heavy | Read-heavy vs write-heavy systems | B | sd.what-is-caching, sd.replication-basics | no | (F) How does the read/write ratio change the design? | — |
| sd.realtime-updates | Real-time updates at scale | I | cs.websockets-vs-polling, sd.pub-sub | yes | (F) Polling vs WebSockets for a chat app? (M) How would you push updates to millions of users? | — |
| sd.large-file-uploads | Large file uploads and presigned URLs | I | sd.object-storage-and-blobs | no | (F) How do you upload a 5 GB video reliably? | — |
| sd.typeahead-trie | Autocomplete and tries | I | sd.search-and-inverted-index | yes | (F) How would you build autocomplete? | — |
| sd.bloom-filter | Bloom filters (and cache penetration) | I | sd.cache-aside | yes | (F) What is a Bloom filter? (M) What if clients keep asking for keys that do not exist? | — |
| sd.feed-fanout | Fan-out on write vs on read | A | sd.message-queue, sd.cache-aside | yes | (M) Push vs pull feed? (S) How do you handle celebrities? | — |
| sd.geospatial-indexing | Geohash and quadtrees | A | sd.partition-key-choice | yes | (M) How do you find nearby drivers? | — |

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
- clocks-and-ordering — Why can't you trust wall-clock time across servers? Logical vs physical clocks.
- heartbeats-failure-detection — How does a cluster detect a dead node?
- distributed-lock-ttl — Why is a distributed lock with a TTL dangerous (fencing tokens)?
- service-mesh — What problem does a service mesh solve?
- feature-flags — How do you release safely with feature flags and rollbacks?
- design-url-shortener, design-news-feed, design-chat, design-rate-limiter, design-ticket-booking, design-notification-system, design-typeahead, design-web-crawler, design-ride-hailing, design-file-sync, design-video-streaming, design-top-k — case studies in the priorities doc's frequency order; each lists the concepts it exercises (URL shortener: unique-id-generation, cache-aside, sharding, read-heavy-vs-write-heavy).

## Review notes
Draft had 142 concepts; final has 107 (cap 120): B 39 / I 58 / A 10; anim yes 60 (56%), anim no 47. Prerequisites verified acyclic and in learning order (script-checked). Senior material was cut or demoted rather than kept.

Merges: `sd.read-through-write-through` + `sd.write-back-write-around` -> `sd.cache-write-policies`; `sd.cache-hit-ratio` -> `sd.what-is-caching`; `sd.ttl-expiry` -> `sd.cache-invalidation`; `sd.sticky-sessions` -> `sd.stateless-services-horizontal-scaling`; `sd.wide-column-stores` + `sd.graph-databases` -> `sd.nosql-families`; `sd.hot-shards` -> `sd.partition-key-choice`; `sd.resharding` -> `sd.consistent-hashing` explanation; `sd.multi-leader-replication` + `sd.leaderless-and-quorums` -> `sd.multi-leader-and-leaderless`; `sd.leader-election` + `sd.raft-consensus` -> `sd.consensus-raft`; `sd.idempotency-and-delivery-semantics` -> `sd.delivery-semantics`; `sd.load-shedding` -> `sd.backpressure`; `sd.bulkhead-and-isolation` -> `sd.graceful-degradation`; `sd.distributed-tracing` -> `sd.logs-metrics-traces`; `sd.cache-penetration-and-bloom-filter` + `sd.probabilistic-structures` -> `sd.bloom-filter`; `sd.monolith-architecture` -> `sd.monolith-vs-microservices`.

Dropped because another domain owns the idea (referenced as prerequisite or "see also" only): `sd.relational-database-recap`, `sd.indexes-for-scale`, `sd.denormalization-tradeoffs` (sql); `sd.rest-api-basics`, `sd.latency-vs-throughput`, `sd.polling-vs-websockets`, `sd.sessions-and-cookies`, `sd.https-and-encryption-overview` (cs); `sd.dead-letter-queue`, `sd.message-queues-vs-logs` (de); `sd.containers-and-orchestration`, `sd.oltp-vs-olap` (aws/de, kept as question items).

Dropped as senior-only or case-study material: `sd.consistency-models`, `sd.clocks-and-ordering`, `sd.gossip-and-failure-detection`, `sd.distributed-locks-and-fencing`, `sd.service-mesh-and-sidecar`, `sd.service-communication`, `sd.feature-flags-and-rollback`, `sd.url-shortening-ids` (a case study). `sd.multi-region-architecture` is kept as the single A-level reliability item; most dropped items above survive as `sd.q.*` question items.

Fresher fit: every B and I row has an (F) seed; former (M)-only entry points such as `sd.pagination`, `sd.l4-vs-l7-load-balancing`, `sd.token-bucket`, `sd.circuit-breaker`, `sd.timeouts`, `sd.global-load-balancing`, `sd.delivery-semantics`, `sd.cache-invalidation`, `sd.consistent-hashing` and `sd.quorum-intuition` were rewritten to start with a fresher question. Added `sd.api-versioning` seeds "why do APIs need versions" and `sd.three-tier-architecture` seed "web server vs application server". The 30 most common fresher/junior system-design questions are covered: client-server, API, REST design, latency vs throughput (cs), scalability, vertical vs horizontal, load balancer and algorithms, SPOF, availability nines, caching, LRU, CDN, cache-aside, SQL vs NoSQL, replication, sharding, consistent hashing, CAP, eventual consistency, message queue, pub/sub, idempotency, rate limiting, circuit breaker, microservices vs monolith, API gateway, JWT/OAuth, SLA/SLO, monitoring, back-of-envelope estimation.

Animation: draft was 65% yes; flipped pagination, connection-pooling, autoscaling, multi-region, sync-vs-async and similar low-motion concepts to no.
