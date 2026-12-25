**Problem.** What share of friend requests was accepted? The same pair can appear more than once in either table, and each pair should count once.

`requests`:

| sender | receiver |
|---|---|
| 1 | 2 |
| 1 | 3 |
| 1 | 3 |
| 2 | 3 |
| 3 | 4 |
| 4 | 1 |

`accepted`:

| sender | receiver |
|---|---|
| 1 | 2 |
| 1 | 3 |
| 3 | 4 |
| 3 | 4 |

Expected output: `accept_rate` = 0.60

**Solution**

```sql
WITH asked AS (SELECT DISTINCT sender, receiver FROM requests),
  yes AS (SELECT DISTINCT sender, receiver FROM accepted)
SELECT ROUND(1.0 * COUNT(yes.sender)
  / NULLIF(COUNT(*), 0), 2) AS accept_rate
FROM asked
LEFT JOIN yes
  ON yes.sender = asked.sender
  AND yes.receiver = asked.receiver;
```

**The idea.** First remove the repeats. `SELECT DISTINCT` leaves 5 different requests and 3 different acceptances.

Then the `LEFT JOIN` keeps all 5 requests. A request that was not accepted finds no partner and gets NULL (no value). So one row set gives both numbers: `COUNT(*)` counts all rows, 5, and `COUNT(yes.sender)` skips the NULLs, 3. The rate is 3 / 5 = 0.60.

Two safety details:

- `1.0 *` makes it a decimal division. With whole numbers, PostgreSQL calculates 3 / 5 as 0.
- `NULLIF(COUNT(*), 0)` turns 0 into NULL. With no requests at all, the answer is NULL instead of a division-by-zero error.

**Trap: counting the raw rows.** 4 accepted rows / 6 request rows = 0.67. It looks believable, but a repeated click changed the answer. Ask the interviewer: "Can the same request appear twice, and should it count once?"

> I remove duplicate pairs from both tables, left join acceptances to requests, and divide the matched count by the total as decimals, guarding against zero.
