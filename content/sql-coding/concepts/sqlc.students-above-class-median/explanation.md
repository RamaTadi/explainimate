**Problem.** The **median** is the middle value of a sorted list. With an even number of values, it is halfway between the two middle ones. List the students who score above the median of their own class.

| student | class | score |
|---|---|---|
| Ana | A | 70 |
| Ben | A | 64 |
| Eli | B | 90 |
| Cara | A | 10 |
| Fay | B | 50 |
| Dev | A | 60 |
| Gil | B | 80 |

Expected output:

| student | class | score |
|---|---|---|
| Ana | A | 70 |
| Ben | A | 64 |
| Eli | B | 90 |

**Solution**

```sql
WITH medians AS (
  SELECT class, PERCENTILE_CONT(0.5)
    WITHIN GROUP (ORDER BY score) AS median
  FROM scores GROUP BY class
)
SELECT s.student, s.class, s.score
FROM scores s
JOIN medians m ON m.class = s.class
WHERE s.score > m.median
ORDER BY s.class, s.score DESC;
```

**The idea.** First make a small table with one median per class. `PERCENTILE_CONT(0.5)` sorts the scores of a class and returns the point halfway along: 62 for class A (between 60 and 64) and 80 for class B.

Then join this table back to the students, so each score stands beside the median of its own class, and keep the higher ones. Gil scores exactly 80, which is not *above* 80.

PostgreSQL has `PERCENTILE_CONT` built in, but MySQL does not. There, number the scores in each class with `ROW_NUMBER` and average the middle one or two.

**Trap: using the average.** Cara's 10 pulls the average of class A down to 51, so `AVG` would also let Dev (60) in. In class B the average is about 73.3, and Gil would get in too. One extreme score moves the average a lot, but it hardly moves the median.

> I calculate the median per class in a CTE, join it back to the students on class, and keep the scores that are strictly above it.
