A cache holds a **copy** of data. When the database changes, the copy is now **stale**: out of date. **Cache invalidation** means removing or replacing that stale copy so readers get the new value.

Why care: "How do you keep the cache and database consistent?" and "How do you pick a TTL?" are standard follow-ups to any caching answer.

**The problem in one example.** A product costs $10, and the cache holds `price:7 = 10`. At second 10 the database changes the price to $12. The cache still says $10, and every reader gets the wrong price until the cached copy goes away.

**Fix 1: a TTL.** A **TTL** (time to live) is an expiry timer on each cache entry. When it runs out, the entry is deleted, and the next read loads the fresh value. With a 30-second TTL set at second 0, readers see $10 until second 30: **stale for up to the TTL**.

**Fix 2: delete on write.** Whenever the app changes the database, it also deletes the cache key:

```python
def update_price(pid, price):
    db.execute("UPDATE products SET price = %s WHERE id = %s", (price, pid))
    cache.delete(f"price:{pid}")          # next read reloads it

cache.set(f"price:{pid}", price, ttl=300) # still expires after 5 minutes
```

The next read misses and loads $12. The stale window shrinks to almost zero.

Why delete instead of writing the new value into the cache? If two writers update the cache at the same moment, their cache writes can land in the wrong order and leave the older price behind. A delete is safe in any order.

**Use both.** Deletes can be lost, for example if the app crashes between the database write and the delete. A TTL is the **safety net**: even then, the stale copy disappears within the TTL.

**Picking a TTL** is a trade-off. Short TTL: fresher data, but more misses, so more load on the database. Long TTL: fewer misses, but staler data. Ask how stale the business can tolerate: seconds for stock and prices, hours for a profile picture.

> I delete the cache key whenever the database row changes, so the next read reloads fresh data, and I keep a TTL as a safety net that bounds staleness if a delete is lost. The TTL length trades freshness against database load.
