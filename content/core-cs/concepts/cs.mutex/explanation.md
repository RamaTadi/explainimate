A **mutex** (short for *mutual exclusion*) is a lock that only one thread can hold at a time. A thread **acquires** the lock before entering a critical section, the code that touches shared data, and **releases** it when it leaves.

Why care: "What is a mutex?" is one of the most common concurrency questions, and the mutex is the standard fix for a race condition.

```python
import threading

lock = threading.Lock()
count = 0

def work():
    global count
    for _ in range(1_000_000):
        with lock:          # acquire; released when the block ends
            count += 1      # critical section

# with 2 threads running work(), this always prints 2000000
```

How it works:

1. Thread T1 calls acquire. The lock is free, so T1 takes it and enters.
2. T2 calls acquire while T1 holds it. T2 is **blocked**: it waits, usually asleep, without using the CPU.
3. T1 releases the lock. A waiting thread, T2, now gets it and enters.

So the read, add and write of `count` always run as one unbroken unit, and no update is lost.

A mutex has an **owner**: the thread that locked it is the one that unlocks it. That matters when things go wrong. Suppose a thread acquires the lock by hand and an error is raised before it releases:

```python
lock.acquire()
count += 1
risky()          # raises an error
lock.release()   # never runs
```

The lock stays held forever, and every other thread that needs it waits forever. The program hangs with no error message. The fix is to let the language release it for you: `with lock:` releases the lock when the block ends, even if an error is raised.

Keep critical sections short. Every thread that needs the lock waits for as long as it is held.

> A mutex is a lock that one thread holds at a time: acquire before the critical section, release after, and others block until it is free. If the holder never releases it, everyone waiting hangs, so release it automatically with `with lock:` or try/finally.
