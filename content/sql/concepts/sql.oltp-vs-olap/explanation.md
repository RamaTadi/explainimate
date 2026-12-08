A database can do two very different jobs. **OLTP** (online transaction processing) *runs* the business: many small reads and writes, each touching a few rows, right now. **OLAP** (online analytical processing) *studies* the business: a few big queries that read millions of rows to answer questions.

Why care: "OLTP vs OLAP?" opens most data-warehouse interviews, and it explains why companies keep a second copy of their data.

**OLTP: one row at a time.** When Dana checks out, the shop's app runs tiny queries:

```sql
INSERT INTO orders (id, customer_id, amount, ordered_on)
VALUES (105, 4, 20.00, '2026-02-15');

SELECT * FROM orders WHERE id = 105;
```

Each one touches one row, but every column of it. Thousands of customers do this at the same time, so each query must finish in milliseconds and the data must stay correct while many writes happen together.

**OLAP: one column across every row.** At month end, an analyst asks how much the shop sold:

```sql
SELECT SUM(amount) AS revenue
FROM orders;
-- revenue: 115.50
```

This query changes nothing. It reads the `amount` of **every** order, often years of history, and ignores the other columns.

**Different shapes, so different designs.**

| | OLTP | OLAP |
|---|---|---|
| typical query | change one order | total sales per month |
| rows per query | a few | millions |
| writes | constant and tiny | loaded in batches |
| data | the current state | history |
| schema | normalized | denormalized |

OLTP tables are normalized, so a write changes one place and stays consistent. OLAP tables are shaped for reading: wider, with fewer joins. Analytics databases often store each column separately, so summing `amount` reads only that column.

**Why keep them apart.** If the big report runs on the checkout database, it competes for the same disk and processor, and checkouts slow down. So the usual design copies data from the OLTP database into a separate analytical database, a **data warehouse**, on a schedule.

> OLTP serves many small, concurrent transactions on current data, with a normalized schema tuned for fast, safe writes. OLAP runs a few large read-only queries that scan and aggregate history, so it lives in a separate, read-optimized and often denormalized store.
