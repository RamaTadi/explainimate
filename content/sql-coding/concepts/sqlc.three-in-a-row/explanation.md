**Problem.** Find every number that appears at least three times **in a row**, with the rows ordered by id. List each number once. The ids can have gaps (here 4 is missing).

| id | num |
|---|---|
| 1 | 8 |
| 2 | 5 |
| 3 | 5 |
| 5 | 5 |
| 6 | 5 |
| 7 | 8 |
| 8 | 8 |

Expected output:

| num |
|---|
| 5 |

8 also appears three times, but never three in a row.

**Solution**

```sql
SELECT DISTINCT num
FROM (
  SELECT num,
    LAG(num, 1) OVER (ORDER BY id) AS prev1,
    LAG(num, 2) OVER (ORDER BY id) AS prev2
  FROM logs
) AS t
WHERE num = prev1 AND num = prev2;
```

**The idea.** `LAG(num, 1)` reads the number one row back, and `LAG(num, 2)` two rows back. So every row now carries its own number and the two before it. If all three are equal, this row ends a run of three.

The first rows have nothing before them, so they get NULL (no value). A comparison with NULL is never true, so those rows drop out.

5 appears four times in a row. Both the third and the fourth 5 pass the test, so `DISTINCT` is needed to list 5 once.

**Trap: joining on `id + 1`.** An older solution joins the table to itself on `id + 1` and `id + 2`. It works only if the ids have no gaps. Here 4 is missing, so ids 2, 3, 4 never line up and the query finds **nothing**. `LAG` goes by row order, so gaps do not matter.

Also, `GROUP BY num HAVING COUNT(*) >= 3` counts all appearances, not neighbours. It would wrongly return 8 too.

> I use LAG to put the two previous numbers next to each row, keep the rows where all three match, and add DISTINCT for longer runs.
