**The iteration protocol.** `for x in obj` calls `iter(obj)` once to get an **iterator**, then calls `next()` on it repeatedly; the iterator signals the end by raising `StopIteration`, which the loop catches.

- An **iterable** has `__iter__()` returning a *new* iterator (lists, dicts, strings, `range`, files…). You can loop over it many times.
- An **iterator** has `__next__()` (next item or `StopIteration`) and `__iter__()` returning itself. It is a **one-shot cursor**: once exhausted it stays exhausted.

```python
it = iter([1, 2, 3])
list(it)   # [1, 2, 3]
list(it)   # []  — exhausted
```

**Generators.** A function containing `yield` is a generator function. Calling it runs **none** of the body; it returns a generator object (an iterator) with its own frame. Each `next()` resumes the frame until the next `yield`, hands out the value, and **suspends** — locals and position preserved. Falling off the end (or `return`) raises `StopIteration`; a returned value travels as `StopIteration.value`.

Since Python 3.7 (**PEP 479**), a `StopIteration` that escapes a generator body is converted to `RuntimeError`, so bugs don't masquerade as normal termination.

**Why it matters: laziness.** `sum(x*x for x in range(10**8))` uses O(1) extra memory; the list-comprehension version builds a multi-gigabyte list first. Chained generators form pull-based pipelines that process one item at a time and can stop early.

**Two-way generators.** `yield` is an expression: `gen.send(v)` resumes the generator with `v` as the yield's value (prime with `next()` first). `yield from sub` delegates `next`/`send`/`throw` to a sub-generator and evaluates to its return value. These were the basis of asyncio's first coroutines, which became `async`/`await`.

> Interview sentence: *"`for` uses `iter()` then `next()` until `StopIteration`. A generator is an iterator whose frame pauses at `yield` and resumes on `next()`, so it computes values lazily in O(1) memory — but it's one-shot."*
