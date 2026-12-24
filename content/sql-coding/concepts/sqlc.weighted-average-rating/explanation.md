**Problem.** Every rating belongs to a product size, and bigger sizes count more. Compute each product's **weighted average**, rounded to 1 decimal.

| product | size | rating |
|---|---|---|
| Mug | S | 5 |
| Lamp | L | 5 |
| Mug | M | 4 |
| Lamp | S | 1 |
| Mug | L | 2 |
| Lamp | M | 5 |

The `weights` table gives S factor 1, M factor 2 and L factor 3.

Expected output:

| product | weighted_avg |
|---|---|
| Lamp | 4.3 |
| Mug | 3.2 |

**Solution**

```sql
SELECT r.product,
  ROUND(1.0 * SUM(r.rating * w.factor)
        / SUM(w.factor), 1) AS weighted_avg
FROM ratings r
JOIN weights w ON w.size = r.size
GROUP BY r.product
ORDER BY r.product;
```

**The idea.** A factor of 3 means "count this rating three times". So multiply each rating by its factor, add the products up, and divide by the **sum of the factors**. For Mug: 5×1 + 4×2 + 2×3 = 19, and 19 / 6 = 3.17, which rounds to 3.2. For Lamp: 1×1 + 5×2 + 5×3 = 26, and 26 / 6 = 4.33.

The plain `AVG(rating)` is 3.67 for both products. The weights show the difference: Mug's low rating is on the large size, which counts most.

**Trap: the division.** Two mistakes are common.

- Dividing by `COUNT(*)` gives 19 / 3 = 6.3, which is impossible on a scale of 1 to 5.
- Without `1.0 *`, PostgreSQL divides whole numbers and drops the decimals: 19 / 6 becomes 3.

**Listed in public interview-prep sources:** Deloitte; data engineer, data analyst roles. Sources: [datalemur.com](https://datalemur.com/blog/deloitte-sql-interview-questions).

> A weighted average is the sum of value times weight, divided by the sum of the weights. I join to get each weight, make the division a decimal one, and round at the end.
