**Concurrency** means making progress on several tasks over the same stretch of time, by switching between them. **Parallelism** means doing several tasks at the very same instant, which needs several workers. Think of one cook who chops vegetables while the water boils (concurrency) versus two cooks each making a dish (parallelism).

Why care: "Concurrency vs parallelism?" and "I/O-bound vs CPU-bound?" are standard questions, and the answers decide which Python tool makes a slow program faster.

```python
import time

def download(name):
    time.sleep(1)       # stands in for waiting on the network
    return name

start = time.time()
for name in ["a", "b", "c"]:
    download(name)
print(round(time.time() - start))   # 3: each wait happens after the last
```

**Two kinds of slow work.**

- **I/O-bound**: most of the time is spent *waiting* for input/output (I/O): a web response, a disk read, a database query. The processor sits idle. The program above is I/O-bound: three seconds of waiting, almost no computing.
- **CPU-bound**: most of the time is spent *computing*: resizing images, crunching numbers in a loop. The processor is busy the whole time.

**Which one helps.**

- I/O-bound work gains from **concurrency**. While task A waits for its response, the same worker can start task B and C. All three waits overlap, so the program above could finish in about one second, with one worker.
- CPU-bound work gains only from **parallelism**. There are no waits to fill, so switching between tasks just interleaves the same amount of computing. To finish sooner you need more **cores**: the parts of the processor that each run one stream of instructions at a time.

**How Python offers each** (later lessons): **threads** and **asyncio** give concurrency for I/O-bound work. For CPU-bound pure Python you use several **processes**, because a lock called the GIL lets only one thread run Python code at a time.

**Check before choosing.** Watch the processor while the slow part runs. Near 100% busy on one core: CPU-bound, so think processes. Mostly idle while it is slow: I/O-bound, so think threads or asyncio. Guessing wrong adds complexity and no speed.

> "Concurrency is dealing with many tasks at once by interleaving them; parallelism is running them at the same instant on several cores. I/O-bound work spends its time waiting and benefits from concurrency; CPU-bound work benefits only from parallelism."
