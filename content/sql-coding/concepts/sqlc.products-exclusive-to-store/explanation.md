**Problem.** Which products at store A are **not** sold at store B or C? Two products are the same only when both the **name and the price** are equal.

| store | name | price |
|---|---|---|
| A | Kettle | 30 |
| A | Lamp | 45 |
| A | Mug | 8 |
| A | Rug | 60 |
| B | Kettle | 30 |
| B | Lamp | 40 |
| C | Mug | 8 |

Expected output:

| name | price |
|---|---|
| Lamp | 45 |
| Rug | 60 |

**Solution**

```sql
SELECT a.name, a.price
FROM products a
WHERE a.store = 'A'
  AND NOT EXISTS (
    SELECT 1 FROM products o
    WHERE o.store IN ('B', 'C')
      AND o.name = a.name
      AND o.price = a.price)
ORDER BY a.name;
```

**The idea.** For each product of store A, the inner query looks for the same product in the other stores. `EXISTS` is true as soon as one row is found, and `NOT EXISTS` turns that around: keep the product only if **nothing** was found. This pattern is called an *anti-join*. The `1` in `SELECT 1` has no meaning. Only whether a row exists matters.

The Kettle is found at B and the Mug at C, so both are dropped. The Rug is found nowhere. The Lamp is sold at B, but for 40 and not 45, so by our rule it is a different product and stays.

**Trap: matching on the name only.** Without `o.price = a.price`, the Lamp at B counts as a match, and the Lamp disappears from the answer. Every column that defines "the same product" must be in the inner `WHERE`.

If prices can be NULL (no value), `=` never matches them, so such a product would always look exclusive.

> For each product of store A, I use NOT EXISTS to check that no row in the other stores has the same name and the same price.
