**Write skew** is a concurrency bug that survives repeatable read. Two transactions read the same data, each decides from what it read, and each writes a **different** row. Each one alone respects a rule; together they break it.

The classic example: a hospital rule says **at least one doctor must be on call**. Asha and Ben are both on call, and both ask to leave at once.

```sql
-- table: doctors(id, name, on_call)  -- Asha true, Ben true
-- T1 (Asha) and T2 (Ben), both REPEATABLE READ, at the same time:
SELECT COUNT(*) FROM doctors WHERE on_call;            -- 2: "someone else is covering"
UPDATE doctors SET on_call = false WHERE id = 1;       -- T1: Asha goes off call
UPDATE doctors SET on_call = false WHERE id = 2;       -- T2: Ben goes off call
COMMIT;                                                -- both succeed
```

Now **nobody** is on call. Each transaction checked the rule and saw 2. But each decision rested on a read that the other transaction made false.

**Why repeatable read misses it.** Its protection is about the **same row**: if two transactions update one row, the second fails. Here they write different rows, so there is nothing to collide on. The conflict is between one transaction's **read** and the other's **write**.

**Serializable catches it.** Serializable promises the result of some one-at-a-time order. In any such order, the second doctor would have counted 1 and stayed on call. PostgreSQL tracks what each transaction read, sees the danger and fails one of them, here at `COMMIT`:

```
ERROR:  could not serialize access due to read/write dependencies among transactions
```

The application **retries** that transaction. On the retry it counts 1, and Ben stays on call.

**The other fix: lock what you read.** Under the default level, `SELECT id FROM doctors WHERE on_call FOR UPDATE` locks the rows it returns until commit. The second transaction **waits** at its own `SELECT ... FOR UPDATE`, then sees only one doctor on call.

**Judgment for interviews:** look for the shape "check a condition, then write somewhere else": booking the last seat, unique usernames checked in code, spending limits across several rows. Use serializable with a retry loop, or lock the rows the check depends on.

> "Write skew: two transactions read the same data and write different rows, breaking a rule each checked. Repeatable read misses it; serializable prevents it by failing one transaction, which must be retried."
