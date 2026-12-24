**Problem.** List the ids of customers who have no order.

`customers`:

| customer_id | name |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 3 | Cara |
| 4 | Dev |

`orders`:

| order_id | customer_id | coupon |
|---|---|---|
| 101 | 1 | NEW10 |
| 102 | 3 | NULL |
| 103 | 1 | NEW10 |

Expected output: `2` and `4`.

**Solution**

```sql
SELECT c.customer_id
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.customer_id
WHERE o.order_id IS NULL
ORDER BY c.customer_id;
```

**The idea.** A `LEFT JOIN` keeps every customer, even without a matching order. Where there is no match, the order columns are filled with NULL ("no value"). So a NULL `order_id` means "no order was found", and `WHERE` keeps exactly those rows. Keeping the rows *without* a match is called an **anti-join**.

**Trap: testing the wrong column.** Cara has an order without a coupon. With `WHERE o.coupon IS NULL`, Cara would be listed by mistake. Always test a column that is never empty in a real order, such as its id.

**Another way.** `NOT EXISTS` says the same thing directly:

```sql
SELECT c.customer_id
FROM customers AS c
WHERE NOT EXISTS (
  SELECT 1 FROM orders AS o
  WHERE o.customer_id = c.customer_id)
ORDER BY c.customer_id;
```

**Listed in public interview-prep sources:** Amazon; data engineer, data analyst roles. Sources: [dev.to](https://dev.to/gowthampotureddi/amazon-data-engineering-interview-questions-prep-37nm), [datalemur.com](https://datalemur.com/blog/mu-sigma-sql-interview-questions).

> I left join customers to orders and keep the rows where the order id is NULL, because those customers found no match.
