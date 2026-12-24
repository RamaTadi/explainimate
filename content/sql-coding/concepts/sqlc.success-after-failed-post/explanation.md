**Problem.** Sometimes publishing a post fails. Take every post that comes **right after a failed post of the same user**. What percentage of these posts succeeded?

| user_id | posted_at | status |
|---|---|---|
| 1 | Apr 1 | failed |
| 1 | Apr 2 | ok |
| 1 | Apr 3 | failed |
| 2 | Apr 1 | ok |
| 2 | Apr 2 | failed |
| 2 | Apr 4 | failed |
| 2 | Apr 5 | ok |

Expected output:

| success_pct |
|---|
| 66.7 |

**Solution**

```sql
SELECT ROUND(100.0 * AVG(CASE WHEN status = 'ok'
    THEN 1 ELSE 0 END), 1) AS success_pct
FROM (
  SELECT status, LAG(status) OVER (
    PARTITION BY user_id ORDER BY posted_at) AS prev
  FROM posts
) AS t
WHERE prev = 'failed';
```

**The idea.** Each row must know what happened just before it. `LAG(status)` reads the status from the row before, and `PARTITION BY user_id` makes sure that row belongs to the same user. A user's first post gets NULL ("no value").

The outer query keeps only posts with `prev = 'failed'`. Three are left: ok, failed, ok. `CASE` turns ok into 1 and failed into 0. The **average of ones and zeros is the share of ones**: 2 out of 3, or 66.7 percent.

The filter must be in the outer query, because `WHERE` runs before window functions are worked out.

**Trap: dividing by the number of failed posts.** There are 4 failed posts, but only 3 of them have a next post. User 1's last post failed, and nothing came after it. Dividing 2 by 4 gives 50 percent, which wrongly treats a missing next post as a failure. The rows to count are the posts **after** a failure, not the failures.

> I use LAG per user to put the previous status on each row, keep rows where it is failed, and average a one-or-zero success flag.
