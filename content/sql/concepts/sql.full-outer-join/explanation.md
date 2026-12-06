A **FULL OUTER JOIN** keeps **every row from both tables**. Matching rows are combined, and a row with no partner on either side is kept too, with **NULL** (SQL's "no value") filling the other table's columns.

Why care: it is the tool for comparing two lists, and a common "when would you use it?" question.

**The setup.** The shop now has two kinds of loner. Dana is a customer with no orders. Order 105 is a guest checkout: its `customer_id` is NULL, so it belongs to no customer.

- A LEFT JOIN from `customers` keeps Dana but loses order 105.
- A RIGHT JOIN keeps order 105 but loses Dana.
- A FULL OUTER JOIN keeps both.

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
FULL OUTER JOIN orders AS o
  ON o.customer_id = c.id;
-- Asha | 101  | 30.00
-- Asha | 103  |  8.00
-- Ben  | 104  | 45.00
-- Chen | 102  | 12.50
-- Dana | NULL | NULL     <- customer with no order
-- NULL | 105  | 20.00    <- order with no customer
```

**How it works**, in three parts:

1. **Matched pairs**, exactly as an inner join finds them: four rows.
2. **Unmatched left rows**, each kept once with NULL in the right table's columns, as in a LEFT JOIN: Dana.
3. **Unmatched right rows**, each kept once with NULL in the left table's columns, as in a RIGHT JOIN: order 105.

Order 105 never matches because comparing its NULL `customer_id` with any id is never true. So the result has 4 + 1 + 1 = **6** rows. (`FULL JOIN` means the same.)

**When to use it.** Mostly for **comparing two sets** of rows. Say you have yesterday's customer list and today's. Full-outer-join them on the customer id:

- NULL on the left side: the row exists only today (new).
- NULL on the right side: it exists only yesterday (removed).
- Both sides filled: present in both, so you can check whether the values changed.

For everyday reports a LEFT JOIN is far more common; reach for FULL OUTER JOIN when loners on **both** sides matter.

> "A full outer join returns matched pairs plus every unmatched row from both tables, with NULLs on the missing side. It's LEFT and RIGHT JOIN combined, typically used to compare or reconcile two datasets."
