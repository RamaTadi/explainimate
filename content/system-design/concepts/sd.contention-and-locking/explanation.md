**Contention** is when many requests compete to change the same piece of data at the same time, such as the last seat on a flight. Without care, two people both get it: a **double booking**.

Why care: "how do you avoid double booking?" comes up in almost every ticketing, hotel or inventory design interview.

**The bug.** The naive booking code reads, checks, then writes:

```sql
SELECT booked_by FROM seats WHERE id = '12A';   -- NULL: free
UPDATE seats SET booked_by = :user WHERE id = '12A';
```

Users A and B click at the same moment. Both reads return "free" before either write happens. Both write, and both are told "booked". B's write silently replaced A's. This is a **race condition**: the result depends on timing.

**Fix 1: pessimistic locking.** Assume a conflict is likely and block it. Read the row with `FOR UPDATE`, which takes an exclusive **lock** on it until the transaction ends.

```sql
BEGIN;
SELECT booked_by FROM seats WHERE id = '12A' FOR UPDATE;
UPDATE seats SET booked_by = :user WHERE id = '12A';
COMMIT;   -- releases the lock
```

B's `SELECT ... FOR UPDATE` now **waits** until A commits. Then B reads the row, sees it is taken, and shows "sold out". The cost: others wait while the lock is held, so keep the transaction short.

**Fix 2: optimistic locking.** Assume conflicts are rare and detect them instead. Add a `version` column. Read without locking, then update only if the version is still the one you read:

```sql
UPDATE seats SET booked_by = :user, version = version + 1
WHERE id = '12A' AND version = 3;
```

A's update matches and changes **1 row**; the version becomes 4. B's update finds version 4, changes **0 rows**, and the app tells B the seat is gone, or retries. Nobody waits, but under heavy contention many attempts fail.

**Which one?** Pessimistic when contention is high and transactions are short, like hot seats or stock counts. Optimistic when conflicts are rare, like editing your own profile.

> Read-then-write lets two users both see the seat free. Pessimistic locking uses SELECT FOR UPDATE so the second waits and then sees it taken. Optimistic locking updates only if a version is unchanged; the loser changes 0 rows and retries. High contention: pessimistic; rare conflicts: optimistic.
