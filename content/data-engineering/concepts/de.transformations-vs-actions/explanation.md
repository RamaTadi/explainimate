Spark methods come in two kinds. A **transformation** describes a new DataFrame and does no work. An **action** asks for a result, and only then does Spark actually run anything.

Why care: "transformation vs action" is one of the most asked Spark questions, and it explains why a slow job seems to stall on a line like `count()`.

**The smallest example.**

```python
df  = spark.read.parquet("orders")      # 6 rows
big = df.filter(df.amount > 100)        # transformation: no work
out = big.select("city", "amount")      # transformation: no work
out.count()                             # action: runs everything
# 3
```

The first three lines return at once, however big the data is. Spark only records each step in a **plan**: a list of steps that says how to build the result. On `count()`, the driver (the process running your program) turns the plan into tasks, the executors (worker processes) read the files, filter, select and count, and the number comes back.

**Transformations** return a new DataFrame:
- `filter`, `select`, `withColumn`
- `groupBy(...).agg(...)`, `join`, `orderBy`, `distinct`, `union`

**Actions** return a value to your program or write data out:
- `count`, `show`, `collect`, `take`, `first`
- `write` (saves files or a table)

A quick test: if the method gives you back a DataFrame, it is a transformation. If it gives you a number, rows in Python, or files on disk, it is an action.

**Each action runs the plan again.** Add `out.show()` after `count()` and Spark reads the files and filters them a second time, because the first run kept nothing. If you reuse a DataFrame in several actions, you can **cache** it (keep it in executor memory after the first run), a separate concept.

**What this means when debugging.** A bad value in the data does not fail on the `filter` line. It fails when an action runs, because that is the first time the data is touched.

> Transformations such as filter, select, groupBy and join return a new DataFrame and only add steps to the plan. Actions such as count, show, collect and write trigger a job that runs the whole plan. Each action reruns it unless the data is cached.
