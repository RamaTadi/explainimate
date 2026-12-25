`itertools` is a standard module of small, ready-made tools for working with **streams of items**. Each tool takes iterables (anything you can loop over) and returns a lazy iterator: like a generator, it produces items one at a time, only when asked.

Why care: these tools replace fiddly loops with one clear call, and "how do you take the first n items of an infinite generator?" is a favourite question.

```python
from itertools import chain, islice, groupby, product, count

list(chain([1, 2], [3, 4, 5]))     # [1, 2, 3, 4, 5]
list(islice(count(), 5))           # [0, 1, 2, 3, 4]
[(k, len(list(g))) for k, g in groupby("aaabcc")]
                                   # [('a', 3), ('b', 1), ('c', 2)]
list(product("ab", [1, 2]))        # [('a', 1), ('a', 2), ('b', 1), ('b', 2)]
```

**`chain(a, b, ...)`** walks through `a`, then `b`, as if they were one sequence. No combined list is built, unlike `a + b`.

**`islice(it, n)`** takes the first `n` items and stops. You cannot slice a generator with `[:5]`; it has no positions, only "the next item". `count()` produces 0, 1, 2, ... forever, so `list(count())` would never finish, but `islice(count(), 5)` asks for exactly five items and stops.

**`groupby(it)`** walks the items and starts a new group **every time the value changes**. For each group it gives a key and the run of items. It only groups **consecutive** equal items: `groupby("aaba")` gives the groups a, b, a. To gather all equal items together, sort first. You can also pass `key=` to group by something computed, like a word's first letter.

**`product(a, b)`** pairs every item of `a` with every item of `b`, the same as two nested `for` loops. It is handy for trying every combination of settings.

**They are lazy.** Each tool returns an iterator, not a list, so nothing is computed until you loop over it or wrap it in `list()`. That is why they work on huge or endless streams, and why, like generators, each result can be looped over only once.

> "`itertools` gives lazy iterator tools: `chain` joins iterables, `islice` takes the first n items even from an infinite generator, `groupby` groups consecutive equal items so you usually sort first, and `product` gives every combination like nested loops."
