**Problem.** Each row is one product in one order. For every pair of products, count the orders that contain both. Show each pair once, the most common first.

| order_id | product |
|---|---|
| 1 | pen |
| 1 | pad |
| 1 | ink |
| 2 | pad |
| 2 | pen |
| 3 | ink |
| 3 | pen |

Expected output:

| p1 | p2 | orders |
|---|---|---|
| ink | pen | 2 |
| pad | pen | 2 |
| ink | pad | 1 |

**Solution**

```sql
SELECT a.product AS p1, b.product AS p2,
  COUNT(DISTINCT a.order_id) AS orders
FROM order_items a
JOIN order_items b
  ON a.order_id = b.order_id
 AND a.product < b.product
GROUP BY a.product, b.product
ORDER BY orders DESC, p1, p2;
```

**The idea.** A pair needs two rows of the same table, so join the table to itself. `a` is the first product and `b` is the second, and both must have the same `order_id`.

`a.product < b.product` compares the names in alphabetical order. It does two jobs: a product is never paired with itself, and each pair is kept in one direction only (ink-pen, but not pen-ink). With `<>` in its place, every pair would appear twice.

Then group by both names and count the orders.

**Trap: the same product on two lines.** If order 2 lists pen twice, the join finds pad-pen twice in that order. `COUNT(*)` counts joined rows and gives 3. `COUNT(DISTINCT a.order_id)` counts each order once and gives the correct 2. If the table can never repeat a product inside an order, `COUNT(*)` gives the same answer.

An order with many products makes very many pairs: 100 products give 4,950. On big data, filter first, for example to the products you care about.

> I self-join the order items on order id, keep only a.product < b.product so each pair appears once, and count distinct orders per pair.
