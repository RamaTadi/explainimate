A **shuffle** moves rows between executors so that all rows with the same key end up in the same partition. It is how Spark carries out a wide transformation such as `groupBy`.

Why care: "What is a shuffle and why is it expensive?" is a top Spark question, and slow jobs usually spend their time here.

**The example.** `df.groupBy("city").sum("amount")` over 3 partitions, with Pune, Goa and Delhi rows mixed in each. To total Pune, every Pune row must meet in one place.

**Step 1: pick a destination.** At the end of the first stage, each task (the **map side**) looks at each row's key and computes its destination partition, usually `hash(city) % 3`. A hash turns a value into a number, always the same number for the same value. So every Pune row, in every partition, gets the same destination.

**Step 2: write shuffle files.** Each map task sorts its rows into one bucket per destination and writes them to **shuffle files** on its executor's local disk.

**Step 3: fetch.** The next stage starts. Each task on the **reduce side** fetches its bucket from **every** map task's files, over the network. The Pune reducer now holds every Pune row and can sum them.

**Why it is expensive.**
- Rows are converted to bytes, written to disk, sent over the network, read back and converted again.
- Large buckets may not fit in memory and spill to disk.
- It is a **stage boundary**: the reduce side waits until every map task has finished.

**What triggers a shuffle.** `groupBy` with an aggregation, `join` (unless one side is broadcast, meaning a small table copied whole to every executor), `distinct`, `orderBy`, `repartition`, and window functions with `PARTITION BY`.

**How to shrink it.**
- Filter rows and select only needed columns **before** the shuffle.
- For sums and counts, Spark already adds up rows inside each partition first, then ships one partial total per city instead of every row.
- Broadcast a small table in a join instead of shuffling the big one.

> A shuffle regroups rows by key across executors. Map tasks hash each key to a destination and write buckets to local shuffle files; reduce tasks fetch their bucket from every map task over the network. Disk, network and the stage wait make it expensive, so shrink the data before it.
