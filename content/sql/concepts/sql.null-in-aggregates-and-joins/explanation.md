NULL means "unknown". Each part of SQL handles it in one of three ways: it **skips** it, it puts all NULLs in **one bucket**, or a comparison with it gives **UNKNOWN**. Knowing which is which prevents silent wrong answers.

Why care: these give no error, just a wrong number or an empty result. "Why does NOT IN with a NULL return no rows?" is a classic interview question.

```sql
-- employees.bonus: 100, NULL, 300, 200, NULL
SELECT SUM(bonus), AVG(bonus) FROM employees;  -- 600, 200 (not 120)
```

**1. Aggregates skip NULLs.** `SUM`, `AVG`, `MIN`, `MAX` and `COUNT(col)` ignore them. So `AVG` is 600 / 3, not 600 / 5. If a missing bonus should count as zero, say so: `AVG(COALESCE(bonus, 0))` gives 120. `COALESCE(bonus, 0)` means "use 0 when bonus is NULL".

**2. Grouping and sorting put NULLs in one bucket.** `GROUP BY dept` makes a single group for every NULL dept, and `DISTINCT` keeps one NULL. `ORDER BY` keeps NULLs together too: PostgreSQL puts them last when ascending and first when descending. You can choose with `NULLS FIRST` or `NULLS LAST`. Some databases, such as MySQL, put them first when ascending.

**3. Comparisons give UNKNOWN.** `dept NOT IN ('IT', NULL)` means `dept <> 'IT' AND dept <> NULL`. The second part is UNKNOWN for every row, so the whole condition is never TRUE. `WHERE` keeps only TRUE rows, so the result is **empty**. In real queries the NULL usually hides in a subquery's list. Fix it by filtering NULLs out of the list, or use `NOT EXISTS`.

The same rule hits **joins**, which combine two tables by matching equal key values (a later lesson). `NULL = NULL` is UNKNOWN, so a row with a NULL key never matches anything, not even another NULL.

> Aggregates skip NULLs, so AVG divides by the non-NULL count. GROUP BY, DISTINCT and ORDER BY treat NULLs as one bucket. Comparisons with NULL are UNKNOWN, so NOT IN with a NULL returns nothing and NULL join keys never match.
