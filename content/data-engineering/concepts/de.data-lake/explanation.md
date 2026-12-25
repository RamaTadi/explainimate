A **data lake** is cheap storage that keeps data of every shape as files, exactly as it arrived: CSV exports, JSON events, logs, images, chat text, Parquet files. Nothing is cleaned or modelled on the way in.

Why care: most modern pipelines land data in a lake first, and "What is a data lake, and what is a data swamp?" is a standard interview question.

**How it is organised.** A lake is mostly folders of files, usually on cheap cloud storage. Teams keep a simple layout so files can be found:

```text
lake/raw/clicks/2026-12-16/part-0.json
lake/raw/orders/2026-12-16/orders.csv
lake/clean/clicks/part-0.parquet
```

**How it is read.** A lake is **schema-on-read**: the shape is applied by whoever reads the files. A program or query engine opens them and interprets the columns at that moment:

```python
import pandas as pd
clicks = pd.read_parquet("lake/clean/clicks/")
print(clicks.groupby("page").size())
```

Parquet files carry their own column names and types, so they are the usual format for the cleaned parts of a lake.

**Why keep one.**
- **Cheap**: storing a file costs far less than keeping it in a warehouse table.
- **Any format**: text, images and nested JSON don't fit neat tables but fit in a lake.
- **Keep the raw copy**: when cleaning logic changes, or a new question comes up, you can reprocess the original data.

**The data swamp.** A lake has no built-in rules, so it can decay. Two years later there are thousands of folders, no owners, no descriptions, and three files called `cust_final.csv`, `cust_new/` and `cust_backup.csv`. Nobody knows which one is right, so nobody trusts any of them. That is a **data swamp**: the data is there but useless.

**Preventing it:** register every dataset in a **catalog** (a searchable list with owner, description and schema), keep separate zones such as `raw/` and `clean/`, follow one naming convention, and delete data nobody uses.

> A data lake stores raw data of any format cheaply as files and applies the schema when it is read. It keeps everything for later processing, but without a catalog, owners and clear zones it becomes a data swamp nobody can trust.
