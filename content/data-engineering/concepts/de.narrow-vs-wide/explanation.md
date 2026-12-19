A **narrow** transformation builds each output partition from **one** input partition. A **wide** transformation needs rows from **many** input partitions to build one output partition.

Why care: "narrow vs wide" is one of the most common Spark questions, and it tells you where the expensive parts of a job are.

**The example.** A DataFrame of orders with a `city` column, split into 3 partitions (chunks of rows on different executors). Pune, Goa and Delhi rows are mixed in all three.

**Narrow: `df.filter(df.amount > 0)`.** To filter partition 1, Spark only needs partition 1. Each task works on its own rows, and nothing moves between machines.
- Other narrow transformations: `select`, `withColumn`, `map`, `union`.
- Spark **chains** consecutive narrow steps inside one stage: read, filter, select run back to back on the same rows, in one task.

**Wide: `df.groupBy("city").sum("amount")`.** To total Pune, Spark needs every Pune row, and they sit in all 3 partitions. So each output partition depends on **all** input partitions. The rows must be regrouped by key across the network: a **shuffle**.
- Other wide transformations: `join` (unless one side is broadcast, meaning copied whole to every executor), `distinct`, `orderBy`, `repartition`, and window functions with `PARTITION BY`.

**Why the difference matters.**
- Every wide transformation is a **stage boundary**. All tasks of the earlier stage must finish and write their rows out before the next stage can start.
- The shuffle writes rows to disk, sends them over the network and reads them back. That is usually the slowest part of a job.

**Rules of thumb.**
- Filter and select **before** a wide step, so less data is shuffled.
- Count the wide steps in your job: each one is a shuffle and a wait.

To picture it: draw arrows from input partitions to output partitions. Straight lines, one to one, mean narrow. Arrows crossing from every input to every output mean wide.

> In a narrow transformation each output partition depends on one input partition, so there is no data movement and steps chain in one stage. In a wide transformation, such as groupBy or join, an output partition needs data from many inputs, which forces a shuffle and a new stage.
