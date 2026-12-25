**Problem.** `trades(id, trade_date)` has one row per trade. Which **weekdays** (Monday to Friday) have no trade at all? We use two weeks here: Monday 2 March to Sunday 15 March 2026.

| trade_date | number of trades |
|---|---|
| 2026-03-02 | 2 |
| 2026-03-03 | 1 |
| 2026-03-05 | 1 |
| 2026-03-06 | 1 |
| 2026-03-10 | 1 |
| 2026-03-11 | 2 |
| 2026-03-12 | 1 |
| 2026-03-13 | 1 |

Expected output:

| missing_day |
|---|
| 2026-03-04 |
| 2026-03-09 |

**Solution**

```sql
SELECT d::date AS missing_day
FROM generate_series(DATE '2026-03-02',
    DATE '2026-03-15', INTERVAL '1 day') AS d
WHERE EXTRACT(ISODOW FROM d) < 6
  AND NOT EXISTS (
    SELECT 1 FROM trades t
    WHERE t.trade_date = d::date)
ORDER BY d;
```

For a whole year, use `DATE '2026-01-01'` and `DATE '2026-12-31'`.

**The idea.** A missing day has no row, so no filter on `trades` can find it. Turn the question around:

1. `generate_series` builds **every** day of the period.
2. `EXTRACT(ISODOW ...)` gives the day of the week, from 1 for Monday to 7 for Sunday. Below 6 means Monday to Friday.
3. `NOT EXISTS` keeps the days for which no trade is found.

`generate_series`, `ISODOW` and `::date` are PostgreSQL. Elsewhere, build the days with a recursive CTE or use a calendar table.

**Trap: `DOW` instead of `ISODOW`.** `EXTRACT(DOW ...)` counts from **0 for Sunday** to 6 for Saturday. With `DOW < 6`, only Saturday is removed, and the Sundays 8 and 15 March are wrongly reported as missing weekdays. Always check how your database numbers the days.

Public holidays also appear in this list. If they should not, exclude them with a table of holidays.

> I generate every date in the range, keep Monday to Friday, and use NOT EXISTS to keep the dates without a trade.
