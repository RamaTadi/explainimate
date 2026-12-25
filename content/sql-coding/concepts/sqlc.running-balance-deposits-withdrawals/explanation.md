**Problem.** One table holds the deposits and withdrawals of an account. Every amount is stored as a positive number; the `type` column says which way the money went. Show the balance after every transaction.

| txn_id | type | amount |
|---|---|---|
| 1 | deposit | 500 |
| 2 | withdrawal | 200 |
| 3 | deposit | 100 |
| 4 | withdrawal | 250 |
| 5 | deposit | 50 |

Expected output:

| txn_id | type | amount | balance |
|---|---|---|---|
| 1 | deposit | 500 | 500 |
| 2 | withdrawal | 200 | 300 |
| 3 | deposit | 100 | 400 |
| 4 | withdrawal | 250 | 150 |
| 5 | deposit | 50 | 200 |

**Solution**

```sql
SELECT txn_id, type, amount,
  SUM(CASE type
        WHEN 'deposit' THEN amount
        WHEN 'withdrawal' THEN -amount
      END) OVER (ORDER BY txn_id) AS balance
FROM transactions
ORDER BY txn_id;
```

**The idea.** Solve it in two moves.

1. **Give each amount a sign.** `CASE` picks a value by checking the type: a deposit stays `+500`, a withdrawal of 200 becomes `-200`.
2. **Add the signed amounts from the top down.** `SUM(...) OVER (ORDER BY txn_id)` is a *window function*: for each row it adds that row and all earlier ones, without merging any rows. Adding `-200` lowers the balance, so the total can go up and down.

`txn_id` (the transaction number) is different in every row, so the order is always clear. If you order by a date instead, add `txn_id` after it, because two transactions can share a date.

**Trap: a short `ELSE -amount`.** `CASE WHEN type = 'deposit' THEN amount ELSE -amount END` looks simpler, but it treats *everything* that is not a deposit as a withdrawal. An `interest` payment of 10, or a deposit typed as `Deposit`, would be taken away from the balance. Naming both types avoids that. An unknown type then gives NULL (no value), which `SUM` skips, so also check the table for unexpected types.

> I turn withdrawals into negative numbers with CASE, then take a running SUM of those signed amounts ordered by transaction, so each row shows the balance at that moment.
