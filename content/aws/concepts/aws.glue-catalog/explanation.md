The **Glue Data Catalog** is a central list of table definitions for files in S3. A **crawler** is a Glue program that reads those files and writes the definitions for you.

Why care: SQL engines cannot query a pile of files until something tells them the columns and where the files live. "What does a Glue crawler do?" is a standard data question.

**What the catalog holds.** Only **metadata**, data about the data. For each table:

- column names and types (`order_id bigint`, `amount double`)
- the file format (CSV, JSON, Parquet)
- the S3 location (`s3://acme-lake/raw/orders/`)
- its **partitions**: sub-folders such as `dt=2026-12-01/` that split the data by a column's value, so queries for one day read one folder.

The files never move. Deleting a catalog table does not delete the data.

**What a crawler does.** You point it at an S3 path and run it, on demand or on a schedule.

1. It lists the folders and reads a sample of each file.
2. It infers the format and each column's type.
3. It spots folder names like `dt=2026-12-01` and turns `dt` into a partition column.
4. It creates the table in the catalog, or updates it if new columns or partitions appeared.

**One catalog, many engines.** Athena, Spark jobs on Glue or EMR, and Redshift Spectrum (Redshift's way of reading S3) all read the same definition. Define `orders` once and every tool sees the same columns.

**The partition trap.** Tomorrow a new folder `dt=2026-12-03/` lands. Queries ignore it until that partition is **registered** in the catalog. Register it by re-running the crawler, by adding the partition in SQL, or by letting Athena compute partitions from a pattern (partition projection).

**Crawler or hand-written schema?** Crawlers are quick for exploring unknown data. But they guess: a column of IDs may come out as a string, and an odd file can create an extra table. Production pipelines often define the schema explicitly and run crawlers only when the shape of the data changes.

> The Glue Data Catalog stores table metadata for S3 data: columns, types, format, location and partitions, shared by Athena, EMR, Glue and Redshift. A crawler samples the files, infers the schema and partitions, and writes the table. New partitions must be registered before queries see them.
