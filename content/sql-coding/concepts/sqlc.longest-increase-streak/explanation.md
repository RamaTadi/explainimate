**Problem.** For each stock (`ticker` is its short name), find the most **increases in a row**. An increase means the price is higher than on the previous trading day.

| ticker | prices on day 1, 2, 3, ... |
|---|---|
| X | 10, 12, 11, 13, 14, 15 |
| Y | 30, 28, 29, 27 |

(The table `prices(ticker, day, price)` has one row per price.)

Expected output:

| ticker | longest_streak |
|---|---|
| X | 3 |
| Y | 1 |

**Solution**

```sql
WITH moves AS (
  SELECT ticker, day, price,
    CASE WHEN price > LAG(price) OVER w
      THEN 1 ELSE 0 END AS up
  FROM prices
  WINDOW w AS (PARTITION BY ticker ORDER BY day)
), runs AS (
  SELECT ticker, day, up,
    SUM(1 - up) OVER (PARTITION BY ticker
      ORDER BY day) AS run
  FROM moves
)
SELECT ticker, MAX(ups) AS longest_streak
FROM (SELECT ticker, run, SUM(up) AS ups
      FROM runs GROUP BY ticker, run) AS s
GROUP BY ticker
ORDER BY ticker;
```

**The idea.**

1. **Mark.** Compare each price with the previous one from `LAG`. `up` is 1 for an increase and 0 otherwise. The first day has no previous price, so it gets 0.
2. **Number the runs.** `1 - up` is 1 on every day *without* an increase. Its running total grows on those days and stands still during increases, so all days of one streak share the same number.
3. **Measure.** Add up the increases in each run and take the largest per stock.

The streak depends on prices and not on dates, so "date minus row number" does not work here.

**Trap: counting the days of a run.** X's best run holds 4 days (11, 13, 14, 15) but only 3 increases. The run also contains its starting day, 11, which was a fall. `COUNT(*)` gives 4; `SUM(up)` gives 3.

> I flag each increase with LAG, use a running total of the non-increases as a run number, sum the flags per run, and take the maximum per stock.
