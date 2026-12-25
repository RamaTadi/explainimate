When an action runs, Spark turns your code into a **job**, cuts the job into **stages**, and splits each stage into **tasks**, one per partition of the data.

Why care: "How does Spark turn code into jobs, stages and tasks?" is a classic mid-level question, and these three words are exactly what the Spark UI (its monitoring web page) shows you when a job is slow.

**The example.** A sales table stored as 4 files, so Spark reads it as 4 partitions (chunks of rows):

```python
df = spark.read.parquet("sales")
clean = df.filter(df.amount > 0)
by_city = clean.groupBy("city").sum("amount")
by_city.write.parquet("totals")     # the action
```

**Job.** Every action starts one job. Here `write` starts job 1. The job's steps form a **DAG**, a directed acyclic graph: steps joined by arrows that only point forward and never loop back. Read, filter, sum per city, write.

**Stages.** Spark cuts the DAG wherever rows must be **regrouped across machines** by a key. That regrouping is called a **shuffle**. To sum per city, all Pune rows must end up in the same place, but they are spread over all 4 partitions. So `groupBy` causes a shuffle, and the job becomes two stages:
- **Stage 1**: read, filter, and write the results out grouped by city for the shuffle.
- **Stage 2**: collect each city's rows, sum them, write the result.

Steps that need no regrouping, like read and filter, are chained inside one stage and run back to back on the same rows.

**Tasks.** A stage runs as **one task per partition**. Stage 1 has 4 partitions, so 4 tasks. Stage 2 has as many tasks as there are partitions after the shuffle; that number is a setting, 3 in our picture. Each task runs on one executor core, so tasks of a stage run in parallel.

**Stages wait for each other.** Stage 2 cannot start until every stage 1 task has finished, because any of them may hold Pune rows.

**What this tells you.** More partitions mean more parallel tasks. Every shuffle adds a stage boundary and a wait.

> Each action starts a job. Spark cuts the job's DAG into stages at every shuffle, and runs each stage as one task per partition, in parallel on executor cores. A stage starts only when the one before it has finished.
