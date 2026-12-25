A deadlock, where threads wait for each other in a cycle forever, can only happen when **four conditions** are all true at the same time. They are called the **Coffman conditions**.

Why care: "What are the four necessary conditions for deadlock?" is asked in almost every operating-systems interview. Each condition also points to a cure.

Take the classic case: thread T1 holds lock A and waits for lock B, while T2 holds B and waits for A.

1. **Mutual exclusion.** A resource can have only one owner at a time. Lock A belongs to T1 alone.
2. **Hold and wait.** A thread keeps what it already holds while it waits for more. T1 keeps A while waiting for B.
3. **No preemption.** Nothing can be taken away from its owner; only the owner can release it. Nobody can force T1 to give up A. (Preemption means taking a resource away by force.)
4. **Circular wait.** The waiting forms a cycle: T1 waits for T2, which waits for T1.

All four are **necessary**: if even one is false, deadlock is impossible. So each one gives a cure:

- **Break mutual exclusion:** make the resource shareable. Data that is only read needs no lock. This is often impossible, because many resources truly need one owner.
- **Break hold and wait:** take all the locks you need at once, or none, and wait while holding nothing.
- **Break no preemption:** let a thread give up. Try for the next lock with a timeout; if it fails, release what you hold and retry later.
- **Break circular wait:** give every lock a place in one **global order** and always acquire them in that order, such as A before B. A thread can then only wait for a lock "later" than all the ones it holds, so the waiting can never loop back into a cycle.

In practice, a fixed lock order is the most common cure because it is simple and costs nothing at run time. Timeouts with back-off come second, and they must be used with care, since threads that keep backing off in step can still make no progress.

> Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait, all at once. Break any one and it cannot happen; the usual fix is a global lock order, which breaks circular wait.
