A **list** is an ordered collection of items, written with square brackets: `[10, "hi", 3.5]`. It is Python's everyday container: a shopping list, the lines of a file, the scores in a game.

```python
items = [10, "hi", 3.5, True]
print(items[0])      # 10
print(items[-1])     # True
print(len(items))    # 4

items[1] = "yo"      # change one slot
print(items)         # [10, 'yo', 3.5, True]
print(items[1:3])    # ['yo', 3.5]
```

**Think of a row of numbered slots.** Each slot holds one item, and the slots are numbered from **0**. `items[0]` is the first item, and negative indexes count from the end, so `items[-1]` is the last. `len(items)` tells you how many slots there are. Asking for a slot that does not exist, like `items[10]`, raises an `IndexError`.

Indexing and slicing work just like they do on strings, because both are **sequences**: ordered collections you can number. `items[1:3]` gives a **new** list holding slots 1 and 2, and `for x in items:` visits the items in order.

**The big difference from strings: lists are mutable.** "Mutable" means the object can be changed after it is made. A string refuses `s[0] = "x"` with a `TypeError`. A list happily accepts `items[1] = "yo"` and changes that slot in place. Lists can also grow and shrink; the next lesson covers the methods for that, such as `append` and `pop`.

**Lists can hold anything.** One list can mix numbers, strings and booleans, as above. That is allowed, but in real code a list usually holds items of one kind, such as all scores or all names, so every item can be treated the same way.

A list can even hold other lists. That is how you represent a grid:

```python
grid = [[1, 2], [3, 4]]
print(grid[1][0])    # 3   (row 1, then column 0)
```

Read `grid[1][0]` from left to right: `grid[1]` picks the inner list `[3, 4]`, then `[0]` picks its first item.

Strictly, each slot holds a **reference** to an object, an arrow to it, not the object itself. That is why two names, or two slots, can share one inner list, as the aliasing lesson showed.

> "A list is an ordered, mutable sequence: indexed from 0, negative indexes from the end, sliceable into new lists. Unlike strings you can change, add and remove items in place, and a list can hold any objects, including other lists."
