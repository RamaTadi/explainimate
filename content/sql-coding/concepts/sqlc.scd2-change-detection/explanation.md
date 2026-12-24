**Problem.** A **snapshot** is a copy of the data taken once a day. Keep only the rows where a listing's price starts or changes. Then answer: what did listing 7 cost on March 4?

| listing_id | snap_date | price |
|---|---|---|
| 7 | 2026-03-01 | 100 |
| 7 | 2026-03-02 | 100 |
| 7 | 2026-03-03 | 120 |
| 7 | 2026-03-04 | 120 |
| 7 | 2026-03-05 | 100 |
| 8 | 2026-03-01 | 80 |
| 8 | 2026-03-02 | 80 |

Expected history, saved as `price_history`:

| listing_id | price | valid_from |
|---|---|---|
| 7 | 100 | 2026-03-01 |
| 7 | 120 | 2026-03-03 |
| 7 | 100 | 2026-03-05 |
| 8 | 80 | 2026-03-01 |

**Solution**

```sql
WITH flagged AS (
  SELECT *, LAG(price) OVER (
    PARTITION BY listing_id ORDER BY snap_date) AS prev
  FROM snapshots
)
SELECT listing_id, price, snap_date AS valid_from
FROM flagged
WHERE price IS DISTINCT FROM prev
ORDER BY listing_id, valid_from;
```

The price on March 4 is 120:

```sql
SELECT price
FROM price_history
WHERE listing_id = 7
  AND valid_from <= '2026-03-04'
ORDER BY valid_from DESC
LIMIT 1;
```

**The idea.** `LAG` puts the previous day's price next to today's. A row matters only if the two differ. A listing's first row has no previous price (NULL, "no value"). `IS DISTINCT FROM` counts that as different; `<>` would drop the row. To see only real changes, use `price <> prev`.

Each kept price holds until the next row. For a past date, take the latest row that had already started. A slowly changing dimension (Type 2) stores history this way.

**Trap: `GROUP BY listing_id, price`.** Listing 7 cost 100 in two separate periods. Grouping melts them into one and loses the return to 100.

**Listed in public interview-prep sources:** data engineer roles. Sources: [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/).

> I compare each snapshot with LAG per listing, keep the rows that differ, and for a past date take the last version that had started by then.
