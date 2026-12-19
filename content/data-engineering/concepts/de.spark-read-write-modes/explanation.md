Reading and writing files is where most Spark jobs start and end. Two choices matter most: **how Spark learns the column types** when it reads, and **what happens to existing data** when it writes.

Why care: "What are Spark's save modes?" is a standard fresher question, and a wrong save mode either fails the nightly job or silently duplicates or deletes data.

**Reading: where the schema comes from.** A **schema** is the list of column names and types.
- A CSV with no options gives **every column as text**.
- `inferSchema=True` makes Spark read the data an **extra time** to guess types. It can guess wrong: a zip code `01234` becomes the number `1234`.
- Best: **give the schema yourself**. Parquet files already store their schema, so no guessing is needed.

```python
df = (spark.read.option("header", True)
           .schema("order_id INT, amount DOUBLE, zip STRING, order_date DATE")
           .csv("raw/orders/"))
```

**Writing: save modes.** The output path `lake/orders/` already has files. The **save mode** decides what happens:

| mode | result |
|---|---|
| `append` | new files are added next to the old ones |
| `overwrite` | old data is deleted, new data takes its place |
| `ignore` | nothing is written, no error |
| `error` (default) | the job fails: path already exists |

```python
df.write.mode("append").partitionBy("order_date").parquet("lake/orders/")
```

Rerunning an `append` job writes the same rows twice. `overwrite` is safe to rerun but replaces everything at that path.

**partitionBy: one folder per value.** `partitionBy("order_date")` writes a sub-folder per date, such as `order_date=2026-12-01/`. The column's value moves into the folder name. Later queries that filter on the date read only the matching folders.

**One trap.** `overwrite` together with `partitionBy` replaces **the whole table** by default, even dates not in the new data. Turning on **dynamic partition overwrite** makes it replace only the dates present in the new data.

> Spark reads CSV columns as text unless you infer or, better, provide a schema. On write, the save mode decides what happens to existing data: append adds, overwrite replaces, ignore skips, and error, the default, fails. partitionBy writes one folder per column value.
