**Deadlock prevention** means writing the program so that deadlock can never happen, not just rarely. You do it by making sure one of the four deadlock conditions is always false.

Why care: "How do you prevent deadlock?" is a standard follow-up to "what is deadlock?", and the expected answer is **lock ordering**.

Here is the classic deadlock. Two threads take the same two locks in opposite orders:

```python
def t1():
    with lock_a:          # holds A
        with lock_b:      # waits for B
            move(1)

def t2():
    with lock_b:          # holds B
        with lock_a:      # waits for A
            move(2)
```

If `t1` grabs A and `t2` grabs B at the same moment, each waits for the other forever.

Deadlock needs all four conditions at once:

1. **Mutual exclusion**: a lock has one owner at a time.
2. **Hold and wait**: a thread keeps one lock while waiting for another.
3. **No preemption**: nobody can take a lock away from its owner.
4. **Circular wait**: a cycle of threads, each waiting for a lock the next one holds.

Remove any one and deadlock is impossible. The first three are hard to drop: a lock exists to give one owner, and grabbing it away mid-update would corrupt data. Taking every lock at once breaks hold and wait, but holds locks longer than needed. So the practical target is circular wait.

The fix: give every lock a fixed rank, say A before B, and make **every** thread take locks in that order. Change `t2` to take A first, then B. Now if `t1` holds A, `t2` waits for A while holding nothing. `t1` gets B, finishes and releases both. No cycle.

Why it always works: a thread only ever waits for a lock ranked higher than every lock it holds. So every "waits for" arrow points up the order, and a cycle would need one arrow pointing back down.

When the locks are chosen at runtime, like two accounts in `transfer(a, b)`, sort them by a stable key, such as the account id, before locking.

> I prevent deadlock by breaking circular wait: every lock gets a global order and every thread acquires locks in that order. Then waits only point up the order, so no cycle and no deadlock can form.
