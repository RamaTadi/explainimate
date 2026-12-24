**Problem.** List each department that hired at least one person in 2025 or later. Use `EXISTS`.

`departments`: 1 HR, 2 IT, 3 Legal

`employees`:

| name | dept_id | hire_date |
|---|---|---|
| Ana | 2 | 2025-03-10 |
| Ben | 1 | 2021-06-01 |
| Cara | 2 | 2025-08-15 |
| Dev | 3 | 2025-01-01 |
| Eli | 1 | 2023-02-20 |

Expected output: `IT` and `Legal`.

**Solution**

```sql
SELECT d.name
FROM departments d
WHERE EXISTS (
  SELECT 1 FROM employees e
  WHERE e.dept_id = d.id
    AND e.hire_date >= '2025-01-01')
ORDER BY d.name;
```

**The idea.** `EXISTS` asks a yes-or-no question about each department: does the inner query find at least one row? The inner query uses `d.id`, the department being checked.

- HR: Ben and Eli were hired too early, so no row is found and HR is left out.
- IT: Ana matches. One row is enough for "yes", so there is no need to look at Cara.
- Legal: Dev was hired on 1 January 2025, and `>=` includes that day.

`SELECT 1` is just a habit. `EXISTS` only checks whether a row comes back, not what is in it.

**Trap: using a plain `JOIN`.** A join returns one row for every matching employee. IT has two recent hires, so it would be listed twice: IT, IT, Legal. You would need `DISTINCT` to clean that up. `EXISTS` never repeats a department.

> For each department I use EXISTS to check for at least one hire since January 2025, so every department appears at most once.
