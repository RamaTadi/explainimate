Two words decide whether an index helps a query.

- **Cardinality** is how many **distinct values** a column has. In a table of a million orders, `id` has a million, `customer_id` maybe 10,000, and `status` just 2 (`'paid'` and `'refunded'`).
- **Selectivity** is the **share of rows a condition matches**. `id = 42` matches 1 row in a million: very selective. `status = 'paid'` matches 99%: not selective at all.

Why care: "why does an index on a low-cardinality column rarely help?" is a common interview question, and it explains why the database sometimes ignores your index.

```sql
SELECT * FROM orders WHERE id = 42;               -- 1 row: index
SELECT * FROM orders WHERE customer_id = 7;       -- ~100 rows: index
SELECT * FROM orders WHERE status = 'paid';       -- 99% of rows: full scan
SELECT * FROM orders WHERE status = 'refunded';   -- 1% of rows: index
```

**Why few matches matter.** An index finds matching rows in sorted order, but each match then costs a separate jump to wherever that row is stored in the table. A **full table scan** reads the whole table once, straight through, which is much cheaper per row. With a handful of matches, a few jumps win easily. When most rows match, the index would mean nearly a million separate jumps plus reading the index, so reading the table once is cheaper. The break-even point is usually a small share of the table, a few percent or less, depending on the table.

**Who decides?** The **planner**, the part of the database that chooses how to run a query. It keeps **statistics** for each column, including the number of distinct values and the most common values with how often each appears. From those it estimates how many rows a condition matches and picks index or full scan.

**Low cardinality is a hint, not the rule.** If `status` were split 50/50, no value would be selective and the index would be close to useless. But here `'refunded'` is rare, so the same index helps queries for refunds and not for paid orders. What matters is how many rows **this value** matches.

**In practice:** index columns that your queries filter to a small set of rows; don't expect an index to speed up a condition that matches most of the table; and check the chosen plan with `EXPLAIN` instead of guessing.

> "Cardinality is the number of distinct values; selectivity is the share of rows a condition matches. An index pays off only for selective conditions, because each match costs a jump into the table, while a full scan reads everything once. So a low-cardinality column rarely benefits, unless you query a rare value."
