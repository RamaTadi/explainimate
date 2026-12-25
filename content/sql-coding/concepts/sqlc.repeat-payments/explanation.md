**Problem.** A customer may be charged twice by accident. Find every payment that **repeats** an earlier one: same shop, same card, same amount, at most 10 minutes later. Ids are given in time order.

| id | shop | card | amount | paid_at |
|---|---|---|---|---|
| 1 | Cafe | c1 | 12 | 10:00 |
| 2 | Cafe | c1 | 12 | 10:04 |
| 3 | Cafe | c2 | 12 | 10:05 |
| 4 | Cafe | c1 | 12 | 10:09 |
| 5 | Books | c2 | 30 | 10:20 |
| 6 | Books | c2 | 30 | 10:45 |

(All on the same day; the column stores date and time.)

Expected output: payments 2 and 4.

**Solution**

```sql
SELECT p.id, p.shop, p.card, p.amount
FROM payments p
WHERE EXISTS (
  SELECT 1 FROM payments e
  WHERE e.shop = p.shop AND e.card = p.card
    AND e.amount = p.amount AND e.id < p.id
    AND p.paid_at - e.paid_at
        <= INTERVAL '10 minutes')
ORDER BY p.id;
```

**The idea.** For each payment `p`, look back for an earlier payment `e` in the same table. It must agree on shop, card and amount, and it must be at most 10 minutes older. `e.id < p.id` means "earlier", so a payment never matches itself. `EXISTS` is true as soon as one such payment is found.

Payment 3 has another card. Payment 6 comes 25 minutes after payment 5. Neither is a repeat.

`INTERVAL '10 minutes'` is PostgreSQL style; other databases use functions such as `DATEDIFF`.

**Trap: using a `JOIN` and counting the rows.** Payment 4 has two earlier matches, 1 and 2, so a join returns it **twice**. The join gives 3 rows, but there are only 2 repeated payments. `EXISTS` only asks yes or no, so each payment appears at most once.

> For each payment I use EXISTS to look for an earlier one with the same shop, card and amount at most ten minutes before, so every repeat is listed exactly once.
