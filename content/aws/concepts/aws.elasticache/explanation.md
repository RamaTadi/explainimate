**ElastiCache** is AWS's managed **in-memory cache**: a fast key-value store that keeps copies of popular data in RAM, so your app does not have to ask the database every time.

**Why care:** "Why add a cache?" and "Redis vs Memcached?" come up in almost every AWS or system design interview.

**Why it is fast.** A database like RDS reads from disk and runs a query. A cache just looks up a key in memory, which takes well under a millisecond.

**How the app uses it (cache-aside).** The app checks the cache first and fills it on a miss:

```python
def get_product(pid):
    hit = cache.get(f"product:{pid}")
    if hit:
        return json.loads(hit)                 # hit: from memory
    row = db.fetch_product(pid)                # miss: ask RDS
    cache.set(f"product:{pid}", json.dumps(row), ex=300)  # keep 5 min
    return row
```

- A **hit** returns the stored copy; the database is not touched.
- A **miss** reads the database, stores a copy with a **TTL** (time to live: an expiry time), and returns it.

If most reads are hits, pages get faster and the database handles far fewer queries. That can save you a bigger instance or extra read replicas.

**What "managed" means.** AWS runs the cache nodes (the machines) inside your network, patches them and replaces failed ones. You pick the engine and the node size.

**Redis vs Memcached.**
- **Redis** (offered as Redis OSS or Valkey, a compatible open-source copy): rich data types such as lists, sets and sorted sets, good for sessions, counters and leaderboards. It keeps **replicas** in other Availability Zones and fails over automatically. The usual choice.
- **Memcached**: plain key-value only, no replicas, no backups. If a node dies, its data is gone. Fine for a simple, throwaway cache.

**The catch.** The cache is a copy, never the source of truth. It can serve **stale** data until the TTL expires, so delete the key when the data changes.

> ElastiCache is a managed in-memory cache in front of a database: the app checks it first, hits return in under a millisecond, misses read the database and fill the cache with a TTL. Pick Redis for data structures and failover, Memcached for a plain cache.
