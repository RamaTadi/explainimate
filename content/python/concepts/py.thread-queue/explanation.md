`queue.Queue` is a line of items that many threads can use at the same time. Some threads **put** work into it, others **get** work out, and the queue does all the locking for them.

Why care: handing work between threads is where race conditions usually hide. The **producer-consumer pattern** with a queue is the standard, safe answer, and a common interview question.

```python
import queue, threading

jobs = queue.Queue()

def worker():
    while True:
        item = jobs.get()          # waits until an item is there
        if item is None:           # a "stop" signal
            break
        print('done', item * 10)

t = threading.Thread(target=worker)
t.start()
for n in [1, 2, 3]:
    jobs.put(n)                    # hand work over
jobs.put(None)
t.join()
# done 10
# done 20
# done 30
```

**The pattern.** A **producer** is a thread that creates work, for example reading file names. A **consumer** is a thread that does the work. The queue sits between them. It is **first in, first out**: items come out in the order they went in.

**Why it is safe.** Inside, the queue uses a lock, so `put` and `get` are each one safe step. Every item goes to exactly one consumer. Nothing is lost, and nothing is taken twice.

**Why not a plain list?** A consumer would write `if items: items.pop(0)`. That is a check and then an action. Two consumers can both see one item, and both try to take it, so the second one fails. You would also need a loop that keeps checking an empty list, wasting time.

**Waiting is built in.**
- `get()` on an empty queue **waits** until something arrives. The consumer sleeps and uses no processor time.
- `queue.Queue(maxsize=3)` holds at most 3 items. When it is full, `put()` waits. A fast producer is slowed down to the consumers' pace, so memory cannot pile up.

**Stopping.** Consumers wait forever on an empty queue, so tell them to stop. A common way is to put a special value such as `None`, one per consumer.

> "I connect producer and consumer threads with a `queue.Queue`. It locks internally, so each item goes to exactly one consumer; `get` waits when it is empty, and `maxsize` makes `put` wait when it is full."
