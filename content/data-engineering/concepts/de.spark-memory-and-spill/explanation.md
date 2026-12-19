Every Spark executor has a **fixed amount of memory**. When a task's data does not fit, Spark first **spills** it to disk, which is slow but safe. An **out-of-memory error** (OOM) happens only when something cannot be spilled.

Why care: "Why does a Spark job hit OOM?" is a standard mid-level question, and the answer tells you which knob to turn.

**How an executor's memory is used.** An executor is one process running several tasks at once, one per core. Its memory has:
- **Execution memory**: working space for shuffles, joins, sorts and aggregations.
- **Storage memory**: cached data. Execution and storage share one pool and can borrow from each other.
- **Overhead**: memory outside that pool, for example the Python processes that run PySpark code.

The tasks running at the same time **share** execution memory. With 4 cores, each task gets roughly a quarter. More cores per executor means less memory per task.

**Spill.** A task receives a big shuffle partition. Rows arrive, memory fills. Instead of failing, Spark:
1. Sorts what it holds and writes it to a file on local disk.
2. Frees the memory and keeps reading rows.
3. At the end, merges the spilled files with what is in memory.

The job survives but pays for extra disk writes and reads. The Spark UI (its monitoring web page) shows spill per stage: a sign partitions are too big.

**When OOM still happens.** Spill only works for data that can be cut into pieces. Typical causes:
- **One value that must be held whole**, such as `collect_list` building one giant list for a hot key.
- **A table broadcast to every executor** that is too big.
- **Memory outside the pool**, such as Python workers, exceeds the overhead, and the cluster kills the executor.
- On the driver: `collect()` on a large result.

**What to change.**
- Make partitions smaller: more shuffle partitions.
- Fix skew, so one key does not land in one huge partition.
- Give each task more memory: more executor memory, or fewer cores per executor.
- Filter and select before the shuffle; avoid `collect()` and oversized broadcasts.

> Executor memory is shared by its running tasks: execution for shuffles and joins, storage for cache, plus overhead. A partition that does not fit spills to disk and gets slower. OOM comes from data that cannot spill, big broadcasts, Python memory or collect.
