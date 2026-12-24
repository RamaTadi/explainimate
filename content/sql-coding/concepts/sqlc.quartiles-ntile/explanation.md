**Problem.** Split the employees into four groups of nearly equal size, best paid first. For each group show how many people it has and its lowest and highest salary.

| name | salary |
|---|---|
| Eli | 6000 |
| Ana | 9000 |
| Gus | 4000 |
| Cara | 8000 |
| Fay | 5000 |
| Ben | 8000 |
| Dev | 7000 |

Expected output:

| quartile | people | lowest | highest |
|---|---|---|---|
| 1 | 2 | 8000 | 9000 |
| 2 | 2 | 7000 | 8000 |
| 3 | 2 | 5000 | 6000 |
| 4 | 1 | 4000 | 4000 |

**Solution**

```sql
WITH q AS (
  SELECT name, salary, NTILE(4) OVER (
    ORDER BY salary DESC, name) AS quartile
  FROM employees
)
SELECT quartile, COUNT(*) AS people,
  MIN(salary) AS lowest, MAX(salary) AS highest
FROM q
GROUP BY quartile ORDER BY quartile;
```

**The idea.** A **quartile** is one of four equal-sized groups. `NTILE(4)` sorts the rows and cuts the list into four parts, numbered 1 to 4. Seven people do not divide evenly by four: everyone gets one, three are left over, and the leftovers go to the first groups. So the sizes are 2, 2, 2, 1.

The numbering must happen first, in the CTE (a named query at the top). Only then can the outer query group by `quartile`.

`DESC` makes quartile 1 the **best** paid. Ask the interviewer which end they want as number 1.

**Trap: equal salaries can be split.** `NTILE` counts rows and does not look at the values. Ben and Cara both earn 8000, but Ben is in group 1 and Cara in group 2. That is why the summary shows 8000 in two groups. The second sort column, `name`, at least makes the split the same on every run. Without it, either of them could come first.

> NTILE(4) over salary descending gives each person a quartile by position, then I group by it. It splits ties, so I add a tiebreaker to keep the result stable.
