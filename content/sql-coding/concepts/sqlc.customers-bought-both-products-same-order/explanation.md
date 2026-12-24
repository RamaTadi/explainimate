**Problem.** Find customers who bought product A and product B **in the same order**.

| order_id | customer | product |
|---|---|---|
| 1 | Ana | A |
| 2 | Ben | A |
| 1 | Ana | B |
| 3 | Ben | B |
| 4 | Cara | A |
| 4 | Cara | A |
| 4 | Cara | C |

Expected output: `Ana`.

**Solution**

```sql
SELECT DISTINCT customer
FROM order_items
WHERE product IN ('A', 'B')
GROUP BY customer, order_id
HAVING COUNT(DISTINCT product) = 2;
```

**The idea.** `WHERE` keeps only items A and B. `GROUP BY customer, order_id` makes one group per order. `HAVING` keeps the groups with two different products, which must be A and B. `COUNT(DISTINCT product)` matters: Cara bought A twice in one order, and that is still one product. `DISTINCT` in the first line lists a customer once, even if several orders qualify.

**Trap: grouping by customer only.**

```sql
GROUP BY customer
HAVING COUNT(DISTINCT product) = 2
-- Ana, Ben
```

Ben bought A in order 2 and B in order 3. Without `order_id`, both orders fall into one group, and Ben is wrongly returned. The words "in the same order" tell you what one group must be.

**Listed in public interview-prep sources:** Amazon; data engineer, data analyst roles. Sources: [internshala.com](https://internshala.com/blog/amazon-sql-interview-questions/).

> "Same order" means one group per order: I keep items A and B, group by customer and order, and require two distinct products.
