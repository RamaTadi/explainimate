**Livelock** and **starvation** are two ways for threads to get nowhere without a deadlock. In a deadlock, threads sit blocked in a cycle and nothing moves. In these two, things do move.

Why care: "Deadlock vs livelock vs starvation?" is a standard fresher question, and the fixes are different for each.

**Livelock: busy, but no progress.** Picture two people meeting in a narrow corridor. Both politely step aside, to the same side. Both step back, again together. They keep moving and reacting to each other, but neither ever passes.

Threads do this when they back off and retry on the same rhythm. For example, each thread grabs one lock, fails to get the second, politely releases the first, and tries again:

```python
while True:
    with first:
        if second.acquire(blocking=False):  # try, don't wait
            break                            # got both
    # failed: released first, retry at once
```

If two threads run this at exactly the same pace with opposite lock orders, they can keep colliding. Unlike a deadlock, the CPU is busy the whole time. The fix is to **break the symmetry**: wait a *random* short time before retrying (random back-off), so the threads fall out of step and one gets through. A fixed lock order also avoids it.

**Starvation: everyone else progresses, one never does.** A thread waits for a resource, but others always get it first. For example, high-priority threads keep arriving and winning a lock, or a stream of readers keeps a writer out. The program is working, just never on that thread's job. The fix is **fairness**:

- hand the resource out in arrival order (first come, first served), or
- use **aging**: raise a thread's priority the longer it waits, so it eventually wins.

Side by side:

| | Threads are | Progress | Typical fix |
|---|---|---|---|
| Deadlock | blocked in a cycle | none | lock ordering |
| Livelock | busy, reacting | none | random back-off |
| Starvation | one waiting, others running | for others only | fair queues, aging |

> In a deadlock, threads are blocked in a cycle and nothing moves. In a livelock, threads keep changing state in response to each other but none progresses; random back-off fixes it. In starvation, others progress while one thread never gets a turn; fairness or aging fixes it.
