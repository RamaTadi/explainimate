In a LEFT JOIN, **where** you put a condition on the right table changes the result. In `ON`, it decides which rows count as a match, and every left row is still kept. In `WHERE`, it filters the finished rows and quietly throws away the rows the LEFT JOIN was supposed to keep.

Why care: "what happens if you filter a LEFT JOIN in WHERE?" is a favourite interview question, and the mistake silently drops rows.

**The goal.** Every customer, with their orders over 20.00 if any. Chen (one 12.50 order) and Dana (no orders) should still appear.

**The tempting query:**

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
WHERE o.amount > 20;
-- Asha | 101 | 30.00
-- Ben  | 104 | 45.00      Chen and Dana are gone
```

**Why it happens: the join runs before `WHERE`.**

1. The LEFT JOIN builds five rows: Asha twice, Ben, Chen, and Dana with NULL order columns.
2. `WHERE` then tests each finished row and keeps only rows where the test is true. Asha's 8.00 and Chen's 12.50 fail. Dana's row tests `NULL > 20`; a comparison with NULL is never true, so she fails too.

The rows the LEFT JOIN preserved are filtered out afterwards. The query now behaves like an **inner join**, with no error.

**The fix: put the condition in `ON`.**

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
 AND o.amount > 20;
-- Asha | 101  | 30.00
-- Ben  | 104  | 45.00
-- Chen | NULL | NULL
-- Dana | NULL | NULL
```

Now "over 20.00" is part of the **matching rule**. Chen has no order that matches, so the LEFT JOIN keeps him once with NULLs, exactly like Dana.

**Rule of thumb.**
- Conditions on the **right (optional) table** of a LEFT JOIN go in `ON`.
- Conditions that should remove **whole result rows**, such as `c.city = 'Pune'`, go in `WHERE`.
- For an **inner join** both placements give the same rows, because unmatched rows are dropped either way.

> "In an outer join, ON decides what matches and unmatched left rows survive with NULLs; WHERE filters after the join. A WHERE condition on the right table removes those NULL rows and turns the LEFT JOIN into an inner join."
