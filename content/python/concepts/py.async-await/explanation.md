`async def` makes a function that can **pause** while it waits. `await` is where it pauses. `asyncio.gather` runs several such functions **together**, so their waiting overlaps.

Why care: the difference between awaiting one by one and gathering is the whole point of asyncio. "What does `await` do?" and "async vs threads?" come up in interviews.

```python
import asyncio

async def fetch(name, seconds):
    await asyncio.sleep(seconds)   # pretend to wait for a network reply
    return f'{name} done'

async def one_by_one():
    a = await fetch('a', 2)
    b = await fetch('b', 1)
    return [a, b]                  # about 3 seconds

async def together():
    return await asyncio.gather(fetch('a', 2), fetch('b', 1))   # about 2 seconds

print(asyncio.run(one_by_one()))   # ['a done', 'b done']
print(asyncio.run(together()))     # ['a done', 'b done']
```

**Calling does not run it.** `fetch('a', 2)` does not sleep or return a string. It returns a **coroutine**: a paused function call, waiting to be started. Nothing happens until something awaits it or schedules it.

**What `await` does.** `await x` runs `x` and **pauses the current function** until `x` has a result. While it is paused, the event loop is free to run other tasks. Then `await` hands back the result.

**One by one adds up.** In `one_by_one`, the second line starts only after the first `await` is finished. `b` does not even begin until `a` is done, so the waits add: 2 + 1 = **3 seconds**.

**`gather` overlaps the waits.** `asyncio.gather(...)` turns each coroutine into a task and starts them all at once. While `a` waits, `b` waits too. The total is about the **longest** wait: 2 seconds. `gather` returns the results **in the order you passed them**, even though `b` finished first.

**Async vs threads.** Everything still runs on **one thread**. A task gives up control only at an `await`, so code between two awaits is never interrupted. That makes async light and predictable for lots of waiting, such as network calls. It gives no speed-up for heavy computing.

> "Calling an async function gives a coroutine; `await` runs it and pauses until the result is ready. Awaiting one by one adds the waits; `asyncio.gather` runs them together, so the total is about the longest one, with results in argument order."
