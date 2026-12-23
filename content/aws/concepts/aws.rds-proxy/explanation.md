Lambda and relational databases can clash. A traffic spike makes Lambda start hundreds of copies of your function, and each copy opens its own database connection. The database runs out of connections and starts refusing everyone.

**Why connections are the bottleneck.** A **connection** is an open, logged-in session between a client and the database. A relational database such as PostgreSQL or MySQL spends memory and a worker on every open connection, so it has a maximum. Past it, new clients get a "too many connections" error, and well before it the database slows down.

**Why Lambda hits it.** Each execution environment handles one request at a time and keeps its own connection, usually created outside the handler so warm requests reuse it. That is good practice, but at a concurrency of 500 it means about 500 connections, most of them idle at any instant between queries.

```text
without proxy: 500 environments -> 500 database connections
with proxy:    500 environments -> proxy -> about 20 database connections
                (numbers illustrative)
```

**RDS Proxy** is a managed **connection pool**: a middleman that keeps a small set of real database connections open and shares them.
- Functions connect to the proxy's address instead of the database's. The code barely changes.
- When a function runs a query or transaction, the proxy **lends** it one pooled connection, then takes it back for the next caller.
- If every pooled connection is busy, requests wait briefly instead of crashing the database.
- During a database failover (the standby taking over), the proxy keeps the functions' connections open and reconnects behind them.

**Other fixes that work with it**
- **Reserved concurrency** caps how many copies of the function can run, which caps connections.
- A **queue** such as SQS in front turns a spike into a steady stream of writes.
- For new designs, DynamoDB avoids the problem: it is called over HTTP and has no connection limit.

The trade-off: the proxy adds a small extra hop and a cost, so use it when many short-lived clients share one relational database.

> Each Lambda environment holds its own database connection, so a spike can exceed the database's connection limit. RDS Proxy pools a few real connections and lends one per query or transaction, so many functions share few connections; I also cap concurrency or buffer with a queue.
