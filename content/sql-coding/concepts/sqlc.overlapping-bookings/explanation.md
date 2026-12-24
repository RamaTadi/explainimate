**Problem.** Find every pair of bookings for the same room whose dates overlap. List each pair once. One guest may arrive on the day another leaves, so that is not an overlap.

| id | room | check_in | check_out |
|---|---|---|---|
| 1 | R1 | 2026-05-01 | 2026-05-04 |
| 2 | R1 | 2026-05-03 | 2026-05-06 |
| 3 | R1 | 2026-05-06 | 2026-05-08 |
| 4 | R2 | 2026-05-02 | 2026-05-07 |
| 5 | R2 | 2026-05-04 | 2026-05-05 |

Expected output:

| room | a_id | b_id |
|---|---|---|
| R1 | 1 | 2 |
| R2 | 4 | 5 |

**Solution**

```sql
SELECT a.room, a.id AS a_id, b.id AS b_id
FROM bookings a
JOIN bookings b
  ON a.room = b.room
 AND a.id < b.id
 AND a.check_in < b.check_out
 AND b.check_in < a.check_out
ORDER BY a.room, a.id;
```

**The idea.** To compare rows of one table, join the table to itself: `a` is one booking and `b` is another. `a.id < b.id` gives each pair once, so 1-2 appears but 2-1 does not.

Two ranges overlap when **each one starts before the other ends**. These two tests cover every case: a partial overlap (1 and 2) and one booking inside another (4 and 5). It helps to think of the opposite: there is no overlap only if one booking ends before, or on the day, the other starts.

**Trap: using `BETWEEN`.** The test `b.check_in BETWEEN a.check_in AND a.check_out` includes both end days. Booking 3 starts on 6 May, the day booking 2 ends, so 2-3 would be reported by mistake. It would also miss an overlap when `b` starts before `a`.

If the end day *does* count as used, for example for holiday requests, change both `<` signs in the date tests to `<=`.

> I self-join on the room with a.id < b.id, and two bookings overlap when each one starts before the other one ends.
