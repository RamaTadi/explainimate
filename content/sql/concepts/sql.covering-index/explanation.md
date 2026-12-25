An index lookup normally has two parts: find the matching entries in the index, then follow each entry's pointer to the **table row** to read the other columns. A **covering index** skips the second part: it already holds every column the query needs, so the answer comes from the index alone. This is called an **index-only scan**.

Why care: "what is a covering index?" is a common interview question, and covering a hot query is one of the cheapest big speed-ups there is.

```sql
CREATE INDEX ON orders (customer_id, ordered_on);

SELECT ordered_on FROM orders WHERE customer_id = 1;
-- needs customer_id and ordered_on: both in the index → Index Only Scan

SELECT ordered_on, amount FROM orders WHERE customer_id = 1;
-- amount is not in the index → visit the table row for every match
```

**Why it is faster.** The index entries for customer 1 sit together and already contain the dates, so the database reads a few neighbouring index entries and is done. Add `amount` to the SELECT and every match needs an extra jump to its table row, wherever that row is stored. With thousands of matches, those jumps are most of the work.

**Making the second query covered.** Add the missing column to the index. PostgreSQL's `INCLUDE` stores a column in the index entries without making it part of the sort order:

```sql
CREATE INDEX ON orders (customer_id, ordered_on) INCLUDE (amount);
```

Now both queries are answered from the index alone. Adding `amount` as a third key column would also work; `INCLUDE` just keeps the sort key short.

**Verify it.** Run `EXPLAIN` and look for `Index Only Scan`. If the plan shows a scan that also reads the table, the index does not cover the query.

**The cost.** Each extra column makes the index bigger and every insert and update heavier, because the index is one more thing to write. So cover a few frequent, narrow queries. Never try to cover `SELECT *`, which needs every column: that would be a second copy of the table.

> "An index covers a query when it holds every column the query uses, so the database answers from the index alone, an index-only scan, with no table lookups. Add columns with INCLUDE or as extra key columns, verify with EXPLAIN, and cover only hot, narrow queries because it makes the index bigger and writes slower."
