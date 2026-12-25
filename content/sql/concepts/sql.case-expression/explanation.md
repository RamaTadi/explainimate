`CASE` is SQL's **if / else-if / else**. It is worked out once for every row and produces a value, usually a new column in the result.

Why care: "how do you write if/else in SQL?" is a common first question, and CASE shows up everywhere later, from labels to counting rows by category.

```sql
SELECT name, salary,
  CASE
    WHEN salary >= 60000 THEN 'high'
    WHEN salary >= 50000 THEN 'mid'
    ELSE 'low'
  END AS band
FROM employees;
-- Asha  52000  mid
-- Ben   61000  high
-- Chen  45000  low
```

**How it works.** For each row, CASE checks the **WHEN** tests from top to bottom. At the first test that is true, it returns that line's **THEN** value and **stops**. If no test is true, it returns the **ELSE** value. `END` closes the CASE, and `AS band` names the new column.

Follow Asha (52000): is 52000 >= 60000? No. Is 52000 >= 50000? Yes, so she gets `'mid'`. Ben (61000) passes the very first test and gets `'high'`. He would pass the second test too, but CASE never looks: **the first true WHEN wins**. Chen (45000) fails both tests and falls through to ELSE.

**Two rules that catch people out.**
- **Order matters.** If `salary >= 50000` came first, Ben would be labelled `'mid'`. Put the strictest test at the top.
- **No ELSE means NULL.** If you leave out ELSE and no test matches, the result is NULL, which means "no value". Add an ELSE when every row needs a label.

The new column exists only in the query result. CASE never changes the table. CASE is an expression, so you can use it anywhere a value is allowed, not only in SELECT.

> "CASE is SQL's if/else: it checks WHEN conditions top to bottom for each row and returns the THEN of the first true one, else the ELSE value, or NULL if there is no ELSE. So the order of the WHENs matters."
