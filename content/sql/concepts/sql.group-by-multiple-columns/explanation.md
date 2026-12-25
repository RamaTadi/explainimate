You can list **several columns** in `GROUP BY`. Then a group is one **combination** of their values, and you get one result row per combination that actually appears in the data.

Why care: real reports slice by more than one thing, such as head count per department per city, or revenue per product per month. A favourite fresher question is "if you group by two columns, how many groups do you get?"

```sql
-- employees: depts Sales, IT; cities London, Paris, Berlin
-- (nobody works in IT in Berlin)
SELECT dept, city, COUNT(*) AS n
FROM employees
GROUP BY dept, city;
-- Sales | London | 2
-- Sales | Paris  | 1
-- Sales | Berlin | 1
-- IT    | London | 1
-- IT    | Paris  | 2      5 rows
```

**How it works.** For each row, the database reads the pair (`dept`, `city`). Two rows go into the same group only if **both** values match. Ana (Sales, London) and Cy (Sales, London) share a group; Eve (Sales, Paris) does not.

**How many groups?** Exactly the number of **distinct pairs** in the data. It is not "depts × cities": 2 × 3 would be 6, but IT in Berlin has no rows, so it has no group and no row with a zero. `GROUP BY` never invents combinations. Swapping the column order, `GROUP BY city, dept`, gives the same groups.

**Grouping by an expression.** The key does not have to be a stored column. The database can compute a value for each row and group by that result:

```sql
SELECT EXTRACT(YEAR FROM created_at) AS yr, SUM(amount)
FROM orders
GROUP BY EXTRACT(YEAR FROM created_at);
```

`EXTRACT(YEAR FROM created_at)` pulls the year out of a date. Every order from the same year lands in the same group, whatever the day.

The rule from `GROUP BY` still holds: each selected column must be one of the grouping keys or sit inside an aggregate.

> With several GROUP BY columns, a group is a distinct combination of their values, so the number of groups equals the number of distinct combinations present, not the product. The key can also be an expression computed per row.
