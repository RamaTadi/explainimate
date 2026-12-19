An **RDD** (resilient distributed dataset) is Spark's original, low-level collection: a list of any Python objects, cut into partitions spread across executors. DataFrames are built on top of it.

Why care: "What is an RDD?" and "RDD vs DataFrame?" still come up in fresher interviews, and the answer explains why DataFrame code is usually faster.

**The smallest example.** `sc` is the `SparkContext`, the low-level entry point (`spark.sparkContext`).

```python
rdd = sc.parallelize([("Pune", 250), ("Delhi", 80),
                      ("Goa", 120), ("Pune", 40)], 2)
big = rdd.filter(lambda r: r[1] > 100)
big.collect()
# [('Pune', 250), ('Goa', 120)]
```

`parallelize(..., 2)` splits the four tuples into 2 partitions. `filter` keeps the tuples whose second value is over 100.

**Three properties.**
- **Distributed**: each partition lives on an executor and is processed there, in parallel.
- **Immutable**: `filter` does not change `rdd`. It returns a **new** RDD, `big`. `rdd` still holds all four tuples.
- **Lazy with a memory of its parents**: `big` only records "made from `rdd` by this filter". Nothing runs until an action such as `collect()`. That recorded chain, the **lineage**, is what makes it *resilient*: a lost partition can be rebuilt from it.

**Why DataFrames usually win.** An RDD holds plain objects, and you pass your own functions. To Spark, `lambda r: r[1] > 100` is a black box: it cannot see that you compare a number with 100. So it cannot optimise anything; it just calls your function on every object.

The same filter on a DataFrame is `df.filter(df.amount > 100)`. Spark knows the column `amount` and the comparison, so its optimizer can read only the needed columns and push the filter into the read. Rows are also stored in a compact form instead of as Python objects.

**Datasets** are the typed form of DataFrames in Scala and Java; Python has none.

**When to use an RDD today.** Rarely. Use DataFrames by default. Reach for RDDs only for low-level control over how records are partitioned and processed, for data that does not fit a table, or when maintaining old code.

> An RDD is an immutable, partitioned collection of arbitrary objects, transformed lazily and rebuilt from its lineage when lost. Spark cannot see inside RDD functions, so it cannot optimise them; DataFrames have a schema and are optimised, so they are the default.
