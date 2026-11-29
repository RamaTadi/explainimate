A `for` loop doesn't count positions. It asks the object for an **iterator**, an object that hands out items one at a time. A **generator** is the easiest way to write your own iterator: a function that can pause and resume.

Generators let you process huge amounts of data, even endless streams, using almost no memory.

```python
def countdown(n):
    while n > 0:
        yield n        # hand out n, then pause here
        n -= 1

for x in countdown(3):
    print(x)           # 3, 2, 1
```

**How `for` works.** `for x in xs` first calls `iter(xs)` to get an iterator. Then it calls `next()` on that iterator again and again. When there are no items left, the iterator raises `StopIteration`, and the loop ends quietly.

- An **iterable** is anything you can loop over, like a list, string, dict or file. Each loop gets a fresh iterator.
- An **iterator** is a one-time cursor. Once it reaches the end, it stays empty, so looping over the same iterator twice gives nothing the second time.

**How generators work.** A function that contains `yield` is a generator function. Calling it runs none of the body yet. It returns a generator object, which is an iterator. Each `next()` runs the body until the next `yield`, hands out that value and **pauses**. The local variables and the current line are kept. The next `next()` continues right after the `yield`. When the function ends, the generator raises `StopIteration`.

**Why it matters.** `sum(x * x for x in range(100_000_000))` makes one square at a time, so memory stays tiny. With square brackets, a list comprehension would first build a list of 100 million numbers. Generators can also be chained into pipelines that handle one item at a time and stop early.

> "`for` calls `iter()`, then `next()` until `StopIteration`. A generator is an iterator whose function pauses at each `yield` and resumes on the next `next()`, so it produces values lazily, one at a time, but only once."
