Write-through sends every write to the cache and the database together. Two other policies make a different choice. **Write-back** writes to the cache now and to the database *later*. **Write-around** writes to the database and skips the cache.

Why care: "write-back vs write-through" and "what is the risk of write-back?" are standard caching questions.

```python
# write-back: the cache confirms at once, writes the database later
cache.set("likes:7", 3)       # ok immediately; entry marked dirty
# ...later, the cache flushes its dirty entries in one batch

# write-around: write the database, skip the cache
db.write("report:9", data)
cache.delete("report:9")      # drop any old copy so it is not stale
```

**Write-back (also called write-behind).** The write lands only in the cache, and the app gets its "ok" straight away. The cache marks the entry **dirty**: changed, but not yet saved in the database. A little later it **flushes**: it writes the dirty entries to the database, often many at once. Three quick likes on the same post become one database write.

- Gain: the fastest writes, and far fewer database writes.
- Risk: until the flush, the newest value lives **only in the cache**. If the cache crashes, writes the app was told succeeded are **lost**. The database is also briefly behind.

**Write-around.** The write goes straight to the database. The cache is not filled; any old copy of that key is deleted so nobody reads a stale value.

- Gain: the cache is not crowded with data that is written but rarely read soon, such as logs or bulk imports.
- Cost: the first read after a write is a **miss**, a trip to the database.

**When to use which.** Write-back suits data you can afford to lose or rebuild, like view counters. Write-around suits write-heavy, read-rarely data. When every write must survive and be read soon, use write-through.

> Write-back confirms a write once it is in the cache and saves it to the database later in batches: very fast, but a cache crash loses unflushed writes. Write-around writes only the database, keeping rarely-read data out of the cache, at the cost of a miss on the next read.
