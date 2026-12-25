AWS does not have one database; it has a **purpose-built** database for each common shape of data. Picking one means matching the data and its questions to the right service.

**Why care:** "Which AWS database would you use for X?" and "DynamoDB or Aurora?" are standard design questions. A good answer starts from the workload, not the product list.

**Start from the access patterns**: what is stored, and what exact questions the app asks.

| Workload | Service |
|---|---|
| Tables, joins, transactions, ad-hoc SQL | **RDS / Aurora** |
| Lookups by key at huge or spiky scale | **DynamoDB** |
| Sub-millisecond reads, sessions, leaderboards | **ElastiCache** |
| JSON documents queried by field (MongoDB-style) | **DocumentDB** |
| Relationships followed many hops (friends of friends, fraud rings) | **Neptune** (graph) |
| Readings stamped with time (metrics, sensors) | **Timestream** |
| Big analytical queries over history | **Redshift** (data warehouse) |

A **graph database** stores things and the links between them, so "who is connected to whom, three steps away" is fast. A **time-series database** is built for "average temperature per minute over the last day". A **data warehouse** scans billions of rows for reports, which would slow down the database serving your app.

**DynamoDB or Aurora?**
- **DynamoDB** when access patterns are known and simple (get or query by key), traffic is huge or unpredictable, and you want steady millisecond reads with no servers to size.
- **Aurora** when you need joins, multi-table transactions, reporting, or the questions are still changing.

**Rules of thumb.**
- When unsure, start relational. It is the most flexible, and most data is relational.
- Using two stores is normal: Aurora for orders, ElastiCache for sessions, Redshift for reports.
- Don't pick a database for its novelty; each extra one is another system to run and secure.

> Match the store to the data's shape and access patterns: Aurora/RDS for relational, DynamoDB for key-value at scale, ElastiCache for speed, DocumentDB, Neptune and Timestream for documents, graphs and time-series, Redshift for analytics. Default to relational unless a clear need says otherwise.
