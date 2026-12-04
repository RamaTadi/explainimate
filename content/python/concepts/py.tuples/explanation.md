A **tuple** is an ordered sequence like a list, but **immutable**: once it is made, its slots can never be changed, added or removed. You write it with round brackets: `(3, 4)`.

```python
point = (3, 4)
print(point[0])       # 3
print(len(point))     # 2
point[0] = 9          # TypeError: 'tuple' object does not support item assignment
```

**What you can do.** Everything that only *reads*: index, slice, loop, `len`, `in`. What you cannot do is anything that *changes* the tuple: no item assignment, no `append`, no `remove`. To "change" a tuple you build a new one.

**The comma makes the tuple, not the brackets.** This is the classic beginner trap:

```python
a = (5)      # just the number 5 in brackets: an int
b = (5,)     # a one-item tuple: the trailing comma matters
c = 1, 2     # also a tuple, even with no brackets
empty = ()   # the empty tuple is the one exception: just brackets
```

Round brackets also group maths, as in `(2 + 3) * 4`, so `(5)` is read as grouping. The comma is what tells Python "this is a tuple".

**List or tuple: which one?** This comes up in almost every first interview.

- Use a **list** for a collection that grows and shrinks, usually of the same kind of thing: the jobs in a queue, the lines of a file.
- Use a **tuple** for a fixed group of values where each **position has a meaning**: a point `(x, y)`, a date `(year, month, day)`, two values returned from a function.

Immutability is also a promise. A function that receives a tuple cannot accidentally change your data. And because a tuple of numbers or strings can never change, it can be used as a dictionary key, such as `{(0, 0): "origin"}`, which a list never can. The hashability lesson explains why.

One subtle point: the tuple's slots are fixed, but if a slot holds a mutable object, such as a list, that list itself can still change. The tuple-immutability gotcha lesson covers it.

Tuples are slightly lighter than lists, but that is a side effect, not the reason to pick one.

> "A tuple is an immutable, ordered sequence: you can read, index and loop over it, but not change it. A single item needs a trailing comma, `(5,)`. Use lists for changing collections and tuples for fixed records; tuples of immutable items can be dict keys."
