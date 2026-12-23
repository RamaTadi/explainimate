A **thread pool** is a fixed group of worker threads, created once and reused. Tasks are put in a queue, and whenever a worker is free it takes the next task.

Why care: "why a pool, and how big?" is a common question, and sizing tests whether you understand CPU-bound vs I/O-bound work.

```python
from concurrent.futures import ThreadPoolExecutor
import time

def fetch(n):
    time.sleep(1)                  # stands in for a network call
    return n * n

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:   # 4 worker threads
    results = list(pool.map(fetch, range(8)))     # 8 tasks
print(results, round(time.perf_counter() - start), "s")
# [0, 1, 4, 9, 16, 25, 36, 49] 2 s
```

Eight tasks, four workers: the first four run together, the next four wait in the queue and run as workers free up. Two one-second rounds: about 2 seconds.

Why not start one new thread per task?

- **Creating threads costs time and memory.** A pool pays that once and reuses the threads.
- **Unlimited threads hurt.** A traffic spike that starts 10,000 threads uses lots of memory, and the CPU wastes time switching between them. A pool **caps** how many run at once; extra tasks simply wait in the queue.

**Sizing the pool** depends on what the tasks do:

- **CPU-bound** tasks (computing the whole time): about **one thread per CPU core**. A core runs one thread at a time, so extra threads only add switching.
- **I/O-bound** tasks (mostly waiting on networks or disks): **many more threads than cores**, because a waiting thread uses no CPU. A common rule of thumb is threads ≈ cores × (1 + wait time ÷ compute time). With 4 cores and tasks that wait 90 ms for every 10 ms of computing, that is about 4 × 10 = 40 threads.

Treat the formula as a starting point, then measure and adjust. Also respect limits elsewhere: 40 threads hitting a database that allows 10 connections just queue up there instead.

One Python detail: standard Python threads cannot run Python code on several cores at once, so for CPU-bound Python work use `ProcessPoolExecutor`, a pool of processes with the same interface.

> A thread pool reuses a fixed set of worker threads that take tasks from a queue, avoiding per-task thread creation and capping concurrency. Size it about one thread per core for CPU-bound work, and much larger for I/O-bound work, then measure.
