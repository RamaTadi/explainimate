**Relational division** answers questions with the word **"all"** or "every": customers who bought *every* product, students enrolled in *all* courses. The name comes from relational algebra (the maths behind SQL), but the idea is simple: a customer qualifies only if their set of products contains the whole product list.

Why care: "find customers who bought all products" is a classic medium interview question, and the natural first try has a trap.

```sql
-- products:  Pen, Mug, Cap   (3 products)
-- purchases: 1 Pen · 1 Mug · 1 Cap · 2 Pen · 2 Pen · 2 Mug · 3 Cap
SELECT customer_id
FROM purchases
GROUP BY customer_id
HAVING COUNT(DISTINCT product) = (SELECT COUNT(*) FROM products);
-- 1
```

**How it works: count the set.**

1. `GROUP BY customer_id` puts each customer's purchases in one group.
2. `COUNT(DISTINCT product)` counts the **different** products in each group: customer 1 has 3, customer 2 has 2 (Pen and Mug), customer 3 has 1.
3. The subquery `(SELECT COUNT(*) FROM products)` counts every product that exists: 3.
4. `HAVING` keeps a customer only when the two numbers match. Bought 3 different products out of 3 means bought them all. Only customer 1 survives.

**The trap: forget DISTINCT.** `COUNT(*)` counts purchase *rows*. Customer 2 bought Pen twice and Mug once: 3 rows, which equals 3 products. With `COUNT(*)` they are wrongly reported as buying everything, although they never bought a Cap. `DISTINCT` removes the repeats, so only the set of products counts.

**Another way to say "all".** "Bought every product" is the same as "there is **no** product they did **not** buy". That can be written as two nested `NOT EXISTS` checks. It gives the same answer but is harder to read, so the counting version is the usual interview answer.

**Check it.** Pick one customer who should not qualify, like customer 2, and confirm they are missing from the result.

> Relational division finds rows linked to every member of a set. Group by the candidate, then HAVING COUNT(DISTINCT item) = (SELECT COUNT(*) FROM items); DISTINCT stops repeat purchases from faking a full set.
