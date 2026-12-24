**Problem.** Combine the names from two tables into one list, once with `UNION ALL` and once with `UNION`. Why do the row counts differ?

- `newsletter(name)`: Ana, Ben, Ana
- `buyers(name)`: Ben, Cara, Dev

Expected output:

| query | names | rows |
|---|---|---|
| `UNION ALL` | Ana, Ana, Ben, Ben, Cara, Dev | 6 |
| `UNION` | Ana, Ben, Cara, Dev | 4 |

**Solution**

```sql
SELECT name FROM newsletter
UNION ALL
SELECT name FROM buyers
ORDER BY name;
```

```sql
SELECT name FROM newsletter
UNION
SELECT name FROM buyers
ORDER BY name;
```

**The idea.** `UNION ALL` puts the rows of the second query under the rows of the first and stops there. `UNION` does the same, then compares the rows and keeps one copy of each. That comparison is extra work, so `UNION ALL` is faster.

Both queries must return the same number of columns, with matching types. `ORDER BY` is written once, at the end, and sorts the combined list.

**Trap: `UNION` also removes repeats inside one table.** Ana is in `newsletter` twice and not in `buyers` at all, yet `UNION` lists Ana once. This matters when repeats are real data, such as two sales of the same amount. Then `UNION` quietly loses rows, and totals come out too small. So use `UNION ALL` by default, and `UNION` only when you want duplicates removed.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> UNION ALL keeps every row and is faster, while UNION also removes duplicate rows, so I use UNION only when I need that.
