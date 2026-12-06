**Redundancy** means storing the same fact in more than one row. It looks harmless, but it causes three kinds of bugs called **anomalies**: an update, a delete or an insert that does something you did not mean.

Why care: "why not keep everything in one big table?" is a classic interview question, and this is the answer. It is also the reason normalization exists.

```sql
-- sales: one table for orders and customers
-- order_id | customer | city   | amount
-- 101      | Asha     | Pune   | 30.00
-- 102      | Chen     | Pune   | 12.50
-- 103      | Asha     | Pune   |  8.00
-- 104      | Ben      | London | 45.00
```

Asha's city is stored twice, once per order. The fact "Asha lives in Pune" has two copies.

**Update anomaly.** Asha moves to Mumbai, and someone updates one row:

```sql
UPDATE sales SET city = 'Mumbai' WHERE order_id = 101;
```

Now the table says Asha lives in Mumbai **and** in Pune. Every copy had to change together, and one was missed.

**Delete anomaly.** Ben cancels order 104, his only order:

```sql
DELETE FROM sales WHERE order_id = 104;
```

The order is gone, but so is the only record that Ben exists and lives in London. Deleting one fact erased another.

**Insert anomaly.** Dana signs up but has not ordered yet. Every row needs an `order_id`, the table's primary key, so there is no way to store her:

```sql
INSERT INTO sales VALUES (NULL, 'Dana', 'Austin', NULL);
-- ERROR: null value in column "order_id" of relation "sales" violates not-null constraint
```

**The cause is the same each time:** two different things, customers and orders, share one table, so facts about a customer are tied to rows about orders.

**The fix:** store each fact once. Put customers in `customers(id, name, city)` and orders in `orders(id, customer_id, amount)`, linked by the customer's id. A move changes one cell, deleting an order leaves the customer alone, and a customer can exist before their first order. Splitting tables this way is called **normalization**.

> "Redundancy means the same fact is stored in many rows. It causes update anomalies (copies disagree), delete anomalies (losing unrelated facts) and insert anomalies (can't store a fact without another). Normalization fixes it by storing each fact once."
