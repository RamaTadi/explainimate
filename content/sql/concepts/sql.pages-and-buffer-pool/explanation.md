A database never reads a single row from disk. It reads the whole **page** that holds the row (a page is a fixed-size block storing many rows). And it keeps the pages it has read in memory, in a cache called the **buffer pool**, because memory is far faster than disk.

**Why this is the cost that matters.** Checking a row in memory is nearly free; fetching a page from disk is many times slower. So the real question about a query's speed is usually: **how many pages did it need, and were they already in memory?**

**How a read works.**

1. A query needs the row with `id = 103`, which lives on page 3.
2. The database looks in the buffer pool first.
3. **Miss**: page 3 is not there. It is read from disk into a free slot in the pool. Slow.
4. The next query that needs page 3 finds it in the pool: a **hit**. Fast, no disk at all.

**When the pool is full.** Memory is limited, so the pool has a fixed number of slots. To load a new page, the database **evicts** (removes) a page that has not been used recently and reuses its slot. Busy pages tend to stay; pages read once get pushed out.

**What you see from outside.**

- The **first run** of a query can be slow and the **second run fast**, with nothing changed. The first run loaded the pages (a "cold" cache); the second found them in memory (a "warm" cache).
- In PostgreSQL, `EXPLAIN (ANALYZE, BUFFERS)` shows this per query: `shared hit` counts pages found in the buffer pool, `read` counts pages that had to be fetched.

```sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT *
FROM orders
WHERE id = 103;
-- (example output line) Buffers: shared hit=3 read=1
```

**Judgment for interviews.** When timing a query, run it more than once and say whether the cache was warm. A benchmark measured only on a warm cache can look great and then be slow in production on data nobody has touched recently. Indexes and selective filters help partly because they **touch fewer pages**, so more of the work fits in memory.

> "Databases read whole pages and cache them in the buffer pool. A hit is served from memory; a miss goes to disk, which is much slower. When the pool is full, rarely used pages are evicted. That's why a second run is often faster, and why touching fewer pages matters."
