A **data lake** keeps all of a company's data as files in cheap storage, in any format, and lets many tools analyse them. On AWS the storage is **S3**.

Why care: "How would you build a data lake on AWS?" and "Which service for OLTP and which for OLAP?" are two of the most common AWS data questions.

**Zones.** Files are grouped by how processed they are, usually as prefixes (folders) in S3:

- **raw**: exactly what arrived, CSV exports, JSON events, database dumps. Never edited, so you can always reprocess.
- **clean**: checked, de-duplicated, converted to **Parquet** (a columnar file format) and split by date.
- **curated**: tables shaped for one use, such as daily sales per country.

```text
s3://acme-lake/raw/orders/2026-12-01/orders.csv
s3://acme-lake/clean/orders/dt=2026-12-01/part-0.parquet
s3://acme-lake/curated/daily_sales/dt=2026-12-01/part-0.parquet
```

**A catalog.** Files alone have no column names or types. The **Glue Data Catalog** stores table definitions: columns, types, format and the S3 location. Every engine reads the same definitions.

**Many engines, one copy.** S3 only stores; it does not compute. So **storage is separate from compute**: Athena runs SQL on the files, Redshift can query them, EMR and Glue run Spark jobs on them, and SageMaker trains models from them. Each engine starts when needed and you pay for it separately. The data is stored once.

**OLTP vs OLAP on AWS.** **OLTP** (online transaction processing) is the app's own work: save this order, read this user, in milliseconds, with many small writes. **OLAP** (online analytical processing) scans millions of rows to answer questions such as revenue by month.

| job | AWS services |
|---|---|
| OLTP | RDS, Aurora, DynamoDB |
| OLAP | Athena on the S3 lake, Redshift |

Data flows one way: the OLTP database serves the app, and copies are exported into the lake's raw zone for analytics. Never run heavy reports against the production database.

> A data lake on AWS is files in S3 organised into raw, clean and curated zones, described in the Glue Data Catalog and read by many engines, with storage separate from compute. OLTP stays in RDS, Aurora or DynamoDB; OLAP runs on the lake with Athena or in Redshift.
