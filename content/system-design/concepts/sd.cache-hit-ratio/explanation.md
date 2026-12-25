The **hit ratio** is the share of cache lookups that find their data in the cache: hits divided by all requests.

Why care: it tells you whether a cache is earning its keep, and small changes in it make big differences to the database.

Count ten reads against a cache that starts empty:

```text
reads:  p1 p2 p1 p3 p1 p2 p4 p1 p2 p5
result: M  M  H  M  H  H  M  H  H  M      (M = miss, H = hit)
hit ratio = 5 hits / 10 reads = 50%
```

**Why the number matters.** Every miss pays the slow trip to the database, and every miss is one more database query. With illustrative timings of 2 ms for a hit and 50 ms for a miss, for 1,000 reads per second:

```text
hit ratio   average time   queries reaching the database
50%         26 ms          500 per second
90%         6.8 ms         100 per second
99%         2.5 ms          10 per second
```

Look at the misses, not the hits: going from 90% to 99% hits means going from 10% to 1% misses, so the database load drops ten times.

**What makes a high ratio possible: locality.** Real traffic is not spread evenly. A few hot keys, such as today's best-selling products, get most of the reads, and the same key tends to be read again soon. So a cache that holds only the hot keys catches most requests.

**What makes data cache-friendly:**

- Read often, by many requests.
- Changes rarely, so copies stay correct for a long time.
- The same answer for many users.

Data unique to each request, or changing on every write, caches badly.

**Your design also sets the ratio.** If you cache a whole product page under a key that includes the user (`page:p1:user9`), ten users viewing the same product cause ten misses. Cache the shared product data under one key (`product:p1`) and add the user's bits afterwards: one miss, then nine hits.

> The hit ratio is hits divided by all requests. Only misses reach the database, so 90% to 99% cuts its load tenfold. High ratios come from skewed, repeated reads; cache data that is read often, changes rarely and is shared, and design keys so it is shared.
