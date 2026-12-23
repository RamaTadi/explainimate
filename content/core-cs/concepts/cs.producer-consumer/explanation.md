The **producer-consumer problem**: producer threads put items into a shared buffer and consumer threads take them out. The buffer has a fixed size, so it is called a **bounded buffer**. A producer must wait when it is full, and a consumer must wait when it is empty.

Why care: it is the shape of every job queue, logging pipeline and download-then-process program, and "solve it with semaphores" is a standard interview question.

The classic solution uses two counting semaphores and one mutex (lock):

```python
from threading import Semaphore, Lock

buf = []
empty = Semaphore(3)   # free slots, starts at the size
full = Semaphore(0)    # filled slots, starts at 0
mutex = Lock()         # guards buf itself

def producer(x):
    empty.acquire()    # wait for a free slot
    with mutex:
        buf.append(x)
    full.release()     # one more item

def consumer():
    full.acquire()     # wait for an item
    with mutex:
        x = buf.pop(0)
    empty.release()    # one more free slot
    return x
```

How it works: `acquire()` lowers a semaphore's count, and sleeps if the count is already 0. `release()` raises it and wakes a sleeper.

- When the buffer is full, `empty` is 0, so a producer's `empty.acquire()` **sleeps** until a consumer releases a slot.
- When the buffer is empty, `full` is 0, so a consumer sleeps until a producer adds an item.
- Between operations, `empty + full` always equals the buffer size.

The semaphores only count. The **mutex** stops two threads from changing the list at the same moment.

The trap is order. If a producer takes the mutex first and then sleeps on a full buffer, it still holds the mutex. The consumer needs that mutex to free a slot, so both wait forever: a **deadlock**. Always wait on the counting semaphore first and take the mutex second.

The same problem can be solved with one lock and two condition variables ("not full", "not empty"). In real Python code, `queue.Queue(maxsize=3)` already does all of this: `put()` blocks when full and `get()` blocks when empty.

> Producers and consumers share a bounded buffer. `empty` (starts at N) blocks producers when it is full, `full` (starts at 0) blocks consumers when it is empty, and a mutex, taken after the semaphore, guards the buffer.
