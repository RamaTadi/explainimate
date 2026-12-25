**Denormalization** means deliberately storing a copy of data in a second place, undoing part of normalization, so that common reads need less work.

Why care: "normalization vs denormalization?" is a standard interview question, and the right answer is a trade-off, not a rule.

A normalized shop keeps each fact once. The customer's city lives only in `customers`, so showing orders with a city needs a **join** (a query that matches rows of two tables on a shared id):

```sql
SELECT o.id, o.amount, c.name, c.city
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id;
```

If a dashboard runs this thousands of times a minute, every run repeats the same matching work. A denormalized design copies `name` and `city` onto each order row:

```sql
-- orders_wide
--  id | amount | customer_name | city
-- 101 |  30.00 | Asha          | Pune
-- 103 |   8.00 | Asha          | Pune

SELECT id, amount, customer_name, city
FROM orders_wide;
```

**What you gain:** one table, no join. Reads are simpler and usually faster, especially on large tables.

**What you pay:** the fact "Asha lives in Pune" is now stored once per order. When Asha moves, every one of her order rows must be updated. Miss one and the data contradicts itself. That is the **update anomaly** that normalization was invented to prevent. The copies also take extra space.

**When it is right.** Denormalize when the data is **read far more often than it changes**, and when reads are too slow even with good indexes. Typical cases:

- reporting and analytics tables, rebuilt from the normalized tables on a schedule;
- a stored total, such as an order count kept on the customer row;
- data that never changes once written, such as the price on an old invoice.

**The safe pattern** is to keep the normalized tables as the **source of truth** and treat the denormalized copy as something derived from them, refreshed by a scheduled job or by the application on every write. Do not denormalize "just in case": measure the slow read first.

> Denormalization adds deliberate copies of data so frequent reads avoid joins. It trades faster, simpler reads for slower writes, extra space and the risk of copies disagreeing, so use it for read-heavy, rarely changing data and keep a normalized source of truth.
