**Aliasing** means two names refer to the **same object**. Each name is an **alias**: another name for the same thing. With a mutable object such as a list, a change made through one name shows up through the other. This causes the classic beginner question: "Why did changing `b` change `a`?"

```python
a = [1, 2, 3]
b = a            # b is an alias: same list, second name
b.append(4)
print(a)         # [1, 2, 3, 4]
print(a is b)    # True
```

**Why it happens.** Assignment never copies. `b = a` attaches the name `b` to the list that `a` already refers to. There is only **one** list, so `b.append(4)` changes the list that `a` also sees. Nothing went wrong; the code said "give this list a second name", not "make another list".

Aliases appear in less obvious places too. Passing a list into a function gives the function another name for the same list, and putting one list into two places in a bigger structure shares it between them.

**Making a copy splits them.** When you want an independent list, ask for a new one:

```python
c = a.copy()     # also: list(a) or a[:]
c.append(5)
print(a)         # [1, 2, 3, 4]       unchanged
print(c)         # [1, 2, 3, 4, 5]
print(a is c)    # False
```

`a.copy()`, `list(a)` and the full slice `a[:]` all build a **new** list object holding the same items. Now each name has its own list, so changing one leaves the other alone.

**When aliasing does not matter.** Objects that cannot change, such as numbers, strings and tuples, are safe to share: no one can modify them, so an alias can never surprise you. The danger is only with **mutable** objects: lists, dicts and sets.

These copies are one level deep. If the list holds other lists, the inner lists are still shared; the shallow vs deep copy lesson covers that.

**Debugging habit.** When a value changes "by itself", look for a second name on the same object. `a is b` answers "same object?" directly.

> "`b = a` doesn't copy; it makes `b` an alias for the same object. For a mutable object like a list, changes through either name are visible through both. Use `a.copy()`, `list(a)` or `a[:]` to get an independent copy."
