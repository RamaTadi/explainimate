**Problem.** Invoice numbers should go up by one. Find the numbers that are missing between the smallest and the largest.

| invoices.id |
|---|
| 105 |
| 101 |
| 108 |
| 102 |
| 104 |

Expected output:

| missing_id |
|---|
| 103 |
| 106 |
| 107 |

**Solution**

```sql
SELECT s.n AS missing_id
FROM generate_series(
  (SELECT MIN(id) FROM invoices),
  (SELECT MAX(id) FROM invoices)
) AS s(n)
LEFT JOIN invoices i ON i.id = s.n
WHERE i.id IS NULL
ORDER BY s.n;
```

**The idea.** A missing row cannot be selected, because it is not there. So first build the full list of numbers that *should* exist. `generate_series(101, 108)` returns one row for each number from 101 to 108. Then `LEFT JOIN` the real invoices. A number without an invoice gets NULL (no value) in `i.id`, and `WHERE i.id IS NULL` keeps exactly those numbers.

`generate_series` is a PostgreSQL function. In databases without it, a recursive CTE that starts at the smallest id and adds 1 each time builds the same list.

**Trap: the end of the list.** The series stops at the largest id in the table. If invoice 109 was issued and then lost, this query cannot notice. When you know the true first and last number, use them instead of `MIN` and `MAX`.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/datadriven/top-12-sql-interview-problems-for-data-engineers-with-answers-4698), [dev.to](https://dev.to/de_clerke/sql-interview-problems-for-data-engineers-30-patterns-that-actually-get-asked-4npk), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [datacamp.com](https://www.datacamp.com/blog/top-sql-interview-questions-and-answers-for-beginners-and-intermediate-practitioners).

> I generate every number that should exist, left join the real ids, and keep the numbers where the join found nothing.
