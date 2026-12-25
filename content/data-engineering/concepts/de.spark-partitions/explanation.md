A **partition** is one chunk of a DataFrame's rows, stored on one executor (a worker process in the cluster). Spark never processes a DataFrame as one piece: it processes its partitions in parallel.

Why care: the partition count is the first knob to check when a Spark job is slow, and "what is a partition?" is a standard fresher question.

**The rule that explains everything.** In each stage, Spark runs **one task per partition**. One core (one CPU worker) runs one task at a time. So the number of partitions decides how many cores can work at once.

**The example.** A cluster has 4 cores and the same data arrives in three ways (numbers illustrative):

- **2 partitions**: only 2 cores work, 2 sit idle. Each task is huge, so it is slow and may run out of memory.
- **8 partitions**: every core works, in two waves of 4 tasks. The job finishes about twice as fast as with 2.
- **400 tiny partitions**: every task has a fixed cost to schedule, start and report back. With tiny tasks, that overhead is bigger than the real work, and the job slows down again.

**Where the count comes from.**
- **Reading files**: Spark splits the input into chunks of roughly a hundred megabytes, one partition each.
- **After a shuffle** (regrouping rows across machines, for a join or `groupBy`): a setting decides the count, 200 by default, however big the data is (adaptive execution may merge small ones at runtime).

You can check it:

```python
df = spark.read.parquet("orders/")
df.rdd.getNumPartitions()   # e.g. 8
```

**Rule of thumb.** Aim for **a few partitions per core** (2 to 4 is common), each roughly 100 to 200 MB. Enough tasks to keep every core busy, few enough that overhead stays small.

**Changing it.** `repartition(n)` reshuffles the rows into exactly `n` even partitions. `coalesce(n)` merges existing partitions into fewer without a shuffle. The next lesson compares them.

> A partition is a chunk of rows on one executor. Spark runs one task per partition per stage, and each core runs one task at a time, so the partition count sets the parallelism. Too few leaves cores idle with huge tasks; too many adds per-task overhead; aim for a few per core.
