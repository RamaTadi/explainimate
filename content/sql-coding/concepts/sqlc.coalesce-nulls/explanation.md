**Problem.** Some employee details are missing. Show every row with a readable default instead of NULL. (NULL is how SQL marks a missing value.)

| id | name | dept | salary |
|---|---|---|---|
| 1 | Ana | IT | 5000 |
| 2 | Ben | NULL | 4000 |
| 3 | NULL | HR | 3000 |
| 4 | Dev | Sales | NULL |
| 5 | Eli | NULL | NULL |

Expected output:

| id | name | dept | salary |
|---|---|---|---|
| 1 | Ana | IT | 5000 |
| 2 | Ben | Unassigned | 4000 |
| 3 | Unknown | HR | 3000 |
| 4 | Dev | Sales | 0 |
| 5 | Eli | Unassigned | 0 |

**Solution**

```sql
SELECT id,
  COALESCE(name, 'Unknown') AS name,
  COALESCE(dept, 'Unassigned') AS dept,
  COALESCE(salary, 0) AS salary
FROM employees
ORDER BY id;
```

**The idea.** `COALESCE` reads its values from left to right and returns the first one that is not NULL. If the column has a value, you get that value. If it is NULL, you get the default. The stored table does not change, only the output does.

The default must fit the column's type. `COALESCE(salary, 'n/a')` fails, because `salary` is a number and `'n/a'` is text.

**Trap: 0 is not the same as "unknown".** `AVG(salary)` skips NULLs, so it gives 12000 / 3 = 4000. `AVG(COALESCE(salary, 0))` also counts the two zeros and gives 12000 / 5 = 2400. Fill gaps with 0 for display, not before calculating, unless a missing value really means zero.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> COALESCE returns the first value that is not NULL, so I use it to show defaults, but I do not replace NULL with 0 before taking an average.
