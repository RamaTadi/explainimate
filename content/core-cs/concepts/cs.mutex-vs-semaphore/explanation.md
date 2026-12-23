A **mutex** and a **semaphore** can both make a thread wait, but they answer different questions. A mutex asks "who is inside?" A semaphore asks "how many permits are left?"

Why care: "Mutex vs semaphore?" is one of the most asked fresher questions. The one-word answer is **ownership**.

**Mutex: a lock with an owner.** Its job is mutual exclusion: one thread at a time in a critical section. The thread that locks it is its owner, and only the owner should unlock it. Many lock types check this:

```python
import threading

m = threading.RLock()   # a lock that tracks its owner
m.acquire()             # main thread owns it
# another thread calling m.release() gets:
# RuntimeError: cannot release un-acquired lock
```

(Python's plain `Lock` does not check, so there the owner rule is one you follow yourself.)

**Semaphore: a counter with no owner.** wait takes a permit and blocks at zero; signal adds one. Any thread may signal, not only one that waited. That is exactly what makes it useful for **signalling** between threads:

```python
ready = threading.Semaphore(0)   # no permits yet

# consumer thread          # producer thread
ready.acquire()            # ... prepare data ...
use(data)                  ready.release()   # "data is ready"
```

The consumer waits at 0 and sleeps. The producer, a *different* thread, signals, and the consumer wakes. With a mutex that would be a bug; with a semaphore it is the design. A counting semaphore also limits access to N identical things, such as 3 database connections.

**Can a binary semaphore replace a mutex?** For keeping threads out of a critical section, yes: 0 or 1 lets one in at a time. But you lose the owner check. A buggy thread can signal it by mistake and let two threads in, and nothing complains. Owner-based features are lost too, such as a thread locking again a lock it already holds, or the fix for priority inversion.

Rule of thumb: protecting shared data, use a mutex. Counting resources or signalling an event, use a semaphore.

> A mutex is a lock for mutual exclusion with an owner: whoever locks it unlocks it. A semaphore is a permit counter with no owner, so any thread can signal it, which suits resource counting and signalling. A binary semaphore can act as a lock but loses the ownership checks.
