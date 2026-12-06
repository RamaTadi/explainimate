In SQL a date is not just text: it is a point on the calendar that you can **compare, shift and take apart**. Three tools cover most everyday questions.

Why care: "find the orders from the last 7 days" and "sales per month" are among the most common interview tasks, and both are date arithmetic.

**1. Intervals: move a date.** `CURRENT_DATE` is today's date. An **interval** is a length of time, written like `INTERVAL '7 days'` or `INTERVAL '1 month'`. Subtract one from a date to move back in time, add one to move forward.

```sql
-- today is 2026-02-15
SELECT id, ordered_on
FROM orders
WHERE ordered_on >= CURRENT_DATE - INTERVAL '7 days';
-- 103 | 2026-02-11
-- 104 | 2026-02-14
```

`CURRENT_DATE - INTERVAL '7 days'` is 2026-02-08, so every order on or after that day passes. Because the query uses `CURRENT_DATE` instead of a typed-in date, it gives the right answer whenever it runs.

**2. `EXTRACT`: take one part out.** `EXTRACT(MONTH FROM ordered_on)` returns the month as a number: 1 for January, 2 for February. `YEAR`, `DAY` and `HOUR` work the same way. Careful: month 1 of 2025 and month 1 of 2026 both give 1.

**3. `DATE_TRUNC`: round down.** `DATE_TRUNC('month', ordered_on)` cuts a date back to the **start of its month**: 2026-02-11 and 2026-02-14 both become 2026-02-01 (shown with a midnight time, because it returns a timestamp). Unlike `EXTRACT`, it keeps the year, so it is the right tool for "per month" reports:

```sql
SELECT DATE_TRUNC('month', ordered_on) AS month,
       SUM(amount) AS total
FROM orders
GROUP BY DATE_TRUNC('month', ordered_on);
```

**Adding time.** `ordered_on + INTERVAL '30 days'` gives a due date 30 days later: 2026-01-05 becomes 2026-02-04. A date plus an interval comes back as a timestamp, a date with a time of day, here midnight.

**Rule of thumb:** keep dates in `DATE` or `TIMESTAMP` columns, never as text, so comparisons and arithmetic follow the calendar.

> Dates support arithmetic: CURRENT_DATE minus INTERVAL '7 days' finds the last week. EXTRACT pulls one part out as a number, and DATE_TRUNC rounds down to the start of a month or day, which is what you group by for per-month reports.
