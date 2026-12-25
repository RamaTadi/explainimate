A **TTL** (time to live) is a timer attached to each cache entry. When it runs out, the entry **expires**: the cache deletes it, and the next read has to fetch fresh data.

Why care: a cache holds copies, and copies go out of date. A TTL is the simplest way to put a limit on how out of date they can get.

Follow one entry with a 60-second TTL:

```text
t=0s   read misses -> fetch price:7 = $10 from the database, cache it, TTL 60s
t=30s  read hits   -> $10            (30s left, database not asked)
t=40s  database changes price:7 to $12   (the cache is not told)
t=45s  read hits   -> $10            STALE: older than the database
t=60s  timer reaches 0 -> entry deleted
t=70s  read misses -> fetch $12, cache it with a fresh 60s TTL
```

A **stale** entry is one that no longer matches the database. With a TTL, a change in the database becomes visible **at most one TTL later**. That is the guarantee a TTL gives you, and its limit.

**Choosing the TTL is a trade-off:**

- **Short TTL** (seconds): copies are fresh, but entries expire often, so more reads miss and go to the database. The hit ratio falls and database load rises.
- **Long TTL** (hours): few misses and a light database, but a change can stay invisible for hours.

So ask: **how stale may this data be?**

```text
stock left          seconds     -> TTL ~10 s
product description an hour     -> TTL ~1 h
list of countries   a day       -> TTL ~24 h
```

Data that must be exact, like a bank balance, should not rely on a TTL alone. Delete the cached copy when the data changes (or don't cache it), and keep a TTL only as a **safety net**, so that if a delete is ever missed the stale copy still disappears eventually.

In most caches you set the TTL when you store the value, for example `cache.set("price:7", 10, ttl=60)` in Python-style pseudocode.

> A TTL makes each cache entry expire a fixed time after it is stored, so stale data lasts at most one TTL. A shorter TTL is fresher but causes more misses and database load; choose it from how much staleness the data can tolerate, and use it as a safety net for exact data.
