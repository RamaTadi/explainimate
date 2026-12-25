**asyncio** lets one thread juggle many tasks that spend most of their time **waiting**, for example for network replies. While one task waits, the thread runs another.

It is how Python servers handle thousands of connections without thousands of threads. "async vs threads" is a common interview topic.

```python
import asyncio

async def greet(name):
    print('hi', name)
    await asyncio.sleep(1)       # pause here; others may run
    print('bye', name)

async def main():
    ta = asyncio.create_task(greet('a'))
    tb = asyncio.create_task(greet('b'))
    await ta
    await tb                     # about 1 s total, not 2

asyncio.run(main())
```

**The pieces.**

- A **coroutine** is a function defined with `async def`. Calling it runs nothing yet. It returns a paused call that something must run.
- `await x` means "wait for `x` to finish; others may run meanwhile". Awaiting coroutines one after another runs them in sequence.
- `asyncio.create_task(...)` wraps a coroutine in a **Task** and schedules it, so it runs alongside the others. `asyncio.gather(...)` does this for several coroutines and returns their results in the order you passed them.
- The **event loop** keeps a list of ready tasks and a list of waiting ones. It runs each ready task until that task reaches an `await` on something not finished yet. Then it sleeps until a timer fires or network data arrives, wakes those tasks, and repeats.

**The catch: it is cooperative.** A task only gives up the thread at an `await`. A normal blocking call, like `time.sleep(1)` or a non-async HTTP library, never awaits, so the **whole loop freezes**. Use async versions of libraries. For blocking code you can't change, use `await asyncio.to_thread(func, ...)`. For heavy computing, use processes.

> "asyncio runs many tasks on one thread. A task runs until it awaits something not ready yet; then the event loop runs other tasks and sleeps until a timer or network data wakes one. It is cooperative, so one blocking call freezes everything."
