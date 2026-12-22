**Cache-aside**, also called **lazy loading**, is the most common way to use a cache: the application itself checks the cache, and only on a miss reads the database and puts the result into the cache.

Why care: it is the default caching pattern in system design answers, and "what happens on a cache miss?" is asked constantly.

The cache sits *beside* the app, not between the app and the database. The app runs this logic (Python, with `cache` and `db` as client objects):

```python
def get_user(user_id):
    key = f"user:{user_id}"
    user = cache.get(key)            # look in the cache
    if user is not None:
        return user                  # hit
    user = db.query_user(user_id)    # miss: read the DB
    cache.set(key, user, ttl=300)    # store a copy
    return user
```

Walk through it:

1. First call for user 42: `cache.get` returns `None`, a **miss**. The app reads the database, stores a copy with a TTL (an expiry time, here 300 seconds) and returns it.
2. Next call: `cache.get` finds the copy, a **hit**. The function returns early and the database is not asked.

**Writes** go to the database first, then **delete** the cached key:

```python
def update_name(user_id, name):
    db.update_user(user_id, name)   # 1. database first
    cache.delete(f"user:{user_id}") # 2. drop the copy
```

The next read misses and loads the fresh value. Deleting is safer than writing the new value into the cache, because two concurrent writers could leave the wrong one there.

**Good points:**

- Only data that is actually read gets cached, so space isn't wasted (that is the "lazy" part).
- If the cache goes down, the app still works by reading the database, just slower.

**Costs:**

- The first read of every key is a miss, so a freshly started (cold) cache sends a burst of reads to the database.
- The cache and database can disagree. If a delete fails or races with a read, the stale copy lives until its TTL expires, which is why you always set one.
- The caching logic lives in application code, repeated wherever data is read.

> In cache-aside the app checks the cache first; on a miss it reads the database, stores the result with a TTL and returns it. Writes update the database and delete the cached key, so the next read reloads fresh data.
