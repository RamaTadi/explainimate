When a row is deleted in the source system, the pipeline must decide what happens to its copy downstream. A **hard delete** removes the copy. A **soft delete** keeps the row and marks it with a flag such as `is_deleted`.

Why care: "How do you propagate deletes?" is a standard interview question, and the wrong choice either loses history or quietly counts customers who no longer exist.

**The example.** Ben (`id` 2) closes his account, and a delete event arrives from change data capture (CDC: the stream of row changes from the source).

```sql
-- hard delete: the row is gone
DELETE FROM customers WHERE id = 2;

-- soft delete: the row stays, flagged
UPDATE customers
SET is_deleted = TRUE, deleted_at = '2026-03-04'
WHERE id = 2;
```

**What each choice gives you.**
- **Hard delete**: the target matches the source exactly and queries stay simple. But history is gone. Ben's past orders still hold `customer_id` 2, and nothing tells you who that was.
- **Soft delete**: Ben's row and his old orders stay readable, and you can answer "how many customers did we have in March?". The cost: **every query must filter** `WHERE NOT is_deleted`, and the table keeps growing. Teams usually hide the filter in a view (a saved query), such as `active_customers`, so nobody forgets it.

**First, see the delete.** A delete only travels downstream if the pipeline notices it. An incremental extract that asks "which rows changed since yesterday?" never returns a deleted row, because the row no longer exists to return. Use a CDC delete event, or compare the full list of source keys with the target's keys and treat missing keys as deleted.

**Rule of thumb.** Warehouses that report on history usually soft delete. Copies that must mirror the source, and data a person has asked to be erased under privacy rules, need a real hard delete.

> A hard delete removes the target row; a soft delete keeps it with an is_deleted flag. Soft keeps history and old facts readable but every query must filter it; hard is simpler and needed for privacy erasure. Either way, capture deletes with CDC or a key comparison.
