**Problem.** Take only people hired before 2024. Return each department whose average salary is above 5000.

| name | dept | hire_date | salary |
|---|---|---|---|
| Ana | IT | 2021-03-01 | 6000 |
| Ben | IT | 2022-07-01 | 7000 |
| Cara | IT | 2025-02-01 | 2000 |
| Dev | Sales | 2020-05-01 | 4000 |
| Eli | Sales | 2023-09-01 | 5000 |
| Fay | Sales | 2024-06-01 | 9000 |
| Gil | HR | 2019-01-01 | 5500 |

Expected output:

| dept | avg_salary |
|---|---|
| HR | 5500 |
| IT | 6500 |

**Solution**

```sql
SELECT dept, ROUND(AVG(salary)) AS avg_salary
FROM employees
WHERE hire_date < '2024-01-01'
GROUP BY dept
HAVING AVG(salary) > 5000
ORDER BY dept;
```

**The idea.** The order of the steps matters.

1. `WHERE` removes Cara and Fay, who were hired too late.
2. `GROUP BY` makes one group per department from the rows that are left.
3. `AVG` is calculated from those rows only: HR 5500, IT 6500, Sales 4500.
4. `HAVING` filters the groups. Sales is not above 5000, so it is dropped.

**Trap: leaving out the date filter.** `WHERE` does not only shorten the list, it changes the averages. With all seven people, IT falls to 5000 and Sales rises to 6000. The query would then return HR and Sales, which is wrong but looks believable.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [dev.to](https://dev.to/gowthampotureddi/sql-interview-questions-for-data-engineering-1d1i).

> I filter hire dates in WHERE first, because that decides which salaries go into the average, and then filter the averages in HAVING.
