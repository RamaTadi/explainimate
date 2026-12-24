**Problem.** Rank salespeople from highest to lowest sales. Three people have the same number. Show how `ROW_NUMBER`, `RANK` and `DENSE_RANK` treat that tie.

Input `reps(name, sales)`: Cara 700, Ana 900, Eli 500, Dev 700, Ben 700, Fay 300.

Expected output:

| name | sales | row_num | rnk | dense_rnk |
|---|---|---|---|---|
| Ana | 900 | 1 | 1 | 1 |
| Ben | 700 | 2 | 2 | 2 |
| Cara | 700 | 3 | 2 | 2 |
| Dev | 700 | 4 | 2 | 2 |
| Eli | 500 | 5 | 5 | 3 |
| Fay | 300 | 6 | 6 | 4 |

**Solution**

```sql
SELECT name, sales,
  ROW_NUMBER() OVER (ORDER BY sales DESC, name) AS row_num,
  RANK()       OVER (ORDER BY sales DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY sales DESC) AS dense_rnk
FROM reps
ORDER BY sales DESC, name;
```

**The idea.** Each function answers a different question:

- `ROW_NUMBER`: *which row is this?* It never repeats a number.
- `RANK`: *how many people are ahead of me, plus 1?* Four people are ahead of Eli, so Eli gets 5. Ranks 3 and 4 are skipped.
- `DENSE_RANK`: *how many different amounts are ahead of me, plus 1?* Only 900 and 700 are ahead of Eli, so Eli gets 3. There are no gaps.

**Which one to use?** For exactly one row per place, use `ROW_NUMBER`. For places as in a race, use `RANK`. For "the third-highest amount", use `DENSE_RANK`.

**Trap: `ROW_NUMBER` without a tiebreaker.** If you order only by `sales`, the database may give 2, 3 and 4 to Ben, Cara and Dev in any order, and it can change between runs. Adding `name` makes the result repeatable.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> ROW_NUMBER never repeats, RANK repeats and then skips, and DENSE_RANK repeats without skipping.
