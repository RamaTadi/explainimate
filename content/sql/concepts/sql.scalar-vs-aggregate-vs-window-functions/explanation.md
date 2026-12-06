Every SQL function belongs to one of three kinds. Tell them apart with two questions: **how many rows does it look at**, and **how many rows come out**?

Why care: "What types of SQL functions are there?" is a common fresher question, and knowing the kind tells you where a function may be used and what shape the result will have.

Run each kind on the shop's 4 orders:

```sql
SELECT id, ROUND(amount) FROM orders;               -- 4 rows
SELECT SUM(amount) FROM orders;                     -- 1 row: 95.50
SELECT id, SUM(amount) OVER () AS total FROM orders; -- 4 rows
```

**1. Scalar functions: one row in, one value out.** A scalar function looks only at the current row. `ROUND(amount)` turns 12.50 into 13 without knowing any other order exists. String, date and math functions such as `UPPER`, `TRIM`, `EXTRACT` and `ROUND` are scalar. 4 rows in, 4 rows out. You can use them almost anywhere, including `WHERE`.

**2. Aggregate functions: many rows in, one row out.** An aggregate looks at a whole group of rows and **collapses** them into one value. `SUM`, `COUNT`, `AVG`, `MIN` and `MAX` are aggregates. Without `GROUP BY` the group is the whole table, so 4 rows become 1. With `GROUP BY` you get one row per group. Aggregates cannot be used in `WHERE`, because `WHERE` judges single rows before any groups exist; filter groups with `HAVING` instead.

**3. Window functions: many rows in, one value per row out.** A window function also looks at many rows, its **window**, but **keeps every row** and writes the answer beside each one. `SUM(amount) OVER ()` puts 95.50 on all 4 rows. Ranking functions such as `ROW_NUMBER()` belong here too (they have their own lessons).

**The same name can be two kinds.** `SUM(amount)` is an aggregate. `SUM(amount) OVER ()` is a window function. The word **`OVER`** is what changes it: it says "compute over a window, but do not collapse".

| kind      | looks at        | rows out           |
|-----------|-----------------|--------------------|
| scalar    | one row         | one per input row  |
| aggregate | a group of rows | one per group      |
| window    | a window of rows| one per input row  |

> Scalar functions work on one row and return one value per row; aggregate functions collapse a group of rows into one row; window functions look at a set of rows but keep every row. Adding OVER turns an aggregate into a window function.
