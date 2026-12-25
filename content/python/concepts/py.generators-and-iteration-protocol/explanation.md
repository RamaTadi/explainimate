A **generator** is a function that can **pause** and later **resume**. Instead of building a whole list of results at once, it hands out one value at a time, only when asked.

That lets you work through huge amounts of data, even an endless stream, using almost no memory.

```python
def countdown(n):
    while n > 0:
        yield n        # hand out n, then pause here
        n -= 1

g = countdown(3)
print(next(g))   # 3
print(next(g))   # 2
print(next(g))   # 1
```

A function that contains the word `yield` is a **generator function**. You already know that `return` ends a function for good. `yield` is different: it hands out a value and **pauses** the function, keeping everything it remembers.

**How it works.**

1. Calling `countdown(3)` does **not** run the body. It returns a **generator object**, which is an iterator (a one-time cursor, as in the previous lesson).
2. Each `next(g)` runs the body until the next `yield`, hands out that value and pauses. The local variables and the current line are kept.
3. The following `next(g)` resumes **right after** the `yield`, with `n` still holding its value.
4. When the function ends, the generator raises `StopIteration`, and a `for` loop stops.

A `for` loop does all of this for you: `for x in countdown(3):` calls `next()` until the generator is finished.

**Why it matters.** A list holds every item in memory at once. A generator holds only the current position:

```python
total = sum(x * x for x in range(100_000_000))   # one square at a time
```

The part in brackets is a **generator expression**, a one-line generator. Because values are made only when asked, generators can also be chained and can stop early.

Like any iterator, a generator is used up after one pass.

> "A generator function pauses at each `yield`, hands out a value and keeps its local state. Each `next()` resumes it where it stopped, so values are produced lazily, one at a time, using little memory, but only once."
