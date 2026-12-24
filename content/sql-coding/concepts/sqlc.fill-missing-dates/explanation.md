**Problem.** Show the sales of **every store on every date** from March 1 to March 3. If a store sold nothing, show 0.

`sales`:

| day | store | amount |
|---|---|---|
| 2026-03-01 | North | 40 |
| 2026-03-01 | South | 25 |
| 2026-03-03 | North | 30 |
| 2026-03-03 | North | 15 |

`stores(name)` lists the two stores: North and South.

Expected output:

| day | store | sales |
|---|---|---|
| 2026-03-01 | North | 40 |
| 2026-03-01 | South | 25 |
| 2026-03-02 | North | 0 |
| 2026-03-02 | South | 0 |
| 2026-03-03 | North | 45 |
| 2026-03-03 | South | 0 |

**Solution**

```sql
SELECT d.day::date, st.name AS store,
  COALESCE(SUM(s.amount), 0) AS sales
FROM generate_series(DATE '2026-03-01',
  DATE '2026-03-03', INTERVAL '1 day') AS d(day)
CROSS JOIN stores AS st
LEFT JOIN sales AS s
  ON s.day = d.day AND s.store = st.name
GROUP BY d.day, st.name
ORDER BY d.day, st.name;
```

**The idea.** `GROUP BY` cannot show a row that does not exist. So build the full list first, then attach the sales.

1. `generate_series` makes one row per date.
2. `CROSS JOIN` pairs every date with every store: 3 x 2 = 6 rows. This is the skeleton of the report.
3. `LEFT JOIN` attaches the sales and keeps the pairs that have none.
4. `SUM` of nothing is NULL (no value). `COALESCE(..., 0)` replaces it with 0.

`generate_series` and `::date` are PostgreSQL. Elsewhere, use a calendar table or a recursive CTE that adds one day at a time.

**Trap: filling only the dates.** Without the `CROSS JOIN`, March 2 appears once, with no store name. South on March 3 is still missing, because the date itself does have sales. The skeleton needs **every column you report by**, not only the date.

> I generate all dates, cross join the stores to get every combination, left join the sales, and turn NULL sums into 0 with COALESCE.
