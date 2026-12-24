**Problem.** Copy the new prices into `products`. Products without a new price must stay as they are.

`products`:

| id | name | price |
|---|---|---|
| 1 | Mug | 10 |
| 2 | Lamp | 40 |
| 3 | Desk | 150 |
| 4 | Chair | 80 |
| 5 | Rug | 60 |

`price_updates`:

| product_id | new_price |
|---|---|
| 2 | 45 |
| 4 | 75 |
| 9 | 20 |

Expected: Lamp becomes 45 and Chair becomes 75. Mug, Desk and Rug do not change, and no product 9 is created.

**Solution**

```sql
UPDATE products AS p
SET price = u.new_price
FROM price_updates AS u
WHERE u.product_id = p.id;
-- UPDATE 2
```

**The idea.** `FROM` brings in the second table, and `WHERE` is the join condition: it pairs each product with its update. Only products with a partner are changed, and `SET` can read the partner's columns. The database reports `UPDATE 2`: two rows changed.

This is PostgreSQL syntax. MySQL writes `UPDATE products p JOIN price_updates u ON … SET p.price = u.new_price`.

**Trap: a subquery without a `WHERE`.**

```sql
UPDATE products AS p
SET price = (SELECT u.new_price FROM price_updates AS u
             WHERE u.product_id = p.id);
-- UPDATE 5
```

The inner `WHERE` only picks the value. The `UPDATE` itself has no `WHERE`, so it changes **all five** rows. For Mug, Desk and Rug the subquery finds nothing and returns NULL (no value), so their prices are wiped out. If you use this form, add `WHERE EXISTS (…)` with the same condition.

A safe habit is to run the join as a `SELECT` first and check the row count.

**Listed in public interview-prep sources:** Infosys; data engineer, data analyst roles. Sources: [hirist.com](https://www.hirist.com/blog/top-50-sql-interview-questions-and-answers/).

> I use UPDATE with FROM and a join condition, so only matching rows change; with a plain subquery I would need WHERE EXISTS, or the unmatched rows become NULL.
