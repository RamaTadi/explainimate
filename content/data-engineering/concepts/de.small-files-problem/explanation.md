The **small files problem** is when a table is stored as thousands of tiny files instead of a few large ones. The data is the same size, but every query that reads it gets much slower.

Why care: "What is the small files problem and how do you fix it?" is a standard data lake and Spark interview question.

**Where tiny files come from.**
- A frequent job writes a new file on every run. A job that runs every minute makes 1,440 files a day.
- Too many partitions: each folder ends up with only a sliver of data.
- Many parallel writers: in Spark, each **task** (one unit of parallel work) writes its own file into every partition it touches.

**Why tiny files are slow.** Every file has a **fixed cost** that does not depend on its size. The engine must list it, send a request to object storage to open it, read its footer (the Parquet metadata), and schedule work for it. For a 128 MB file that cost is small next to reading the data. For a 1 MB file the cost can be larger than the read itself.

Take 1 GB of data. As 1,000 files of 1 MB, a scan pays the fixed cost 1,000 times. As 8 files of 128 MB, it pays it 8 times. The bytes read are the same; the overhead is not. The table's metadata also grows with every file it must track.

**The fix: compaction.** A **compaction** job reads the small files of a partition and rewrites them as a few large files, then the small ones are removed. Teams usually aim for files of roughly 128 MB to 1 GB and run compaction on a schedule, for example nightly on yesterday's partitions.

```python
df = spark.read.parquet("lake/events/dt=2025-01-01/")      # 1,000 small files
(df.repartition(8)                                          # 8 groups of rows
   .write.mode("overwrite")
   .parquet("lake/events_compacted/dt=2025-01-01/"))       # 8 large files
```

It writes to a new location because a job should not overwrite the files it is still reading. Switching readers over safely is a later lesson.

**Prevention.** Write fewer, bigger files in the first place: batch data for longer before writing, group rows into fewer output files before the write, and do not partition on columns with too many values.

> Many tiny files make every scan pay a fixed per-file cost (list, open, read the footer) thousands of times. Compaction rewrites them into a few large files; writing bigger batches and avoiding over-partitioning prevents it.
