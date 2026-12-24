**Problem.** List everyone who earns one of the top three *distinct* salaries in their department. Equal salaries share a place.

| name | dept | salary |
|---|---|---|
| Ana | IT | 8000 |
| Ben | IT | 9000 |
| Cara | Sales | 6000 |
| Dev | IT | 9000 |
| Eli | Sales | 5000 |
| Gil | IT | 7000 |
| Hal | IT | 6000 |

Expected output:

| dept | name | salary |
|---|---|---|
| IT | Ben | 9000 |
| IT | Dev | 9000 |
| IT | Ana | 8000 |
| IT | Gil | 7000 |
| Sales | Cara | 6000 |
| Sales | Eli | 5000 |

**Solution**

```sql
SELECT dept, name, salary
FROM (
  SELECT dept, name, salary,
    DENSE_RANK() OVER (
      PARTITION BY dept ORDER BY salary DESC) AS rnk
  FROM employees
) AS ranked
WHERE rnk <= 3
ORDER BY dept, salary DESC, name;
```

**The idea.** `PARTITION BY dept` handles each department separately. Inside it, `DENSE_RANK` numbers the salaries from high to low: equal salaries get the same number, and the next salary gets the next number. The outer query keeps ranks 1 to 3. The subquery is needed because `WHERE` runs before the ranks exist.

**Trap: choosing the wrong ranking function.** For IT's salaries 9000, 9000, 8000, 7000:

- `ROW_NUMBER` gives 1, 2, 3, 4: exactly three people, and ties are split.
- `RANK` gives 1, 1, 3, 4: it leaves a gap after a tie.
- `DENSE_RANK` gives 1, 1, 2, 3: three salary *levels*, so Gil stays.

Ask first: "Do you want three people or three salary levels?"

**Listed in public interview-prep sources:** KPMG, Accenture (roles: data engineer, data scientist, data analyst). Sources: [DataLemur](https://datalemur.com/blog/kpmg-sql-interview-questions), [InterviewBit](https://www.interviewbit.com/sql-query-interview-questions/), [Medium](https://medium.com/towards-data-engineering/most-asked-complex-sql-queries-in-data-engineering-interviews-9fde381d23f8), [Interview Query](https://www.interviewquery.com/interview-guides/accenture), [Newtum](https://blog.newtum.com/sql-interview-questions-blog), [Interview Query 2](https://www.interviewquery.com/prep-guides/LTIMindtree-data-engineer).

> I rank salaries inside each department with DENSE_RANK in a subquery and keep ranks up to 3, so ties share a place; if they want exactly three people, I use ROW_NUMBER with a tiebreaker.
