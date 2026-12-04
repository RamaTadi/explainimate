A **generator expression** looks like a list comprehension with round brackets instead of square ones. Instead of building the whole list now, it hands out **one item at a time**, only when asked.

Why care: it lets you process large amounts of data without storing it all, and "generator expression vs list comprehension?" is a classic question.

```python
sq_list = [n * n for n in range(5)]   # all five computed now
sq_gen  = (n * n for n in range(5))   # nothing computed yet

print(sq_list)        # [0, 1, 4, 9, 16]
print(sq_gen)         # <generator object ...>
print(next(sq_gen))   # 0
print(next(sq_gen))   # 1
print(sum(sq_gen))    # 29  (4 + 9 + 16, the rest)
print(list(sq_gen))   # []  used up
```

**What it builds.** The square brackets run the whole loop immediately and store every result in a list. The round brackets run nothing yet. They return a **generator**: a paused loop, like the ones `yield` creates. Each time something asks for the next item, with `next()`, a `for` loop, or a function like `sum`, it runs just far enough to produce one value, hands it out and pauses again. This is called **lazy** evaluation.

**Why it matters.** A list holds all its items in memory at once. A generator holds only its current position. `sum(n * n for n in range(1_000_000))` adds a million squares without ever building a million-item list. Generators also pair well with `any` and `all`: `any(x > 100 for x in nums)` stops at the first match without checking the rest.

**The catch: one pass only.** A generator remembers where it is and never rewinds. In the example, `sum` continued from where `next` stopped, and afterwards `list(sq_gen)` is empty. It also has no length and no indexing: `len(sq_gen)` and `sq_gen[0]` are errors.

**Which to choose.**
- Use a **generator expression** when you consume the items once, straight away: feeding `sum`, `max`, `any`, `"".join(...)` or a single `for` loop, especially with big data.
- Use a **list comprehension** when you need to keep the results: loop over them twice, index them, or take `len`.

> "A list comprehension builds the whole list immediately; a generator expression returns a lazy generator that produces one item per request. Generators save memory and suit a single pass like `sum(x*x for x in data)`, but they can't be indexed or reused once exhausted."
