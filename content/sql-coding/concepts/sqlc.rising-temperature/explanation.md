**Problem.** Find the days that were warmer than the day before. The table has one row per measured day, and a day can be missing (here March 4).

| day | temp |
|---|---|
| 2026-03-01 | 20 |
| 2026-03-02 | 24 |
| 2026-03-03 | 22 |
| 2026-03-05 | 27 |
| 2026-03-06 | 29 |

Expected output:

| day | temp |
|---|---|
| 2026-03-02 | 24 |
| 2026-03-06 | 29 |

**Solution**

```sql
SELECT t.day, t.temp
FROM weather AS t
JOIN weather AS y
  ON y.day = t.day - 1
WHERE t.temp > y.temp
ORDER BY t.day;
```

**The idea.** One row cannot see another row, so join the table to itself. This is a **self-join**: `t` plays today and `y` plays yesterday. The `ON` condition puts each day next to the row exactly one day earlier. Now both temperatures are in the same row, and `WHERE` can compare them.

March 1 and March 5 have no row for the day before, so the join drops them. That is right: there is nothing to compare with.

In PostgreSQL, a date minus 1 is the day before. In other databases use a date function, such as `DATE_SUB` or `DATEADD`.

**Trap: the previous row is not always the previous day.** `LAG(temp) OVER (ORDER BY day)` reads the row before. For March 5 that is March 3, two days earlier, so March 5 would be returned by mistake (27 is more than 22). If you use `LAG`, also check the date:

```sql
SELECT day, temp
FROM (
  SELECT day, temp,
    LAG(temp) OVER (ORDER BY day) AS prev_temp,
    LAG(day) OVER (ORDER BY day) AS prev_day
  FROM weather
) AS w
WHERE temp > prev_temp AND prev_day = day - 1;
```

> I join the table to itself on the date minus one day and keep the rows where today is warmer, so missing days are never compared by mistake.
