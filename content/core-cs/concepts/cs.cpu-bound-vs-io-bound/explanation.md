A task is **CPU-bound** when it spends its time computing, and **I/O-bound** when it spends its time waiting for input/output (I/O): a disk, a network, a database.

Why care: the two need opposite fixes. Asked "how would you speed this up?", the first thing to work out is which kind of work it is.

```python
import time

def cpu_task():                 # CPU-bound: pure computing
    return sum(i * i for i in range(5_000_000))

def io_task():                  # I/O-bound: mostly waiting
    time.sleep(1)               # stands in for a network call

for f in (cpu_task, io_task):
    wall, cpu = time.perf_counter(), time.process_time()
    f()
    print(f.__name__, round(time.perf_counter() - wall, 2),
          round(time.process_time() - cpu, 2))
# cpu_task 0.23 0.23   (numbers vary by machine)
# io_task 1.0 0.0
```

`perf_counter` measures **wall-clock time** (time on a clock on the wall). `process_time` measures **CPU time** (time the CPU actually spent running this process). For `cpu_task` they are equal: it computed the whole time. For `io_task` the CPU time is about zero: it waited the whole time.

In terms of process states: a CPU-bound process is almost always **running** or ready, using its whole time slice. An I/O-bound process runs a short burst, then asks for data and sits in the **waiting** state until it arrives, then runs another short burst.

What helps each:

- **CPU-bound** (image resizing, compression, number crunching): a faster CPU, or splitting the work across several cores. More waiting-friendly tricks do nothing, because there is no waiting.
- **I/O-bound** (web requests, database queries, file copies): a faster CPU barely helps, because the CPU was idle most of the time anyway. What helps is **overlapping the waits**: while one task waits, run another, using threads or an event loop. Caching and fewer round trips help too.

This is also why operating systems like a mix: while an I/O-bound process waits, a CPU-bound one can use the core, so the CPU stays busy.

> CPU-bound work spends its time computing, so a faster CPU or more cores help. I/O-bound work spends its time waiting on disks or networks, so overlap the waits instead. Compare CPU time with wall-clock time to tell them apart.
