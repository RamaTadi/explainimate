Spark survives a crashed machine without keeping copies of its in-memory data. Instead, every partition remembers its **lineage**: where it came from and which steps built it. Lost data is simply rebuilt.

Why care: "How does Spark recover from a lost partition?" and "What is lineage?" are standard Spark questions, and the answer explains why a failing executor slows a job down instead of killing it.

**The example.** A job reads a file in 3 splits (chunks of the input), filters, then maps (transforms each row). Each of 3 executors (worker processes) builds one partition in its memory:

```
split 1 → filter → map    on executor 1
split 2 → filter → map    on executor 2
split 3 → filter → map    on executor 3
```

**Lineage is the recipe.** The driver, the process that plans the job, recorded these steps when you wrote the code. For partition 2 the recipe is: "read split 2 from storage, apply the filter, apply the map."

**An executor dies.** Executor 2 crashes and its partition disappears from memory. The driver notices and:
1. Finds which partitions were lost: only partition 2.
2. Looks up partition 2's lineage.
3. Reruns those tasks on a healthy executor: read split 2 again, filter, map.

Partitions 1 and 3 are untouched. Recovery costs only the lost work, and no memory was spent on backup copies.

**After a shuffle.** If the dead executor also held shuffle files (rows written out to be regrouped by a key for the next stage), the driver reruns the earlier tasks that wrote them, then continues.

**Limits.**
- **Long lineage, slow recovery.** A job that loops hundreds of times builds a very long recipe. A **checkpoint** writes the data to reliable storage and cuts the chain, so recovery starts from there.
- **Cache is not a backup.** Cached data on a dead executor is lost too, and rebuilt from lineage.
- **The driver holds the lineage.** If the driver dies, the whole application fails and must be restarted.
- The source must still be readable and give the same data.

> Each partition carries its lineage, the source and transformations that built it. When an executor dies, the driver reruns only the lost partitions' tasks elsewhere from that recipe. Very long lineages are cut with a checkpoint; a driver failure is not covered.
