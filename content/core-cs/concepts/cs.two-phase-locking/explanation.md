**Two-phase locking (2PL)** is a rule for how a database transaction takes and gives back locks: first it only **acquires** locks, then it only **releases** them. Once it has released any lock, it may never take a new one.

Why care: "What is 2PL, and why can it deadlock?" is a senior DBMS question. It is how a database turns serializability theory into a mechanism.

**Locks.** Before reading an item, a transaction takes a **shared (S) lock**; many readers can share it. Before writing, it takes an **exclusive (X) lock**; nobody else may hold any lock on that item. A conflicting request waits, like a thread waiting on a mutex.

**The two phases.** Picture a transfer from A to B:

```
T1:  X-lock(A)  X-lock(B)  | write A, B |  unlock(A)  unlock(B)
     ---- growing phase ----    lock point   --- shrinking phase ---
```

The moment the transaction holds its most locks, after its last acquire, is its **lock point**. Taking a new lock after `unlock(A)` would break the rule.

**Why it works.** If T1 and T2 conflict on an item, the second must wait until the first releases it. The first has already passed its lock point by then, so it can never come back and wait for the second on some other item. Every conflict points the same way, so the precedence graph has no cycle. The schedule is **conflict-serializable**, equivalent to running transactions in the order of their lock points.

**Strict 2PL.** Plain 2PL may release a lock before commit. Then T2 can read a value T1 later rolls back, and T2 must abort too: a **cascading abort**. **Strict 2PL** holds every exclusive lock until commit or abort.

**Deadlock.** 2PL does not prevent deadlock. T1 locks A, T2 locks B; now T1 wants B and T2 wants A. Neither may release during its growing phase, so both wait forever. The database keeps a **waits-for graph** (an edge from each waiting transaction to the one it waits for), finds the cycle, and aborts one transaction, the **victim**, which releases its locks and retries. Timeouts, or taking locks in a fixed order, are the other cures.

> Two-phase locking makes each transaction acquire all its locks before releasing any, which guarantees conflict-serializable schedules. Strict 2PL holds exclusive locks until commit to avoid cascading aborts. 2PL can deadlock, so databases detect waits-for cycles and abort a victim.
