Every cache that sits in front of a database has to answer two questions for each write: **where does it land**, and **when does the database see it?** The answer is the cache's **write policy**. There are three, plus one rule for reads.

Why care: "write-through vs write-back?" and "which caching strategy would you use here?" come up in almost every design interview. The skill being tested is choosing, not reciting.

**One write, `price = 9`, under each policy:**

| policy | the write lands in | the database sees it | the catch |
|---|---|---|---|
| **write-through** | cache and database | right away | every write waits for both |
| **write-back** | cache only | later, in batches | a cache crash loses unsaved writes |
| **write-around** | database only | right away | the next read is a miss |

- **Write-through** keeps the cache fresh: right after the write, a read gets 9 from the cache.
- **Write-back** confirms as soon as the cache has it, which is the fastest. The entry is **dirty** (changed, not yet saved) until the cache flushes it to the database.
- **Write-around** skips the cache, and deletes any old copy so nobody reads a stale price. Good when data is written much more often than it is read.

**Read-through** is the matching rule for reads: on a miss, the cache itself loads the value from the database, instead of the app doing it as in cache-aside.

```python
# the same write, three policies (pseudocode)
cache.set("price", 9); db.write("price", 9)   # write-through
cache.set("price", 9)                         # write-back: db later
db.write("price", 9); cache.delete("price")   # write-around
```

**How to choose.** Ask two questions. Can you afford to lose a write? Will it be read again soon?

- Must not be lost, read soon (a balance, an order): write-through.
- Written constantly, losing a few is fine (view counters, likes): write-back.
- Written once, rarely read (logs, bulk imports): write-around.

Most systems combine a write policy with read-through or cache-aside for reads.

> Write-through updates cache and database together: fresh but slower writes. Write-back updates the cache and saves later: fastest, but a crash loses data. Write-around writes only the database: clean cache, but a miss next read. I pick by whether a write can be lost and how soon it is read.
