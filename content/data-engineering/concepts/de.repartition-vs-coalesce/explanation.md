Both `repartition` and `coalesce` change how many **partitions** (chunks of rows) a DataFrame has. The difference is whether rows travel across the network.

Why care: "repartition vs coalesce?" is one of the most asked Spark fresher questions, and picking the wrong one either wastes a shuffle or leaves the work unbalanced.

**The example.** A DataFrame has 8 partitions spread over two executors (worker processes), with uneven sizes (illustrative row counts):

```python
df.rdd.getNumPartitions()          # 8, sizes 3 5 2 6 | 4 1 5 2
df.coalesce(4)                     # 4 partitions: 8 8 5 7
df.repartition(4)                  # 4 partitions: 7 7 7 7
df.repartition(12)                 # 12 partitions
df.coalesce(12)                    # still 8
```

**coalesce: merge neighbours, no shuffle.** `coalesce(n)` glues together partitions that already sit on the **same executor**. No row crosses the network, so there is no **shuffle** (the expensive regrouping of rows across machines). It is cheap, but:
- It can only **reduce** the count. Asking for more does nothing.
- The merged partitions can be **uneven** (8, 8, 5, 7 above).
- Because nothing is regrouped, it can also shrink the work before it: `coalesce(1)` may squeeze the whole previous step onto one core.

**repartition: full shuffle, even result.** `repartition(n)` sends every row to a new partition, spreading them evenly. It costs a full shuffle, but it can **increase or decrease** the count and fixes unbalanced partitions. `repartition(n, "city")` also puts all rows with the same city in the same partition.

**When to use which.**
- Writing output and want fewer files after a filter shrank the data: **coalesce**.
- Need more parallelism, even sizes, or rows grouped by a key: **repartition**.
- Going down to a handful of partitions from heavy work: often **repartition**, so the heavy work keeps its parallelism and only the final write is narrow.

> coalesce reduces the number of partitions by merging ones on the same executor, so there is no shuffle, but sizes can be uneven and it cannot increase the count. repartition does a full shuffle: more expensive, but it can go up or down and balances rows evenly or by a column.
