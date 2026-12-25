When a database gets slow, don't jump straight to sharding. Climb a **ladder** of fixes, cheapest and simplest first, and stop at the first rung that solves the measured problem.

Why care: "your database is slow, what do you do?" is one of the most common interview questions. The order of your answer, and the reason for it, is what gets graded.

**The ladder, bottom to top:**

1. **Measure, then index.** Find the slow queries and fix them, usually by adding the right index (a sorted lookup structure, so the database skips scanning the whole table). Almost free.
2. **Scale up.** Move to a bigger machine with more memory and CPU. No code changes, but it costs money and has a ceiling.
3. **Cache hot reads.** Keep popular results in a fast in-memory cache (cache-aside), so repeated reads never reach the database. Cost: data in the cache can be stale.
4. **Add read replicas.** Copies of the database that answer reads. Cost: **replication lag**, so a user might not see their own write right away.
5. **Partition the data.** Move a busy table to its own database, or split a huge table by date. Each database now handles fewer writes.
6. **Shard.** Split the rows across many primary databases by a shard key. This finally spreads writes, but brings cross-shard queries, resharding and much more to operate.

**The one rule that decides the order: reads versus writes.** Caches and replicas only help **reads**. Every write still goes to the single primary, and is then copied to every replica, so adding replicas does nothing for a write bottleneck. Only splitting the data across machines (rungs 5 and 6) spreads **writes**.

So before choosing a rung, look at two numbers: which queries are slow, and how much of the load is reads versus writes. A read-heavy app may never need to shard.

```text
slow queries?          → index (rung 1)
mostly reads?          → cache, then replicas (rungs 3-4)
writes maxing primary? → partition, then shard (rungs 5-6)
```

> I'd measure first and climb from cheapest to most complex: indexes, a bigger machine, a cache, read replicas, partitioning, and only then sharding. Caches and replicas scale reads; only splitting the data scales writes.
