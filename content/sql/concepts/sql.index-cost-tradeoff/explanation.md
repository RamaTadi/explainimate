An index makes reads faster, so why not put one on every column? Because every index is an **extra sorted structure that must be kept up to date**, and that work is paid on every write.

Why care: "why not index every column?" is a classic interview question, and the answer shows you think about both sides of a trade-off.

```sql
CREATE INDEX ON orders (customer_id);   -- speeds this up:
SELECT * FROM orders WHERE customer_id = 3;

INSERT INTO orders VALUES (105, 4, 20.00, '2026-03-01');
-- writes: the table row + the id index (primary key) + the customer_id index
```

**The read side.** Without an index, `WHERE customer_id = 3` reads every row. With an index on `customer_id`, the database looks up 3 in the sorted index and goes straight to the matching rows.

**The write side.** The table and each index are separate structures. When you insert a row, the database writes the row into the table **and** adds an entry, in its sorted place, to **every** index on the table. The primary key already has an index, so with three more indexes one insert becomes five writes.

- `DELETE` removes the entry from every index too.
- `UPDATE` of an indexed column removes the old entry and adds the new one, so a column that changes constantly is expensive to index.

**Other costs.** Each index takes disk space, often a sizeable fraction of the table, and competes for memory with the data itself. An index that no query uses gives nothing back for any of this.

**How to choose.** Start from the queries, not the columns:

1. Index columns that queries **filter, join or sort by** often, on large tables.
2. Keep tables with heavy write traffic (logs, events) lean.
3. **Verify**: check the query plan (`EXPLAIN`) to confirm the index is actually used, and use the database's per-index usage counts to find indexes that are never read, then drop them.

An index on a column where most rows share the same value rarely helps either, because the database still has to visit most of the table. That idea is called selectivity.

> "Indexes speed up reads but every index must be updated on each insert, delete and update of its columns, and costs space and memory. So index the columns real queries filter, join and sort by, verify with EXPLAIN, and drop indexes nothing uses."
