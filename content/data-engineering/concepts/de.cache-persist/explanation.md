`cache()` tells Spark to **keep a DataFrame's computed rows** after the first time it is computed, so later uses skip the work. `persist()` does the same, but lets you choose where the rows are kept.

Why care: a DataFrame reused by two actions is silently computed twice. That is one of the most common reasons a Spark job is slower than it should be.

**The example.**

```python
clean = (raw.filter("amount > 0")
            .join(customers, "id"))     # expensive
clean.cache()
clean.count()                           # action 1: computes, then stores
clean.groupBy("city").count().show()    # action 2: reads the stored rows
```

**Why it happens.** Spark is **lazy**: `clean` is not data, it is a **recipe** (read, filter, join). Every **action** (a call that needs a result, like `count` or `show`) runs the whole recipe from the source. Without `cache()`, the file is read and the join runs **twice**.

**What cache does.** `cache()` marks the DataFrame. It is lazy too: nothing is stored yet. The first action computes the partitions (chunks of rows) and keeps them on the executors (the worker processes). The second action reads those stored partitions and skips the read, filter and join.

**cache vs persist.** `persist(level)` takes a **storage level**:
- memory only: fastest; partitions that do not fit are recomputed when needed.
- memory and disk: what does not fit in memory goes to local disk.
- disk only: slower, but saves memory.

`cache()` is just `persist()` with the **default level**, which for DataFrames is memory and disk. Call `unpersist()` to free the space when you are done.

**When not to cache.**
- The DataFrame is used **only once**: storing it is pure overhead.
- It is **cheap to recompute**, like a plain file read.
- It is **too big**: it pushes other data out of memory or spills to disk, and can be slower than recomputing.

> A DataFrame is a lazy recipe, so each action recomputes it. cache() keeps its partitions after the first action so later actions reuse them; persist() does the same with a chosen storage level, and cache() is persist() with the default. Cache only what is reused and expensive.
