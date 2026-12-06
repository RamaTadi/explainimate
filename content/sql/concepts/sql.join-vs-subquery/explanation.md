Many questions can be answered with a `JOIN` or with a subquery (a query inside another query). They are not always the same: a join returns one row per **matching pair**, while a subquery filter only **checks** for a match.

Why care: "JOIN or subquery?" is a common interview question, and picking the wrong one is a classic source of duplicate rows in reports.

**The question:** which customers have placed an order?

```sql
-- 1. JOIN
SELECT c.name
FROM customers AS c
JOIN orders AS o
  ON o.customer_id = c.id;
-- Asha, Chen, Asha, Ben   (4 rows)

-- 2. Subquery
SELECT name
FROM customers
WHERE id IN (SELECT customer_id
             FROM orders);
-- Asha, Ben, Chen         (3 rows)
```

**Why the JOIN repeats Asha.** A join pairs every customer row with every order row that matches it. Asha has two orders, so she forms two pairs, and each pair becomes one result row. The join answers "list every (customer, order) pair", not "list customers".

**Why the subquery does not.** The subquery builds the list of customer ids that appear in `orders`. The outer query then looks at each customer **once** and asks: is your id in that list? A customer either passes or not, so nobody can appear twice. `EXISTS` behaves the same way.

**Which to use.**

- You need **columns from both tables**, like each order's amount next to the name: use a `JOIN`. Then one row per order is exactly what you want.
- You only use the other table to **filter** ("has an order", "has no order"): use `IN` or `EXISTS`.
- `SELECT DISTINCT c.name ... JOIN ...` also removes the repeats, but it does extra work to undo duplicates you did not need, and hides what you meant.

Speed is often similar, because the database can plan both forms in the same way. Choose the form that states the question.

> A JOIN returns one row per matching pair, so it repeats a row that has several matches; an IN or EXISTS subquery only filters, so each row appears once. Join when you need columns from both tables, use a subquery to filter.
