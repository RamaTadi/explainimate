A **semaphore** is a counter of permits with a waiting line. A thread must take a permit before it goes ahead, and gives it back when it is done.

Why care: "What is a semaphore? What do wait and signal do?" is a standard OS question, and semaphores are how you cap how many threads use something at once.

Suppose a program has only 3 database connections, and 5 threads want one:

```python
import threading

pool = threading.Semaphore(3)   # 3 permits

def use_db():
    pool.acquire()       # wait: take a permit, block if none left
    try:
        query()
    finally:
        pool.release()   # signal: give the permit back
```

Run 5 threads and at most 3 are ever inside `query()` at once.

The two operations, which the semaphore performs as single unbroken steps:

- **wait** (also called acquire, down or P): if the counter is above 0, subtract 1 and continue. If it is 0, the thread **blocks**: it sleeps in the waiting line.
- **signal** (also called release, up or V): add 1 to the counter. If a thread is waiting, wake one up so it can take that permit.

Watch the counter: T1, T2 and T3 each wait, and it goes 3, 2, 1, 0. T4 waits at 0 and sleeps. When T1 signals, the counter rises to 1, T4 wakes, takes the permit, and it is 0 again. The counter always says how many more threads may go ahead.

Two kinds:

- A **counting semaphore** starts at N and lets up to N threads in at once: a pool of connections, a limit of 10 downloads at a time.
- A **binary semaphore** only holds 0 or 1, so one thread goes at a time, like a lock. It is also used to **signal**: one thread waits until another signals "the data is ready".

One difference from a lock matters later: a semaphore has no owner. Any thread may signal it, not only the one that waited.

> A semaphore is a counter of permits plus a waiting line. wait decrements it and blocks at zero; signal increments it and wakes a waiter. A counting semaphore admits up to N threads; a binary one admits one, or signals between threads.
