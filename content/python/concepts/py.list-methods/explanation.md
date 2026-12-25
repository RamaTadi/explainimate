Lists change **in place** through methods. Five cover almost everything: two add items, one inserts, two take items away.

```python
a = [1, 2]
a.append(3)          # [1, 2, 3]          add ONE item at the end
a.extend([4, 5])     # [1, 2, 3, 4, 5]    add EACH item of another list
a.insert(0, 0)       # [0, 1, 2, 3, 4, 5] put 0 at index 0
a.remove(3)          # [0, 1, 2, 4, 5]    delete the first 3 (by value)
x = a.pop()          # x is 5; a is [0, 1, 2, 4]
```

**`append` vs `extend`.** This is the most asked question. `append(x)` adds `x` as **one** item, whatever it is. So `[1, 2].append([3, 4])` gives `[1, 2, [3, 4]]`: three items, the last one a list. `extend(other)` takes **each item** of `other` and adds them one by one, giving `[1, 2, 3, 4]`.

**`insert(i, x)`** puts `x` at index `i`, and every item from there on **shifts one slot to the right** to make room.

**Removing: `remove` vs `pop` vs `del`.** Another favourite.

- `remove(x)` deletes by **value**: it searches for the first item equal to `x`. If there is none, it raises a `ValueError`.
- `pop(i)` deletes by **index** and **gives you the item back**. With no index it takes the last one.
- `del a[i]` is a statement, not a method. It deletes by index and returns nothing; `del a[1:3]` deletes a whole slice.

After a removal, the items behind the gap **shift left** to close it.

**Shifting has a cost.** Adding or removing at the **end** (`append`, `pop()`) touches one slot. Inserting or removing near the **front** (`insert(0, x)`, `pop(0)`) has to move every item behind it, so on a long list it is much slower. If you often add at the front, a `deque` is built for that.

**The `None` trap.** These methods change the list and return `None`, Python's "no value". So `a = a.append(4)` replaces your list with `None`. Call the method on its own line: `a.append(4)`. Only `pop` hands an item back.

> "`append` adds one item, `extend` adds each item of an iterable, `insert` puts an item at an index and shifts the rest. `remove` deletes by value, `pop` by index and returns the item, `del` by index or slice. They mutate the list and return None."
