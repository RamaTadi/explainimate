`any`, `all`, `sum`, `min` and `max` are built-in functions that walk over a list (or any collection) and **boil it down to one value**.

Why care: they replace whole loops with one clear word, and "what do `any` and `all` return on an empty list?" is a classic quick question.

```python
nums = [3, 8, 1]
sum(nums)        # 12
min(nums)        # 1
max(nums)        # 8

checks = [False, True, False]
any(checks)      # True   at least one is true
all(checks)      # False  not every one is true
```

**`any` and `all` as lamps.** Picture each item as a lamp, on (true) or off (false). `any` asks "is **at least one** lamp on?". `all` asks "is **every** lamp on?". Items don't have to be `True`/`False`: Python treats `0`, `""`, `None` and empty collections as false and most other values as true.

**They stop early.** `any` stops at the first item that is on, because the answer can no longer change. `all` stops at the first item that is off. On long lists this saves work.

**The empty-list case.** With no lamps at all:
- `any([])` is `False`: there is no lamp that is on.
- `all([])` is `True`: there is no lamp that is off, so nothing breaks the rule.

It feels odd at first, but it follows from the questions. `all` is only False when it finds a counterexample, and an empty list has none.

**`sum`, `min`, `max`.** `sum` adds the items, and `sum([])` is `0`. `min` and `max` return the smallest and largest item; `max(words, key=len)` compares by length instead, returning the longest word. On an empty list they have no answer, so they raise `ValueError`. Pass a fallback to avoid that: `max([], default=0)` returns 0.

**Rule of thumb.** Whenever a loop only exists to total, find the biggest, or check "is any/every item OK?", one of these five built-ins says it in one word.

> "`any` returns True if at least one item counts as true and `all` if every item does; both stop early. `any([])` is False and `all([])` is True because there is no counterexample. `sum([])` is 0, but `max([])` raises `ValueError` unless you pass `default=`."
