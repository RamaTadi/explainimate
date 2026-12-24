**Problem.** The values M and F were entered the wrong way round. Swap them with **one** `UPDATE` and no temporary table. Other values must not change.

| id | name | gender |
|---|---|---|
| 1 | Ana | F |
| 2 | Ben | M |
| 3 | Cara | F |
| 4 | Dev | M |
| 5 | Eli | X |

Table afterwards:

| id | name | gender |
|---|---|---|
| 1 | Ana | M |
| 2 | Ben | F |
| 3 | Cara | M |
| 4 | Dev | F |
| 5 | Eli | X |

**Solution**

```sql
UPDATE staff
SET gender = CASE gender
  WHEN 'M' THEN 'F'
  WHEN 'F' THEN 'M'
  ELSE gender
END;
```

**The idea.** `CASE` is SQL's if/else. For every row it compares the old value with each `WHEN` and returns the value after the first match. `SET` then stores it. Each row is read once and written once, so an M that became F is not swapped back.

`ELSE gender` keeps any other value. Without `ELSE`, a value with no match becomes NULL, which means "no value", and Eli's X would be lost. You can also add `WHERE gender IN ('M', 'F')`, so rows that need no change are not touched at all.

**Trap: two separate updates.**

```sql
UPDATE staff SET gender = 'F' WHERE gender = 'M';
UPDATE staff SET gender = 'M' WHERE gender = 'F';
```

After the first statement every M is an F, and nothing shows which rows were F before. The second statement turns all of them into M. The original values are lost.

> I use a CASE expression inside SET, so each row chooses its new value from its old one in a single pass, with ELSE to keep every other value.
