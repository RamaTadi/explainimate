An **INNER JOIN** combines two tables and keeps only the rows that **have a partner** in the other table, according to a matching rule written after `ON`.

Why care: it is the join you will write most often, and "what does an inner join return?" opens almost every SQL interview.

**The smallest example.** The shop has four customers and four orders. Dana has never ordered.

```sql
SELECT c.name, o.id, o.amount
FROM customers AS c
INNER JOIN orders AS o
  ON o.customer_id = c.id;
-- Asha | 101 | 30.00
-- Asha | 103 |  8.00
-- Ben  | 104 | 45.00
-- Chen | 102 | 12.50
```

Four rows. Asha appears twice and Dana not at all.

**How it works.** Think of the database looking at every possible pair: one customer row next to one order row. For each pair it tests the `ON` condition, here "the order's `customer_id` equals the customer's `id`". A pair where the condition is true becomes one result row. A pair where it is false is thrown away.

- Asha (id 1) matches orders 101 and 103, so she produces **two** rows.
- Ben matches 104 and Chen matches 102, one row each.
- Dana (id 4) matches no order. None of her pairs pass, so she **disappears** from the result, silently, with no error.

The same rule applies from the other side: an order whose `customer_id` matched no customer would vanish too. That is why INNER JOIN is described as "**only matched rows**", the overlap of the two tables. Swapping the tables (`FROM orders ... JOIN customers`) gives the same rows.

The engine uses faster methods than building every pair, but the result always matches this picture.

**Writing it.** `JOIN` on its own means `INNER JOIN`. The `ON` condition is usually "foreign column equals id", but it can be any true-or-false test. Without an `ORDER BY`, the result rows come back in no guaranteed order.

If Dana must stay in the result, for example "every customer and their orders, if any", an inner join is the wrong tool; that is the next lesson, LEFT JOIN.

> "An inner join returns only the row pairs where the ON condition is true, so rows without a match in the other table, like a customer with no orders, are dropped. JOIN on its own means INNER JOIN."
