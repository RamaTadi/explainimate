**Unpacking** assigns the items of a sequence to several names in one line: the first item to the first name, the second to the second, and so on.

```python
x, y = (3, 4)         # x is 3, y is 4
name, score = ["Ada", 90]

a, b = 1, 2
a, b = b, a           # swap: a is 2, b is 1
```

**How it works.** Python looks at the right side first and gets a sequence, here the tuple `(3, 4)`. Then it hands out its items to the names on the left **by position**. Any sequence works on the right: a tuple, a list, a string, a `range`.

The counts must match. `p, q = [1, 2, 3]` raises `ValueError: too many values to unpack`, and too few values is an error as well. That is useful: a record with an unexpected shape fails loudly instead of quietly losing an item.

**Swapping without a temporary variable.** A favourite fresher question. In many languages you need a third variable: `temp = a; a = b; b = temp`. In Python, `a, b = b, a` is enough. Why is it safe? The **whole right side is evaluated first**: `b, a` builds a new tuple `(2, 1)` from the *current* values. Only then are the names on the left rebound to its items. So neither value is overwritten before it is read.

**Catch the rest with a star.** One name on the left may have a `*` in front. It collects **every leftover item into a list**:

```python
first, *rest = [1, 2, 3, 4]        # first is 1, rest is [2, 3, 4]
head, *middle, last = [1, 2, 3, 4, 5]
# head is 1, middle is [2, 3, 4], last is 5
```

The starred name always gets a list, even an empty one: `a, *b = [1]` makes `b` equal to `[]`. Only one star is allowed per assignment, because with two Python could not know how to split the leftovers.

**Unpacking in loops.** It also works in a `for` loop header, which is how you take apart pairs:

```python
for name, score in [("Ada", 90), ("Bo", 75)]:
    print(name, score)
```

That is exactly what `for i, item in enumerate(...)` was doing.

> "Unpacking assigns a sequence's items to names by position; the counts must match or you get a ValueError. `a, b = b, a` swaps safely because the right side is built first. A starred name like `*rest` collects the leftover items into a list."
