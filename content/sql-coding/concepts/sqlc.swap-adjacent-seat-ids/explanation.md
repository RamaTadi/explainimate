**Problem.** Swap the students in every pair of neighbouring seats. The ids run 1, 2, 3 with no gaps. With an odd number of seats, the last student stays.

| id | student |
|---|---|
| 1 | Ana |
| 2 | Ben |
| 3 | Cara |
| 4 | Dev |
| 5 | Eli |

Expected output:

| id | student |
|---|---|
| 1 | Ben |
| 2 | Ana |
| 3 | Dev |
| 4 | Cara |
| 5 | Eli |

**Solution**

```sql
SELECT CASE
    WHEN id % 2 = 0 THEN id - 1
    WHEN id = (SELECT MAX(id) FROM seats) THEN id
    ELSE id + 1
  END AS id, student
FROM seats
ORDER BY id;
```

**The idea.** Do not move the names. Give every row a **new id** instead. `id % 2` is the remainder after dividing by 2, so it is 0 for even ids. Then there are three cases:

1. An even id moves back one seat.
2. The last seat, if it is odd, has no partner and keeps its id.
3. Every other odd id moves forward one seat.

`CASE` stops at the first test that is true. So with six seats, seat 6 is caught by the even test and never reaches the "last seat" test. That is why the even test comes first.

In `ORDER BY id`, `id` means the new column named after `AS`, so the rows come out in their new order.

**Trap: forgetting the last seat.** Without the second `WHEN`, Eli would get `5 + 1 = 6`, a seat that does not exist. Test your answer with both an odd and an even number of rows.

> I compute a new id for each row: even ids go down by one, odd ids go up by one, and an unpaired last seat stays the same.
