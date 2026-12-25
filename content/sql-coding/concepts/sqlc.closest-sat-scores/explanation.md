**Problem.** Find the pair of students whose test scores (`sat`) are closest. If pairs are equally close, take the one that comes first by name.

| id | name | sat |
|---|---|---|
| 1 | Asha | 1480 |
| 2 | Ben | 1310 |
| 3 | Cara | 1400 |
| 4 | Dev | 1250 |
| 5 | Eli | 1350 |

Expected output:

| one | two | diff |
|---|---|---|
| Ben | Eli | 40 |

**Solution**

```sql
SELECT a.name AS one, b.name AS two,
  ABS(a.sat - b.sat) AS diff
FROM students a
JOIN students b ON a.id < b.id
ORDER BY diff, one, two
LIMIT 1;
```

**The idea.** To compare students with each other, join the table **to itself** (a *self-join*). One copy is called `a`, the other `b`. The condition `a.id < b.id` builds each pair exactly once: Ben with Eli, but not Eli with Ben. Five students give 10 pairs.

`ABS` is the absolute value: it removes the minus sign, because only the distance matters. Sorting by `diff` puts the closest pair first, and `LIMIT 1` keeps it. Sorting by the names as well makes the choice clear when two pairs are equally close.

**Trap: joining without `a.id < b.id`.** Then every student is also paired with themselves. The difference is 0, which is always the smallest, so the "closest pair" is Asha and Asha. Writing `a.id <> b.id` removes those rows, but every real pair still appears twice.

> I self-join the students with a.id less than b.id so each pair appears once, take the absolute difference, sort by it, and keep the first row.
