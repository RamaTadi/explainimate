In asyncio, every task shares **one thread**, and a task gives that thread back only at an `await`. So a normal **blocking** call inside a coroutine, one that holds the thread while it waits, freezes **every** task, not just its own.

Why care: this is the most common asyncio bug. One `time.sleep` or one ordinary HTTP request in an async web server makes every user wait.

```python
import asyncio, time

async def tick():
    for _ in range(3):
        print('tick', round(time.perf_counter() - start, 1))
        await asyncio.sleep(0.5)

async def slow():
    time.sleep(2)                 # blocks the whole loop

async def main():
    await asyncio.gather(tick(), slow())

start = time.perf_counter()
asyncio.run(main())
# tick 0.0
# tick 2.0     <- should have been 0.5
# tick 2.5
```

**Why it freezes.** The event loop can switch tasks only when the running task reaches an `await`. `time.sleep(2)` never awaits. It holds the one thread for 2 seconds, so the loop cannot run `tick`, answer other requests, or do anything else.

**Hidden blocking calls.** Any normal function that waits or works for a long time does this:
- `time.sleep(...)`
- non-async network libraries, such as `requests.get(...)`
- big file reads, slow database drivers
- long loops of pure computing

**Fix 1: use the async version.** `await asyncio.sleep(2)` pauses only this task. Use async libraries for network and databases.

**Fix 2: move it to a thread.** If no async version exists, wrap the call:

```python
async def slow():
    await asyncio.to_thread(time.sleep, 2)   # runs in a helper thread
# tick 0.0, tick 0.5, tick 1.0
```

`asyncio.to_thread` runs the function in a separate thread. The coroutine **awaits** the result, so the loop stays free.

**Fix 3: heavy computing goes to processes.** A thread would still share the GIL. Use `loop.run_in_executor(ProcessPoolExecutor(), func, ...)` to run it in another process and await the result.

> "asyncio is cooperative: tasks switch only at `await`, so a blocking call like `time.sleep` or `requests.get` freezes every task. I use async libraries, wrap unavoidable blocking calls in `asyncio.to_thread`, and send CPU-heavy work to a process pool."
