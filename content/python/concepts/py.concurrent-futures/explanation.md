`concurrent.futures` gives you a **pool** of ready-made workers. You hand it tasks, and for each task it gives you back a **future**: a placeholder that will hold the result when the task is done.

Why care: it is the simplest way to run many tasks at once in Python, and "what is a thread pool, and what is a future?" is a common interview question.

```python
from concurrent.futures import ThreadPoolExecutor
import time

def fetch(n):
    time.sleep(1)              # pretend to wait for a network reply
    return n * 10

with ThreadPoolExecutor(max_workers=3) as pool:
    future = pool.submit(fetch, 1)     # returns at once
    print(future.done())               # False: still running
    print(future.result())             # waits, then 10
    print(list(pool.map(fetch, [1, 2, 3, 4])))
# False
# 10
# [10, 20, 30, 40]
```

**The pool.** An **executor** is the object that owns the workers. `ThreadPoolExecutor(max_workers=3)` starts up to three worker threads and **reuses** them for every task, so you never create or join threads yourself.

**Submit and the line.** `pool.submit(fetch, 1)` puts the task in a line of waiting tasks and returns **immediately**. A free worker takes the task from the front of the line and runs it. With four tasks and three workers, the fourth waits until a worker is free.

**The future.** The object `submit` returns is a **future**. At first it is empty. When a worker finishes, it puts the return value inside.
- `future.done()` tells you whether it is finished yet.
- `future.result()` **waits** until the value is there, then returns it.
- If the task raised an error, `result()` raises that same error in your code, so failures are not silently lost.

`pool.map(fetch, items)` is the short form: it submits every item and gives back the results **in the order of the inputs**.

**Threads or processes?** `ProcessPoolExecutor` has exactly the same methods, but its workers are processes, each with its own GIL. Use it for CPU-heavy work (work that keeps the processor busy computing). Use `ThreadPoolExecutor` for work that mostly waits on network or disk. Switching is a one-word change.

The `with` block waits for all tasks to finish and then shuts the pool down.

> "An executor keeps a pool of reusable workers. `submit` queues a task and returns a future, a placeholder whose `result()` waits for the value or re-raises the error. I use threads for waiting work and `ProcessPoolExecutor` for CPU-heavy work."
