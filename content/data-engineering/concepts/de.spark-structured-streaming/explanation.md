**Spark Structured Streaming** lets you process a stream with the same DataFrame code you use for batch. The trick: Spark treats the stream as an **unbounded table**, a table that keeps gaining rows, and keeps your query's result up to date as rows arrive.

Why care: "What is Structured Streaming?" is a common Spark question, and the micro-batch idea explains its latency and how it recovers from crashes.

**The code looks like batch.**

```python
clicks = (spark.readStream
          .schema("user STRING, page STRING")
          .json("/landing/clicks/"))            # new files keep arriving

counts = clicks.groupBy("page").count()        # ordinary DataFrame code

query = (counts.writeStream
         .outputMode("complete")
         .format("console")
         .option("checkpointLocation", "/chk/clicks")
         .trigger(processingTime="10 seconds")
         .start())
```

`readStream` instead of `read`, `writeStream` instead of `write`; the `groupBy` in the middle is unchanged.

**What happens: micro-batches.** Every 10 seconds, the **trigger**, Spark checks the source for new data. The new rows are appended to the unbounded input table, and Spark runs a small batch job over **only those new rows**. For an aggregation it keeps the running counts so far as **state**, and adds the new rows to them instead of re-reading everything.

Batch 1 sees 3 clicks: /home 2, /cart 1. Batch 2 sees 2 more, one /home and one /pay: the result becomes /home 3, /cart 1, /pay 1.

**Output modes** say what is written to the sink after each batch:

- **complete**: the whole result table, every time;
- **update**: only the rows that changed in this batch;
- **append**: only new rows that will never change again, the default.

**The checkpoint location** stores which input each batch covered, plus the state. After a crash, Spark reads it, restores the counts and carries on from where it stopped, so with a replayable source and an idempotent sink each record affects the result once.

**Latency.** Micro-batches give latencies from well under a second to a few seconds, which suits most pipelines. Spark also has a continuous processing mode for lower latency, but it supports only simple operations and is rarely used.

> Structured Streaming treats a stream as an unbounded table and runs an ordinary DataFrame query on it incrementally: each micro-batch reads only the new rows, updates saved state and writes the result in the chosen output mode, with a checkpoint so restarts resume.
