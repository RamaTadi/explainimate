`JOIN` and `UNION` both combine data, but in different directions. A **JOIN** puts tables **side by side**: the result gets more columns. A **UNION** puts results **on top of each other**: the result gets more rows.

Why care: "JOIN vs UNION?" is a common fresher question, and mixing them up leads to queries that either fail or answer the wrong question.

**JOIN: wider rows, matched by a key.**

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
JOIN orders AS o
  ON o.customer_id = c.id;
-- Asha | 101 | 30.00
-- Chen | 102 | 12.50  ...
```

The join pairs each order with the customer whose `id` matches its `customer_id`. Each result row holds columns from **both** tables. The two tables can look completely different; what they need is a matching condition.

**UNION: more rows, same shape.** Say the shop also has a `suppliers` table with a name and a city, and wants one contact list:

```sql
SELECT name, city
FROM customers
UNION ALL
SELECT name, city
FROM suppliers;
-- 4 customers + 2 suppliers = 6 rows, still 2 columns
```

The second result is appended under the first. Nothing is matched; there is no `ON`. Instead, both queries must return the **same number of columns**, with compatible types, lined up by position. Try `SELECT name, city FROM customers UNION ALL SELECT * FROM orders;` and PostgreSQL stops with `each UNION query must have the same number of columns`. (`UNION` without `ALL` also removes duplicate rows.)

**Choosing.**

- You need facts about the **same thing from different tables** (an order and its customer's name): `JOIN`.
- You need **similar rows from different sources** in one list (customers and suppliers, this year's and last year's sales): `UNION` / `UNION ALL`.

> A JOIN combines tables horizontally: it matches rows on a key and adds columns. A UNION combines results vertically: it appends rows of the same column layout. JOIN needs a match condition; UNION needs the same number of compatible columns.
