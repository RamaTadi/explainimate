A **composite index** (also called a multi-column index) is one index over several columns, such as `(customer_id, ordered_on)`. The order of those columns decides which queries it can speed up.

Why care: "index on (a, b): does `WHERE b = 1` use it?" is a favourite interview question.

**Think of a phone book.** It is sorted by last name, and only *within the same last name* by first name. Finding every "Khan" is easy: the Khans are together. Finding "Lee, Tom" is easy: go to the Lees, then to Tom. But finding everyone named "Ana" is hard: the Anas are scattered, one inside every last name. You would have to read the whole book.

A composite B-tree index is sorted exactly like that: by the first column, then by the second within equal first values.

```sql
CREATE INDEX ON orders (customer_id, ordered_on);

WHERE customer_id = 1;                                 -- jumps to customer 1
WHERE customer_id = 1 AND ordered_on >= '2026-02-01';  -- jumps to (1, Feb 1), reads on
WHERE customer_id = 1 ORDER BY ordered_on;             -- already in date order: no sort
WHERE ordered_on = '2026-02-14';                       -- cannot jump: dates are scattered
```

This is the **leftmost prefix rule**: the index can be searched on its first column, on the first and second together, and so on, but not on a later column by itself. For the last query the database cannot jump to the matches; at best it reads the whole index, and usually it reads the table instead.

Notice the third query: inside one customer's section the entries are already sorted by date, so the database can return them in order without a separate sort step.

**How to choose the order.**

1. Put the columns your queries compare with `=` first, and a range (`>=`, `BETWEEN`) or sort column last. With the range first, the second column cannot narrow the jump.
2. Lead with the column queries filter on by itself, so the index serves them too.
3. If a later column is often searched alone, it needs its own index. `(a, b)` and `(b, a)` are different indexes.

An index on `(customer_id, ordered_on)` also covers queries on `customer_id` alone, so a separate index on just `customer_id` is usually redundant. Check the plan with `EXPLAIN` to confirm.

> "A composite index on (a, b) is sorted by a, then by b within each a, like a phone book. It can seek on a, or on a and b, but not on b alone: the leftmost prefix rule. Put equality columns first and the range or sort column last."
