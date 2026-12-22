Once a table is sharded, a query is cheap only if it names the **shard key**, the column that decides which shard holds a row. Any other query has to ask every shard.

Why care: this is the hidden cost of sharding. Interviewers ask "what gets harder once you shard?" and joins are the answer they want.

Take an `orders` table sharded by `user_id` across 3 shards:

```sql
-- names the shard key: the router sends it to ONE shard
SELECT * FROM orders WHERE user_id = 42;

-- doesn't: any shard may hold lamp orders, so ask ALL of them
SELECT * FROM orders WHERE product = 'lamp';
```

**Scatter and gather.** For the second query the router, the piece that forwards queries to shards, sends a copy to every shard (scatter). Each shard answers with its own partial result. The router then combines them (gather). For "top 10 lamps by price", each shard returns its own top 10 and the router merges those into the final 10.

**What it costs:**

- **N times the work.** Every shard runs the query, even the ones with nothing to return. Add shards and it gets worse.
- **As slow as the slowest shard.** The merged answer waits for the last reply. If two shards answer in 20 ms and one in 140 ms (illustrative), the user waits 140 ms.
- **Joins cross the network.** Joining `orders` with a `products` table that lives on another shard means fetching rows between machines for each lookup.

**Design around it:**

1. **Pick the shard key for your most common queries**, so they hit one shard.
2. **Keep related rows together.** Shard `users` and their `orders` by the same `user_id`, and their join stays on one shard.
3. **Copy small, rarely changing tables**, such as `products`, to every shard, so joins with them are local.
4. Send rare cross-cutting reports to a separate store built for analytics, rather than scattering them over live shards.

> A query that names the shard key hits one shard. Anything else scatters to every shard and gathers the results: N times the work, as slow as the slowest shard, and joins need network hops. So pick the key for common queries, co-locate related rows and copy small tables.
