**asyncio** (CPython 3.12) runs many I/O-bound jobs concurrently on **one thread** by switching between them only at `await` points.

**Coroutine object.** Calling an `async def` function runs nothing: it returns a *coroutine object* — a paused call with its own frame. Something has to drive it with `send()`, exactly like a generator. If nobody does, you get `RuntimeWarning: coroutine '…' was never awaited`.

**Task.** `asyncio.create_task(coro)` wraps the coroutine in a `Task` and schedules its first step on the loop. `await coro` runs a coroutine *inline* in the current task — sequentially. Concurrency comes from tasks. Keep a reference to each task: the loop holds only weak references.

**The event loop.** Each iteration: compute a timeout (0 if callbacks are ready, else time to the nearest timer), call `selector.select(timeout)` (epoll/kqueue) — the thread sleeps in the kernel —, move ready I/O callbacks and due timers into the **ready queue**, then run every callback that was queued.

**`await` yields.** Awaiting a pending `Future` does `yield self` up the coroutine chain into the Task, which registers a wake-up callback and returns to the loop. When the future gets a result, the task is rescheduled and resumes right after the `await`.

```python
async def main():
    t1 = asyncio.create_task(asyncio.sleep(1))
    t2 = asyncio.create_task(asyncio.sleep(1))
    await t1; await t2          # ≈ 1 s total, not 2
asyncio.run(main())
```

**Cooperative = fragile.** `time.sleep(1)`, `requests.get`, a sync DB driver or a CPU-heavy loop never reaches an `await`, so the loop freezes: no timers, no sockets, no other tasks. Debug mode (`asyncio.run(main(), debug=True)`) logs callbacks slower than 100 ms. Push blocking calls to a thread with `await asyncio.to_thread(f, *args)` (= `loop.run_in_executor(None, …)`); CPU-bound pure Python goes to a `ProcessPoolExecutor` because of the GIL.

**Many at once.** `asyncio.gather(*aws)` returns results in argument order, but on an error it does not cancel the others. `asyncio.TaskGroup` (3.11+) cancels the siblings and raises an `ExceptionGroup`.

> Interview sentence: *"A coroutine is a paused function; a task schedules it on the event loop, a single thread that runs ready callbacks and sleeps in `select` until I/O or a timer fires. `await` on a pending future hands control back to the loop, so it's cooperative — any blocking call freezes everything, which is why I use async libraries or `to_thread`, and TaskGroup to run tasks together."*
