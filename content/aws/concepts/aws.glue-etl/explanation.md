An **AWS Glue job** is an ETL program (extract, transform, load) that AWS runs for you. You write a script; Glue supplies the machines, runs it, and shuts them down.

Why care: turning raw files into clean, query-ready tables is the core of every data lake, and "Glue vs EMR?" is a common follow-up.

**Spark without a cluster.** Glue jobs run **Apache Spark**, an engine that splits a big dataset across several machines and processes the pieces in parallel. Normally you would build and look after a cluster. Glue is **serverless**: you choose how many **workers** (machines) to use, and Glue starts them for the run only. You pay per second of worker time.

**A typical job.**

```python
dyf = glue.create_dynamic_frame.from_catalog(
    database="lake", table_name="orders_raw")
df = dyf.toDF().filter("amount > 0")
df = df.dropDuplicates(["order_id"])
df.write.mode("append").partitionBy("dt") \
  .parquet("s3://acme-lake/clean/orders/")
```

1. **Extract.** The job asks the Glue Data Catalog for `orders_raw`. The catalog says where the files are and what columns they have. Each worker reads a different slice of the files.
2. **Transform.** Drop broken rows, remove duplicates, fix types. Each worker handles its own slice.
3. **Load.** Write the result as **Parquet** (a compressed, column-by-column file format), split into one folder per date. The clean table is ready for Athena.
4. The workers stop. Nothing keeps running, or costing money, between runs.

**Running it every night.** A nightly job should not reprocess every old file. Turn on **job bookmarks**: Glue remembers which files earlier runs already read, so each run handles only new ones. Jobs are started by a schedule, by an event such as a file arriving, or by a pipeline of jobs.

**When not Glue.** Glue trades control for convenience. If you need full control of the Spark setup, other big-data tools, or cheaper long-running heavy workloads, a managed cluster such as EMR fits better.

> A Glue job is serverless Spark: Glue starts workers, the script reads a catalog table from S3 in parallel, transforms it, writes partitioned Parquet, and the workers stop. You pay per second of worker time, and job bookmarks make reruns process only new files.
