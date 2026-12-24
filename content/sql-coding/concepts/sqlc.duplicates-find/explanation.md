**Problem.** Return every email that appears more than once, with the number of times it appears.

| id | email |
|---|---|
| 1 | ana@x.com |
| 2 | ben@x.com |
| 3 | ana@x.com |
| 4 | cy@x.com |
| 5 | ben@x.com |
| 6 | ana@x.com |

Expected output:

| email | times |
|---|---|
| ana@x.com | 3 |
| ben@x.com | 2 |

**Solution**

```sql
SELECT email, COUNT(*) AS times
FROM users
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY times DESC;
```

**The idea.** `GROUP BY email` puts rows with the same email into one group. `COUNT(*)` counts the rows in each group. `HAVING` is a filter for groups: it keeps those with more than one row.

If a duplicate means the same pair of values, such as name *and* email, group by both columns.

**Trap: putting the count in `WHERE`.** `WHERE COUNT(*) > 1` gives an error. `WHERE` checks single rows before any groups exist, so there is no count to test. Use `WHERE` for conditions on rows and `HAVING` for conditions on groups.

**Listed in public interview-prep sources:** data engineer, data scientist, data analyst roles. Sources: [dev.to](https://dev.to/gowthampotureddi/sql-interview-questions-for-data-engineering-1d1i), [builtin.com](https://builtin.com/data-science/sql-interview-questions), [dataquest.io](https://www.dataquest.io/blog/sql-interview-questions/), [internshala.com](https://internshala.com/blog/sql-coding-interview-questions/), [geeksforgeeks.org](https://www.geeksforgeeks.org/sql/sql-interview-questions/).

> I group by the email, count the rows in each group, and use HAVING to keep the groups with more than one row.
