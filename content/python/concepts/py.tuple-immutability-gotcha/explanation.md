A tuple cannot change, but the objects **inside** it can. "Immutable" means each slot of the tuple keeps pointing at the same object forever. If that object is a list, the list itself can still grow.

Why care: it is a classic trick question, and the `+=` version is one of the few places where Python raises an error **and** still makes the change.

```python
t = ([1], 2)
t[0].append(3)
print(t)          # ([1, 3], 2)   allowed!

t[0] = [9]        # TypeError: 'tuple' object does not support item assignment
```

**Why `append` is allowed.** The tuple holds two **references**: arrows to a list and to the number 2. `t[0].append(3)` follows the first arrow and changes the list. The tuple's arrows never move, so the tuple has not changed. `t[0] = [9]` is different: it tries to point slot 0 at a new object, and that is exactly what a tuple forbids.

**The `+=` surprise.**

```python
t = ([1, 3], 2)
t[0] += [4]       # TypeError: 'tuple' object does not support item assignment
print(t)          # ([1, 3, 4], 2)   …but the list changed anyway
```

`t[0] += [4]` runs in two steps:
1. Get the list in `t[0]` and run `+=` on it. For a list, `+=` **extends it in place**, so it now holds `[1, 3, 4]`.
2. Store the result back with `t[0] = …`. Storing into a tuple slot is forbidden, so this raises `TypeError`.

Step 1 already happened before step 2 failed. You get the error and the change.

**The fix.** When you mean "change the list inside", say so directly: `t[0].append(4)` or `t[0].extend([4])`. No assignment, no error. Better still, keep tuples for fixed records of unchangeable values.

**One more consequence.** A tuple that holds a list cannot be a dict key or set item: `hash(([1], 2))` fails, because a key must never change, and this one could.

> "A tuple's slots are fixed references, but the objects they point at can be mutable, so `t[0].append(x)` works. `t[0] += [x]` extends the list in place, then fails assigning back into the tuple, so you get a TypeError and the list is still changed."
