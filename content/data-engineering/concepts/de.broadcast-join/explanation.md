A **broadcast join** copies a small table to every executor (worker process), so the big table can be joined where it already sits, with **no shuffle** of the big table. It is the most common fix for a slow join.

Why care: "What is a broadcast join and when do you use it?" is a stock Spark interview question, and it often turns a slow job into a fast one.

**The example.** `orders` has a billion rows; `countries` has 200.

```python
from pyspark.sql import functions as F
orders.join(F.broadcast(countries), "country_code")
```

**The default: sort-merge join.** For two large tables, Spark **shuffles both** by a hash of the join key, so matching keys meet in the same partition, then sorts each side and walks them together. Here that means moving a billion order rows across the network just to meet 200 country rows.

**The broadcast join.**
1. The **driver** (the process that plans the job) collects the small table.
2. It sends a **full copy** to every executor. This is the broadcast.
3. Each executor builds a **hash table** from its copy: an in-memory lookup from key to row.
4. Each executor reads its own order rows and looks each one up. The orders **never move** and are never sorted.

In `explain()` you see `BroadcastExchange` and `BroadcastHashJoin` instead of two `Exchange`s and a `SortMergeJoin`.

**When Spark does it.** Automatically, when its size estimate for one side is below a threshold setting (10 MB by default). You can force it with `F.broadcast(df)` when you know a table is small but Spark's estimate is too high, for example after a filter.

**The limits.**
- The small table must fit in memory on the driver **and** on every executor. Broadcasting a big table causes out-of-memory errors.
- Every executor gets a copy, so a medium table times many executors adds up.
- It suits a large table joined to a small lookup table. Two large tables still need the sort-merge join.

> A sort-merge join shuffles and sorts both tables by the key. A broadcast join sends a full copy of the small table to every executor, each builds a hash table and joins its local rows, so the big table never moves. Use it when one side fits comfortably in memory.
