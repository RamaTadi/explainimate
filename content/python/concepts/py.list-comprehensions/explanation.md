A **list comprehension** builds a new list from another collection in one line: "take each item, optionally keep only some, transform them, collect the results".

Why care: comprehensions are everywhere in real Python code, and "what is a list comprehension, and how does it compare to a `for` loop?" is a standard first question.

```python
nums = [1, 2, 3, 4, 5]

# the loop way
squares = []
for n in nums:
    if n % 2 == 1:
        squares.append(n * n)

# the comprehension way: same result
squares = [n * n for n in nums if n % 2 == 1]
print(squares)   # [1, 9, 25]
```

**Reading one.** A comprehension has three parts inside square brackets:
- `n * n`, the **expression**: what to put in the new list for each item.
- `for n in nums`: the loop, exactly as in a `for` statement.
- `if n % 2 == 1`: an optional **filter**. Items that fail it are skipped.

Read it in this order: "for each `n` in `nums`, if `n` is odd, keep `n * n`". The expression is written first because it describes what the result holds, but it runs last for each item.

**What happens.** Python creates a new empty list, walks over `nums`, tests each item against the filter, evaluates the expression for the ones that pass and appends the result. It is the loop above with the bookkeeping (the empty list and `append`) done for you. The original list is not changed.

Without a filter, every item is kept: `[n * n for n in nums]` gives `[1, 4, 9, 16, 25]`. The expression can be anything that produces a value: `[w.upper() for w in words]`, `[len(w) for w in words]`.

**Comprehension or loop?** Use a comprehension when you are building a list and the logic fits comfortably on one line. Use a regular loop when the work is long, needs several steps, or exists for its side effects such as printing or saving files. A comprehension that nobody can read in one pass should be a loop.

> "A list comprehension, `[expr for x in items if cond]`, builds a new list: it loops over the items, keeps those passing the optional condition, and collects the expression's value for each. It replaces the empty-list-plus-append loop when the logic is short; long or side-effect logic stays a loop."
