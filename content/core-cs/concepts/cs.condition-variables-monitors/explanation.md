A **condition variable** lets a thread sleep until something about shared data becomes true, such as "the list has an item". Another thread wakes it when it changes that data.

Why care: without it, a thread must check the data over and over in a loop. That is called **busy-waiting**, and it wastes a CPU core. "Why must `wait()` sit inside a `while` loop?" is a classic interview follow-up.

A condition variable always works together with a lock (a mutex). In Python, `threading.Condition` contains both:

```python
from threading import Condition

cv = Condition()
items = []

def consumer():
    with cv:                  # take the lock
        while not items:      # check the condition
            cv.wait()         # release the lock and sleep
        return items.pop()

def producer(x):
    with cv:
        items.append(x)
        cv.notify()           # wake one waiting thread
```

How it works:

1. The consumer takes the lock and finds `items` empty.
2. `wait()` **releases the lock and goes to sleep in one step**. Because the two happen together, the producer cannot slip a notify in between and have it missed. A sleeping thread uses no CPU.
3. The producer takes the now-free lock, appends, and calls `notify()`.
4. The woken consumer cannot run yet. `wait()` returns only after it **re-takes the lock**.

Why the `while` and not an `if`: between the notify and the moment the consumer gets the lock back, another consumer may grab the item first. Some systems also wake a waiter with no notify at all, a **spurious wakeup**. Waking up only means "something changed, look again". The loop checks again and goes back to sleep if the condition is still false. With an `if`, the consumer would call `pop()` on an empty list and crash.

A **monitor** packages this pattern into one object. It holds the shared data, one lock, and its condition variables. Every method runs while holding the lock, so callers never handle the lock themselves. Java builds a monitor into every object (`synchronized`, `wait`, `notify`). In Python you build one: a class with a `Condition` inside.

> A condition variable lets a thread sleep until shared data changes. `wait()` atomically releases the lock and sleeps; `notify()` wakes a waiter, which re-takes the lock and re-checks the condition in a `while` loop. A monitor bundles data, lock and conditions.
