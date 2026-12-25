A **cache** is a small, fast store that keeps copies of data that is read often, so most reads don't have to go to the slower place where the data really lives.

Why care: caching is the first tool for making a slow system fast, and "what is caching and why does it help?" is one of the most common system design questions.

Picture a shop. The **database** is a big warehouse at the edge of town: it holds everything, but every trip takes a while. The cache is a shelf by the counter: it holds only a few items, but they are right there. A cache usually lives in memory (RAM), which is much faster to read than disk, and often sits closer to the app than the database.

Every read checks the cache first:

```text
get p7   -> not in cache: MISS -> read database, store a copy -> reply   (slow)
get p7   -> in cache:     HIT  -> reply from cache                       (fast)
get p3   -> MISS ...
get p7   -> HIT
```

A **hit** means the data was in the cache. A **miss** means it was not, so the request goes to the database and the answer is copied into the cache for next time.

**Why it works:** reads repeat. In most systems a small set of popular items, today's top products or a celebrity's profile, gets most of the reads. A cache much smaller than the database can still catch most requests.

**Hit ratio** measures how well it works:

```text
hit ratio = hits / (hits + misses)      e.g. 5 hits out of 7 requests ≈ 71%
```

Each hit gives two wins: a faster reply for the user and one less query on the database, so the database can serve more users.

**The costs:**

- **Stale data.** The cache holds copies. If the database changes, the copy can be out of date until it is refreshed or removed.
- **Limited space.** When the cache is full, something must be **evicted** (removed) to make room.
- **One more component** to run, size and monitor.

Cache data that is read often and changes rarely.

> A cache is a small, fast store of copies of frequently read data. Hits are served without touching the slow source, which cuts latency and database load; it works because reads repeat. The costs are possibly stale data and limited space.
