A **cache stampede** happens when one very popular key expires, and all the requests that arrive in that moment miss together and query the database for the same value at once.

Why care: a cache usually protects the database. During a stampede it does the opposite: one expiry turns into a burst of identical, expensive queries that can slow down or crash the database. "What is a cache stampede and how do you prevent it?" is a classic follow-up.

**How it happens.** The home-page feed is cached with a 60-second TTL (time to live) and read 1,000 times a second. While it is cached, the database is idle. The moment it expires, every request misses. Each one, following cache-aside, rebuilds the feed from the database. Rebuilding takes a while, so more requests pile in and miss too.

**Fix 1: a lock, so only one request rebuilds.**

```python
def get_feed():
    feed = cache.get("feed")
    if feed is not None:
        return feed
    # nx=True: set only if the key does not exist yet, so one caller wins
    if cache.set("lock:feed", 1, nx=True, ex=10):
        feed = db.build_feed()
        cache.set("feed", feed, ex=60)
        cache.delete("lock:feed")
        return feed
    time.sleep(0.05)              # someone else is rebuilding
    return get_feed()             # try again shortly
```

The first request to miss takes the lock and queries the database. The others wait a moment and then find the fresh value in the cache. One query instead of a thousand. A variant serves the old value while one request refreshes it.

**Fix 2: refresh early.** Rebuild a hot key in the background a little *before* its TTL runs out, so it never expires under load.

**Fix 3: jitter.** Add a small random amount to each TTL, so thousands of keys cached at the same time do not all expire together.

**Hot keys.** A big cache is spread over several machines, called **nodes**, and each key lives on one node. A **hot key**, one key with enormous traffic, can overload its node even without expiring. Fixes: keep several copies under different names (`feed#1`, `feed#2`, `feed#3`) on different nodes and read a random one, or cache it for a few seconds in each app server's own memory.

> A stampede is many requests missing the same expired hot key and all hitting the database. I prevent it with a lock so one request rebuilds, early background refresh, and TTL jitter. For a hot key, I spread copies across nodes or cache it locally.
