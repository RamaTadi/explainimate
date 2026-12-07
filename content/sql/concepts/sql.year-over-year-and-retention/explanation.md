**Growth** questions compare each period with an earlier one: this month vs last month (**month over month**), or this month vs the same month last year (**year over year**, which removes seasonal effects like December peaks). **Retention** asks what share of customers keep coming back.

Why care: both are standard analytics interview questions.

```sql
WITH m AS (
  SELECT month, revenue,
         LAG(revenue) OVER (ORDER BY month) AS prev_month,
         LAG(revenue) OVER (PARTITION BY EXTRACT(MONTH FROM month)
                            ORDER BY month) AS last_year
  FROM monthly_sales
)
SELECT month, revenue,
       ROUND(100.0 * (revenue - last_year) / last_year, 1) AS yoy_pct
FROM m;
-- 2026-01 | 130 | 30.0   (Jan 2025 was 100)
-- 2026-02 | 150 | 25.0   (Feb 2025 was 120)
```

**How growth works.** `LAG(revenue)` reads the previous row, so ordering by month gives last month. For year over year, `PARTITION BY EXTRACT(MONTH FROM month)` puts every January together, every February together, and so on; the previous row in each is the same month one year earlier. Growth is `(new - old) / old`, times 100.

**Two traps.**
- **LAG reads the previous row, not the previous month.** If a month is missing, it silently compares with the wrong one. Check that months are consecutive, or fill gaps with a date spine first.
- **Integer division.** If the columns are integers, `1 / 4` is 0. Multiply by `100.0` first, and wrap the divisor in `NULLIF(prev, 0)` to avoid dividing by zero.

**Cohorts and retention.** A **cohort** is a group of customers who started in the same month (their first order). A retention table has one row per cohort and one column per "months since start":

```
cohort    size  month 0  month 1  month 2
Jan 2026    3    100%      33%      33%
Feb 2026    2    100%      50%
```

Build it in three steps: find each customer's first month with `MIN(...)` in a CTE; for every order, count the months since that first month; then count distinct customers per cohort and month and divide by the cohort size. Reading down a column compares cohorts at the same age, which shows whether newer customers stick around better.

> Growth compares each period with an earlier one using LAG (by month for MoM, partitioned by calendar month for YoY), with 100.0 * (new - old) / old. Retention groups customers by first month and shows the share active in each later month.
