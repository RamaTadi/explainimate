**Deadlock detection** takes a different bet from prevention: let deadlocks happen, notice them, then break them. **Recovery** is the breaking part.

Why care: "how do you detect and recover from a deadlock?" is a standard question, and databases really work this way. If you have ever seen a "deadlock detected" error from a database, this is where it came from.

**Detecting it.** The system keeps a **wait-for graph**: one node per thread, and an arrow A → B whenever A is waiting for a lock that B holds. Example with four threads:

- T1 → T2, T2 → T3, T3 → T1
- T4 → T1

A deadlock is exactly a **cycle** in this graph. T1, T2 and T3 each wait for the next, round and round, so none can ever move. Every so often, or when a wait lasts suspiciously long, a detector follows the arrows, a depth-first search. If it comes back to a thread already on its current path, it has found a cycle.

T4 is stuck too, but it is not in the cycle. It only waits on it, so freeing the cycle will free T4.

**Recovering.** Pick a **victim** inside the cycle, usually the one cheapest to redo: least work done or fewest locks held. Then either:

- **kill** (abort) it, or
- **roll it back** to an earlier saved point.

Either way it releases its locks. If T3 is the victim, T2 gets its lock and finishes, then T1, then T4. The victim is restarted later. A database aborts one transaction and returns an error, so **application code should retry** on a deadlock error. Avoid always choosing the same victim, or it may starve.

**The ostrich algorithm** means ignoring deadlocks entirely: bury your head in the sand. The bet is that deadlocks are rare, and checking would cost more than an occasional hang that someone fixes with a restart. General-purpose operating systems take this approach for the locks inside your programs. Databases, where deadlocks are common and cheap to fix, detect them.

> Detection builds a wait-for graph and searches it for a cycle. Recovery kills or rolls back a victim in the cycle so its locks free the rest. The ostrich algorithm ignores deadlocks because they are rare.
