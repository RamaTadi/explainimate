**ACID** names four guarantees of a transaction. Atomicity and consistency came first; this lesson covers the last two: **isolation** and **durability**. Together they answer "what happens when many users write at once?" and "what happens when the power goes out?"

We keep the bank example: `accounts(id, owner, balance)` with Asha 500 and Ben 200.

**Isolation: as if each transaction ran alone.** Two **sessions** (separate connections, like two users) work at the same time. Transaction T1 changes Asha's balance but has not committed yet:

```sql
-- T1
BEGIN;
UPDATE accounts SET balance = 400 WHERE id = 1;

-- T2, at the same moment
SELECT balance FROM accounts WHERE id = 1;   -- 500
```

T2 still sees **500**. T1's change is provisional, so nobody else can see it. If T1 rolled back, anything T2 did with 400 would be built on a value that never existed. After T1 runs `COMMIT`, T2's next read returns 400.

Perfect isolation would make every transaction behave as if it ran **alone**, one after another. That is slow, so databases let you choose how strict it is with an **isolation level**. The next lessons show what goes wrong at weaker levels. The level you get by default in PostgreSQL is called **read committed**: you only ever see committed data.

**Durability: committed means kept.** Once `COMMIT` returns successfully, the change survives a crash, a restart or a power cut. Compare it with atomicity: an **uncommitted** change is undone after a crash; a **committed** one is never lost. The database keeps this promise by writing the change to a **log** on disk before it reports success (the write-ahead log, a later lesson).

**Judgment for interviews:** durability starts at the moment `COMMIT` returns, not earlier. So an application should tell the user "payment done" only after its `COMMIT` succeeded. If the connection drops before the reply arrives, the program does not know the outcome and must check before retrying.

> "Isolation: concurrent transactions don't see each other's uncommitted changes, so each behaves as if it ran alone; how strictly is set by the isolation level. Durability: once COMMIT returns, the change survives a crash, because it is in the log on disk."
