"How do you optimize a slow query?" is one of the most common interview questions. A strong answer is not a list of tricks; it is an **order of work** that starts and ends with measuring.

**The checklist.**

1. **Measure first.** Run `EXPLAIN ANALYZE` and find the step where time and rows explode. Without this you are guessing.
2. **Select only the columns you need.** `SELECT *` reads and sends every column, including big text ones nobody uses. Naming columns means less data to move.
3. **Filter in the database, and early.** Put row conditions in `WHERE`, so fewer rows are joined, grouped and sent. Never fetch a whole table and filter it in application code.
4. **Make filters index-friendly, and index selective ones.** A function wrapped around a column (`DATE_TRUNC('month', ordered_on) = ...`) hides the column from its index; rewrite it as a plain range. Add an index when the filter keeps a small share of a big table.
5. **Avoid N+1.** Don't run one query for a list and then one more query **per row** of that list (the "N+1 query problem", next lesson); fetch everything in one joined query.
6. **Re-measure**, after **each** change, one change at a time, so you know which one helped.

**Walking through it.** A monthly report on `orders` (a million rows) takes about 3 seconds:

```sql
SELECT *
FROM orders
WHERE DATE_TRUNC('month', ordered_on) = '2026-01-01';
```

- `EXPLAIN ANALYZE`: a full table scan reading every row to keep one month.
- Select `id, amount` instead of `*`: a bit faster; less data per row.
- `CREATE INDEX ON orders (ordered_on);` and... **no change**. The plan still scans everything, because the function hides `ordered_on` from the index.
- Rewrite the filter as a range on the bare column:

```sql
SELECT id, amount
FROM orders
WHERE ordered_on >= '2026-01-01'
  AND ordered_on <  '2026-02-01';
```

Now the plan uses the index and the query takes milliseconds.

**What makes the answer sound experienced:** you start from evidence (the plan), you change one thing at a time and re-measure, you check the cache was in the same state for both timings, and you know why an index can be ignored. An inexperienced answer jumps straight to "add an index" without checking whether it is used.

> "I measure with EXPLAIN ANALYZE first, then select only needed columns, filter early in the database, make the filter index-friendly and index it if selective, remove N+1 patterns, and re-measure after each single change."
