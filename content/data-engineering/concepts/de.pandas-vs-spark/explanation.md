**pandas** is a Python library that loads a whole table into **one machine's memory** (RAM) and works on it there. **Spark** splits a table into partitions spread over many machines. The deciding question is simple: **does the data fit comfortably in one machine's memory?**

Why care: "pandas vs PySpark?" and "What happens when data does not fit in memory?" are common interview questions. Picking Spark for small data wastes money and time; picking pandas for big data crashes.

**The same job, twice.**

```python
# pandas: one machine
df = pd.read_parquet("sales.parquet")
df.groupby("city")["amount"].sum()

# PySpark: a cluster
df = spark.read.parquet("s3://shop/sales/")
df.groupBy("city").sum("amount").show()
```

The code looks alike. What differs is where the data lives.

**pandas needs more memory than the file size.** Compressed files expand when loaded, text columns are costly, and many operations make temporary copies. With illustrative numbers, plan for about 3 times the file size. On a 16 GB laptop:
- 1 GB file → about 3 GB in memory: easy.
- 4 GB file → about 12 GB: tight.
- 10 GB file → about 30 GB: it does not fit. pandas raises a `MemoryError`, or the operating system kills the process, or the machine slows to a crawl as it swaps memory to disk.

**Spark spreads the load.** The same 30 GB over 4 executors with 16 GB each is about 7.5 GB per executor. Need more? Add machines.

**But Spark has fixed costs.** It must start executors, plan the job, and coordinate many machines. For 1 GB that overhead is larger than the work, so pandas finishes first. Spark is also harder to run and to debug.

**Before reaching for Spark, try:**
- reading only the columns and rows you need;
- processing the file in chunks;
- a single bigger machine.

**Rule of thumb.** Fits comfortably on one machine, with room for copies, and will stay that way: pandas. Bigger than one machine, growing fast, or already part of a distributed lake pipeline: Spark.

> pandas holds all data in one machine's memory, so it is simple and fast until the data, plus the copies operations make, no longer fits. Spark spreads partitions over a cluster, so it scales with machines but pays start-up and coordination costs that make it slower on small data.
