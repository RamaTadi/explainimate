`map`, `filter` and `reduce` each take a **function** and a collection, and run the function over the items for you. Think of a conveyor belt: `map` changes every item, `filter` removes some, `reduce` squashes them all into one value.

Why care: "what do map and filter do?" and "map vs list comprehension?" are common first questions, and reading these calls is part of reading other people's Python.

```python
from functools import reduce

nums = [1, 2, 3, 4]

list(map(lambda x: x * 10, nums))          # [10, 20, 30, 40]
list(filter(lambda x: x % 2 == 0, nums))   # [2, 4]
reduce(lambda acc, x: acc + x, nums)       # 10
```

**map** calls the function once per item and yields each result, in order. The output has the same number of items as the input. Any one-argument function works: `map(str, nums)` gives `'1', '2', '3', '4'`.

**filter** calls the function once per item and keeps the item only when the answer is true. The items themselves are unchanged; only some get through.

**reduce** keeps a **running result**, often called the accumulator. It starts with the first item, then calls the function with (running result, next item) and stores the answer as the new running result: 1+2 → 3, 3+3 → 6, 6+4 → 10. You can pass a starting value as a third argument, `reduce(f, nums, 0)`, which also makes an empty list safe instead of a `TypeError`. `reduce` lives in the `functools` module; `map` and `filter` are built in.

**They are lazy.** `map` and `filter` don't build a list. They return an object that produces each value only when something asks for it, for example `list()`, a `for` loop or `sum()`. That saves memory, but such an object can be **used up only once**: a second `list(m)` on the same map object gives `[]`.

**What to use today.** For simple cases, a list comprehension (its own lesson) usually reads better: `[x * 10 for x in nums]` and `[x for x in nums if x % 2 == 0]`. For common folds, use the ready-made functions: `sum`, `max`, `min`, `any`, `all`. `map` is neat when you already have a named function: `map(str.strip, lines)`.

> "`map` applies a function to every item, `filter` keeps items where the function is true, and `reduce` folds items into one value with a running result. `map` and `filter` are lazy and single-use. In modern Python, comprehensions and built-ins like `sum` are usually clearer."
