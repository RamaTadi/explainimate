A **view** is a saved query with a name. You read it exactly like a table, but it stores **no rows**: each time you select from it, the database runs the saved query against the real tables.

Why care: "What is the difference between a view and a table?" and "a view and a materialized view?" are common questions. The answer is about **what is stored**.

```sql
CREATE VIEW big_orders AS
SELECT id, amount
FROM orders
WHERE amount > 20;

SELECT * FROM big_orders;   -- 101 | 30.00
                            -- 104 | 45.00
```

**How it works.** `CREATE VIEW` stores only the query text. `SELECT * FROM big_orders` is replaced by the saved query, which then reads `orders` as it is **right now**. Add an order of 60.00 to `orders` and the next read of `big_orders` shows three rows, with no extra step. A view is never out of date, because it has no data of its own to go stale.

Views are used to:
- give a long query (joins, filters) a short name, so people stop copying it around;
- show some users only certain columns or rows, without giving them the whole table.

The cost: every read pays for the full query again.

**Materialized view.** A materialized view runs the query **once** and stores the result rows on disk, like a table:

```sql
CREATE MATERIALIZED VIEW big_orders_snap AS
SELECT id, amount
FROM orders
WHERE amount > 20;

REFRESH MATERIALIZED VIEW big_orders_snap;
```

Reading it is fast, because nothing is recomputed. But it is a **snapshot**: new orders do not appear in it until someone runs `REFRESH MATERIALIZED VIEW`, which reruns the query and replaces the stored rows. Teams usually refresh on a schedule (say every hour), so it suits slow, heavy reports where slightly old numbers are acceptable, such as a dashboard of daily totals.

| | stores | data is | reading it |
|---|---|---|---|
| view | only the query | always current | reruns the query |
| materialized view | result rows | as fresh as the last refresh | fast |
| table | rows you write | what you wrote | fast |

> A view is a stored query, not stored data: each read reruns it, so it is always current. A materialized view stores the result, so reads are fast but stale until it is refreshed; I use it for heavy reports that can tolerate slightly old data.
