**Apache Spark** is an open-source engine for processing large amounts of data in parallel on a **cluster** (a group of machines working together). You write one program; Spark splits the data and the work across many machines and combines the results.

Why care: "What is Spark?" and "Why is it faster than MapReduce?" open most data engineering interviews, and Spark is the default tool for big batch jobs.

**The problem it solves.** You need total sales per city from 1 TB of sales files. With illustrative numbers, one machine reading 200 MB per second needs about 83 minutes just to read the data, before any work. Its memory cannot hold it all either.

**The idea: split and work in parallel.**
1. Spark splits the data into **partitions**: chunks that can be processed independently.
2. Each worker machine processes its share of partitions **at the same time** as the others.
3. Partial results, such as per-city subtotals, are combined into the final answer.

With 4 workers, each reads a quarter of the data: about 21 minutes instead of 83, plus a little time to coordinate. Need it faster? Add machines.

**What you write.** A short program in Python (PySpark), Scala or SQL:

```python
from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.getOrCreate()
sales = spark.read.parquet("s3://shop/sales/")
totals = sales.groupBy("city").agg(F.sum("amount").alias("total"))
totals.write.parquet("s3://shop/city_totals/")
```

You never say which machine reads which file. Spark plans the work, sends pieces to the workers, **re-runs pieces that fail** when a machine dies, and gathers the results.

**Why it replaced MapReduce.** Hadoop MapReduce also split work across machines, but it wrote intermediate results to disk between every step, and you expressed everything as map and reduce functions. Spark keeps intermediate data **in memory** when it fits, offers a rich API (filter, join, group, SQL), and runs batch jobs, SQL, streaming and machine learning in one engine.

**When not to use it.** Data that fits comfortably on one machine is usually faster and simpler without a cluster.

> Spark is a distributed processing engine: it splits data into partitions, processes them in parallel on a cluster, and combines the results. It replaced MapReduce because it keeps intermediate data in memory and offers one easy API for batch, SQL and streaming.
