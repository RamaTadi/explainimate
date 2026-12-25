A join returns **one row per matching pair**. So when one row matches many rows on the other side, it is **repeated once per match**. This is called **fan-out**, and it quietly inflates counts and totals.

Why care: "why did my row count go up after a join?" is a classic question, and a join that silently duplicates rows is one of the most common bugs in reports.

**The setup.** Pune has two customers: Asha and Chen. Asha has placed **three** orders (101, 103, 105), Chen one. The relationship between customers and orders is **one-to-many**: one customer, many orders.

**The question:** how many Pune customers have placed an order? The answer is obviously 2.

```sql
SELECT COUNT(*)
FROM customers AS c
JOIN orders AS o
  ON o.customer_id = c.id
WHERE c.city = 'Pune';
-- 4
```

**Why 4?** Look at the rows the join builds before counting:

```
Asha | 101
Asha | 103
Asha | 105
Chen | 102
```

Asha's single customer row has been copied three times, once per order. `COUNT(*)` counts **rows**, and each row is now an *order*, not a customer. The query answers "how many orders", while the question was "how many customers".

**What is still right?** Anything about the **many** side. Each order still appears exactly once, so `SUM(o.amount)` over this join is correct (65.50). What breaks is anything about the **one** side: counting customers, or adding up a value stored on the customer row, which now gets added once per order.

**Fixes.**
- Count distinct keys: `COUNT(DISTINCT c.id)` gives **2**.
- Don't join what you don't need. If the question is only about customers, filter `customers` with a subquery instead (covered in the next lessons).

**The habit that catches it.** Before trusting a joined result, ask: **what does one row mean now?** Here, one row is one order. Then compare row counts before and after the join. If you joined 2 customers and got 4 rows, something fanned out.

> "A join returns one row per matching pair, so in a one-to-many join the 'one' side is repeated per match. Counts and sums of that side get inflated; use COUNT(DISTINCT key) or avoid the join, and check row counts before and after."
