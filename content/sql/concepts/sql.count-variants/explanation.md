`COUNT` comes in three forms, and they answer **three different questions**. The difference is all about NULL, the marker for a missing value.

- `COUNT(*)`: how many **rows**?
- `COUNT(dept)`: how many rows have a **non-NULL** `dept`?
- `COUNT(DISTINCT dept)`: how many **different** non-NULL values?

Why care: picking the wrong one gives a wrong number with no error. "COUNT(*) vs COUNT(column)" is one of the most common fresher interview questions.

```sql
-- employees.dept: Sales, IT, Sales, NULL, IT, NULL  (6 rows)
SELECT COUNT(*),             -- 6
       COUNT(dept),          -- 4
       COUNT(DISTINCT dept)  -- 2
FROM employees;
```

**How each one counts.** Picture the database walking down the rows with a tally.

- `COUNT(*)` adds one for every row. It never looks inside any column, so a row full of NULLs still counts.
- `COUNT(dept)` looks at `dept` in each row. A value adds one; a NULL is skipped. Two rows have no department, so the answer is 4.
- `COUNT(DISTINCT dept)` also skips NULLs, and it adds one only for a value it has not seen yet. Sales and IT each count once, so the answer is 2.

If a column can never be NULL, `COUNT(col)` equals `COUNT(*)`. The two only differ when NULLs are present, and that is exactly when the mistake hurts.

**What about `COUNT(1)`?** The `1` is a constant that is never NULL, so every row counts: it returns the same number as `COUNT(*)`. It is not faster. The database counts rows either way, so prefer `COUNT(*)`, which says what you mean.

**Rule of thumb:** say the question in words first. "How many employees?" is `COUNT(*)`. "How many have a department?" is `COUNT(dept)`. "How many departments are in use?" is `COUNT(DISTINCT dept)`.

> COUNT(*) counts rows; COUNT(col) counts rows where col is not NULL; COUNT(DISTINCT col) counts the different non-NULL values. COUNT(1) is the same as COUNT(*), not faster.
