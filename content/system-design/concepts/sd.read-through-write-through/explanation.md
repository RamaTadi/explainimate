In **cache-aside**, your app does all the work: it checks the cache, reads the database on a miss and fills the cache itself. **Read-through** and **write-through** move that work into the cache layer. The app talks only to the cache, and the cache talks to the database.

Why care: "read-through vs cache-aside" and "what is write-through?" are common first caching questions, and the answer is about *who* does the work and *when* the database is updated.

**Read-through: the cache loads on a miss.**

```python
# cache-aside: the app does both jobs
user = cache.get("user:42")
if user is None:
    user = db.read("user:42")
    cache.set("user:42", user)

# read-through: the app asks only the cache
user = cache.get("user:42")  # on a miss, the cache reads the db itself
```

On a miss, the cache reads the database, keeps a copy and returns it. The first read is still slow; every later read is a fast **hit** (the value was already in the cache). The app's code becomes one line, and every service using the cache gets the same loading logic.

**Write-through: every write goes through the cache.**

```python
cache.set("user:42", {"name": "Ravi"})  # cache writes the db, then returns
```

The app writes to the cache. The cache writes the same value to the database and confirms to the app only after the database has accepted it. So right after any write, the cache and the database hold the same value, and the next read is a fresh hit.

**The trade-offs.**

- Every write now waits for two writes, the cache and the database, so writes are slower.
- The cache fills with everything that is written, even values nobody reads again. A **TTL** (time to live: an expiry timer on each entry) clears those out.
- If the database write fails, the cache must not keep the new value, or the two disagree.

They are often used together: read-through fills the cache on reads, write-through keeps it fresh on writes.

> With read-through, the app asks only the cache and the cache loads from the database on a miss. With write-through, each write goes to the cache and the database together before it is confirmed, so the cache is never stale, at the cost of slower writes.
