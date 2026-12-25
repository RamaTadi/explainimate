You added an index on `ordered_on`, yet this query still reads the whole table:

```sql
SELECT * FROM orders
WHERE EXTRACT(YEAR FROM ordered_on) = 2026;
-- plan: Seq Scan on orders
--   Filter: (EXTRACT(year FROM ordered_on) = 2026)
```

(`EXTRACT(YEAR FROM ...)` is PostgreSQL's spelling of `YEAR(...)` in MySQL and SQL Server.)

Why care: "why is my indexed query still slow?" and "why does `WHERE YEAR(d) = 2024` not use the index?" are classic interview questions.

**Why the index is skipped.** The index is a sorted list of the **stored** dates. The condition asks about the **year** of each date, a value computed on the fly that the index does not store or sort by. To find matches, the database must compute the year for every row and compare it: a full table scan. The function wrapped around the column hides it from the index.

**The fix: keep the column bare.** Ask the same question as a range on the column itself:

```sql
WHERE ordered_on >= DATE '2026-01-01'
  AND ordered_on <  DATE '2027-01-01'
-- plan: uses the index orders_ordered_on_idx
```

Now the index jumps to the first 2026 date and reads forward until 2027. The `<` on the next year includes every day of 2026, with no worry about the last day.

A condition the index can search like this is called **sargable**, from "search argument": the column stands **alone on one side** and the other side is a value. The same rule fixes arithmetic: move the math to the value side.

```sql
WHERE amount * 2 > 60   -- not sargable: computed for every row
WHERE amount > 30       -- sargable: the same rows, index used
```

**When you can't rewrite it.** Case-insensitive search needs `LOWER(email)`. Then index the expression itself, so the index is sorted by the computed value; the query must use exactly the same expression:

```sql
CREATE INDEX ON customers (LOWER(email));
SELECT * FROM customers WHERE LOWER(email) = 'asha@mail.com';
```

A leading wildcard, `LIKE '%ne'`, has the same problem: the matches can start with any letter, so a sorted index has no place to jump to.

**Verify.** Run `EXPLAIN` before and after: the plan should change from `Seq Scan` to a scan on your index.

> "An index is sorted by the stored column values, so wrapping the column in a function or calculation forces a full scan. Keep the column bare: turn `YEAR(d) = 2026` into a date range and move math to the other side, or create an expression index, then confirm with EXPLAIN."
