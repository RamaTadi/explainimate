A partitioned table is stored as a tree of folders. The common way to name them is **Hive-style**: every folder is named `column=value`.

Why care: you will read and write paths like this daily, and "What does a partitioned folder structure look like?" is a common fresher question.

**One path, read left to right.**

```
sales/dt=2026-12-01/region=EU/part-0.parquet
```

- `sales/` is the table's root folder.
- `dt=2026-12-01/` holds only rows whose `dt` (sale date) is 2026-12-01.
- `region=EU/` inside it holds only that day's EU rows.
- `part-0.parquet` is a data file.

Each partition column adds one folder level, nested in a fixed order. Two days and two regions give four leaf folders, one per combination.

**Readers rebuild the columns from the names.** When a tool loads `sales/`, it parses each folder name and adds `dt` and `region` to every row it reads from that folder. The files usually do not store those columns at all.

```python
import pandas as pd
df = pd.read_parquet("sales/")   # dt and region appear as columns
```

**Readers also skip folders by name.** For `WHERE dt = '2026-12-02' AND region = 'EU'`, only `dt=2026-12-02/region=EU/` can match, so the other three folders are never opened. This skipping is called **partition pruning** (next lesson).

**Order matters.** A filter on only `region` still has to list every `dt` folder to find the EU folders inside. Put the column most queries filter on first.

**The folder name is the data.** Two consequences:

- A file copied into the wrong folder silently gets the wrong value. Rows from 3 December placed in `dt=2026-12-01/` are read as 1 December.
- Write values in one consistent format. `dt=2026-12-1` and `dt=2026-12-01` are two different partitions.

> A Hive-style layout nests one folder per partition column, named `column=value`, like `sales/dt=2026-12-01/region=EU/`. Readers turn the names back into columns and skip folders that cannot match, so the folder name itself is the data.
