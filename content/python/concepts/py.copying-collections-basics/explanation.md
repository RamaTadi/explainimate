To get an independent list or dict, you must **ask for a copy**. Plain assignment never copies anything.

Why care: "I changed `b` and `a` changed too" is one of the most common beginner bugs, and "how do you copy a list?" is a classic first interview question.

```python
a = [1, 2, 3]
b = a            # same list, second name
c = a.copy()     # a new list with the same items

b.append(4)
print(a)         # [1, 2, 3, 4]   (b and a are one list)
print(c)         # [1, 2, 3]      (the copy is separate)
```

**Why it happens.** A name is a label stuck on an object. `b = a` sticks a second label on the **same** list; this is called an **alias**. `a.copy()` builds a **second list object** and fills it with the same items. Now there are two boxes, so changing one leaves the other alone.

**Ways to copy a list** (all three do the same job):

```python
a.copy()     # clearest
list(a)      # build a list from any iterable
a[:]         # a slice of everything
```

**Ways to copy a dict:**

```python
prices = {"tea": 2}
p2 = prices.copy()      # or dict(prices)
p2["coffee"] = 3
print(prices)           # {'tea': 2}   (unchanged)
```

**How to check.** `is` asks "same object?". After `b = a`, `a is b` is `True`. After `c = a.copy()`, `a is c` is `False`, while `a == c` is still `True` because the items match.

**One limit to know.** These copies are new on the **outside** only. If the list holds other lists, both copies point at the same inner lists. That is called a **shallow copy**, and it has its own lesson. For a flat list of numbers or strings, a shallow copy is all you need.

**Rule of thumb:** copy before you change a list or dict that someone else passed you, so their data stays as they left it.

> "Assignment never copies; `b = a` just adds a second name. To get an independent list use `a.copy()`, `list(a)` or `a[:]`; for a dict use `d.copy()` or `dict(d)`. These make a new outer container, so it's a shallow copy."
