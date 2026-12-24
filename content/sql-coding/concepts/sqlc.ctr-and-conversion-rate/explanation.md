**Problem.** Three tables log which users saw an ad, clicked it, and added the product to the cart. Compute, for **unique users**:

- **click-through rate (CTR)**: the percentage of viewers who clicked
- **click-to-cart conversion**: the percentage of clickers who added to the cart

| table | user_id values |
|---|---|
| ad_views | 1, 2, 3, 4, 5 |
| ad_clicks | 1, 1, 3 |
| cart_adds | 2, 3 |

Expected output:

| ctr_pct | cart_pct |
|---|---|
| 40.0 | 50.0 |

**Solution**

```sql
SELECT
  ROUND(100.0 * COUNT(DISTINCT c.user_id)
    / COUNT(DISTINCT v.user_id), 1) AS ctr_pct,
  ROUND(100.0 * COUNT(DISTINCT a.user_id)
    / COUNT(DISTINCT c.user_id), 1) AS cart_pct
FROM ad_views v
LEFT JOIN ad_clicks c ON c.user_id = v.user_id
LEFT JOIN cart_adds a ON a.user_id = c.user_id;
```

**The idea.** `LEFT JOIN` keeps every viewer, with NULL when there is no click. Each step is joined to the step before it, so user 2, who added to the cart without clicking, is not counted as a conversion. `COUNT(DISTINCT ...)` counts different users and skips NULLs: 5 viewers, 2 clickers, 1 clicker who added to the cart.

**Trap: counting clicks instead of people.** User 1 clicked twice. `COUNT(c.user_id)` gives 3, and the rate becomes 60 percent. Without `DISTINCT`, one user who clicks many times pushes the rate up.

**Listed in public interview-prep sources:** Mu Sigma; data scientist, data analyst roles. Sources: [datalemur.com](https://datalemur.com/blog/mu-sigma-sql-interview-questions), [aced.io](https://www.aced.io/blog/top-sql-data-engineering-interview-questions), [dev.to](https://dev.to/gowthampotureddi/amazon-data-engineering-interview-questions-prep-37nm).

> I left join views to clicks to cart adds, then divide distinct clickers by distinct viewers, and distinct cart users by distinct clickers.
