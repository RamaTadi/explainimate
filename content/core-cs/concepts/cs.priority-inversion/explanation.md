**Priority inversion** is when a high-priority task ends up waiting for a lower-priority one, because of a lock. The scheduler's priorities get turned upside down.

Why care: it is a classic senior-level OS question, and it turns up in real-time systems such as robots, cars and spacecraft, where a late high-priority task can mean a failure.

The setting: one CPU core and a **preemptive priority scheduler**, which always runs the highest-priority task that is ready, interrupting a lower one if needed. Three tasks: H (high), M (medium) and L (low). H and L share a lock; M does not use it.

1. L runs and takes the lock.
2. H arrives. It preempts L and runs, then needs the lock. L holds it, so H **blocks**: it waits.
3. That wait should be short: L only has to finish its critical section and release. But now M arrives. M outranks L, so M preempts L.
4. L cannot run, so it cannot release the lock, so H keeps waiting. H is now waiting for **M**, a lower-priority task that has nothing to do with the lock.

Worse, the delay is **unbounded**: it lasts as long as M runs, and any number of medium-priority tasks can keep L off the CPU.

**The fix: priority inheritance.** When H blocks on a lock that L holds, L temporarily **inherits** H's priority. Now M cannot preempt L. L finishes its critical section, releases the lock, and drops back to low priority. H takes the lock and runs at once; M runs after. H's wait is now just the length of L's critical section.

A second fix is the **priority ceiling**: each lock gets the priority of the highest task that ever uses it, and whoever holds the lock runs at that priority. Simple habits help too: keep critical sections short, and avoid sharing a lock between tasks of very different priority.

> Priority inversion is when a high-priority task waits on a lock held by a low-priority task, and a medium task preempts the low one, so the high task is stuck behind the medium one. Priority inheritance fixes it by running the lock holder at the waiter's priority until it releases.
