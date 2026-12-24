**Problem.** Return every other row: the 1st, 3rd, 5th and so on, in id order. Some ids are missing because rows were deleted.

| id | name |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 4 | Cara |
| 5 | Dev |
| 8 | Eli |
| 10 | Fay |

Expected output:

| id | name |
|---|---|
| 1 | Ana |
| 4 | Cara |
| 8 | Eli |

**Solution**

```sql
SELECT id, name
FROM (
  SELECT id, name,
    ROW_NUMBER() OVER (ORDER BY id) AS rn
  FROM employees
) AS numbered
WHERE rn % 2 = 1
ORDER BY id;
```

**The idea.** First give every row its position: `ROW_NUMBER() OVER (ORDER BY id)` counts 1, 2, 3 with no gaps. Then use `%`, which gives the **remainder** (what is left after a division). Dividing an odd number by 2 leaves 1, and an even number leaves 0. So `rn % 2 = 1` keeps the odd positions, and `rn % 2 = 0` keeps the even ones.

The filter is in an outer query because `WHERE` runs before row numbers exist. Some databases write the remainder as `MOD(rn, 2)`; PostgreSQL accepts both.

**Trap: `WHERE id % 2 = 1`.** This is shorter and often given as the answer, but it checks the id, not the position. Here it returns Ana (1) and Dev (5), who are in rows 1 and 4. It is only right when the ids run 1, 2, 3 with no gaps.

**Ask first:** "every other row in which order?" A table has no order of its own, so the question only makes sense once you choose a column to sort by.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [builtin.com](https://builtin.com/data-science/sql-interview-questions), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> I number the rows with ROW_NUMBER in a chosen order and keep the odd numbers, because ids can have gaps.
