**Partitioning** splits a table's data files into separate folders, one per value of a chosen column. For sales data, the usual choice is the sale date: one folder per day.

Why care: it is the simplest way to make a big table cheap to read and safe to rewrite. "What is partitioning and why do it?" is a standard fresher question.

**Without it.** A `sales` table is a folder of Parquet files. Rows from every day are mixed inside every file. A query for one day still has to open all of them, because any file might hold that day's rows.

**With it.** You pick a column, here `dt` (the sale date), and write each day's rows into its own folder:

```
sales/
  dt=2026-12-01/part-0.parquet
  dt=2026-12-02/part-0.parquet
  dt=2026-12-03/part-0.parquet
```

The folder name holds the column and its value, written `column=value`. This naming is called **Hive-style**, after the tool that made it popular. Most tools write it for you:

```python
import pandas as pd
df = pd.DataFrame({"dt": ["2026-12-01", "2026-12-02", "2026-12-02"],
                   "amount": [40, 25, 60]})
df.to_parquet("sales/", partition_cols=["dt"])   # one folder per dt value
```

(File names inside each folder vary by tool; `part-0` is illustrative.)

**Two payoffs.**

- **Reads skip folders.** `WHERE dt = '2026-12-02'` only needs the `dt=2026-12-02` folder. With a year of data, that is 1 folder out of 365.
- **Writes touch one slice.** Data arrives a day at a time. A daily job adds one new folder, and fixing a bad day means replacing only that day's folder.

**Which column?** One that most queries filter on, with a modest number of distinct values. Dates are the classic choice. A column like `user_id`, with millions of values, would create millions of tiny folders. A later lesson covers choosing the key.

> Partitioning writes a table into one folder per value of a column, like `dt=2026-12-01/`. Queries filtering on that column read only matching folders, and a day can be rewritten alone. I partition by a commonly filtered column with a modest number of values, such as the date.
