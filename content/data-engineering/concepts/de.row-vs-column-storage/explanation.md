A table has rows and columns, but a disk stores one long sequence of bytes. So every storage format must decide an order: **row by row** or **column by column**. That one choice decides which queries are fast.

Why care: "row vs columnar storage?" is one of the most common data engineering interview questions, and it explains why analytics tools prefer Parquet over CSV.

**A small table:**

| id | customer | country | amount |
|---|---|---|---|
| 101 | Ana | PT | 30 |
| 102 | Bo | US | 12 |
| 103 | Cy | PT | 8 |
| 104 | Di | IN | 45 |

**Row-oriented** storage writes each record whole, one after another:

```text
101 Ana PT 30 | 102 Bo US 12 | 103 Cy PT 8 | 104 Di IN 45
```

**Column-oriented** (columnar) storage writes all values of one column together:

```text
101 102 103 104 | Ana Bo Cy Di | PT US PT IN | 30 12 8 45
```

**Why the order matters.** A disk is read in **blocks**, fixed-size chunks; reading part of a block costs the whole block. Now run an analytics query:

```sql
SELECT SUM(amount) FROM orders;
```

In row layout the amounts are scattered, one inside every record, so the reader must load every block, including names and countries it never uses. In column layout the amounts sit together, so it reads one region and skips the rest. Real analytics tables often have dozens of columns, so reading only one or two of them saves most of the work.

A bonus: one column holds values of one type that often repeat (`PT`, `PT`, `US`...), so columns **compress** much better than mixed rows.

**The trade-off.** Fetching or writing one whole order flips the picture. Row layout reads or appends one contiguous piece. Column layout must touch every column's region to rebuild one record.

So the choice follows the workload from OLTP vs OLAP:
- **Row storage** for transactions (OLTP): many small reads and writes of whole records. Examples: app databases, CSV, Avro.
- **Column storage** for analytics (OLAP): few large scans of a few columns. Examples: Parquet, ORC, data warehouses.

> Row storage keeps each record together, so reading or writing one record is cheap: ideal for OLTP. Column storage keeps each column together, so analytic queries read only the columns they need, and similar values compress well: ideal for OLAP scans.
