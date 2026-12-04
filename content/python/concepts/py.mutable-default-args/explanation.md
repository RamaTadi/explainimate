A **default argument** is the value a parameter gets when the caller does not pass one. Python creates that default **once**, when the `def` line runs. It does not create a fresh one on each call.

For an immutable default such as a number, you never notice. For a **mutable** default, such as an empty list, it causes a classic bug.

```python
def add_item(x=[]):
    x.append(1)
    return x

print(add_item())   # [1]
print(add_item())   # [1, 1]   <- not [1]!
```

**Why it happens.** When Python runs `def add_item(x=[])`, it evaluates `[]` right then, builds one list object and stores it on the function. Every call that does not pass `x` receives that same stored list. The first call appends to it, and the second call finds it already holding `1`, so the list keeps growing across calls.

This follows from the idea that names point to objects: the parameter `x` is just a name, and on each call it is attached to the one stored list.

**The fix** is to use `None` as the default, a placeholder meaning "nothing was passed". `None` is immutable, so sharing it is harmless. Then build the fresh list inside the function body, which runs on every call:

```python
def add_item(x=None):
    if x is None:
        x = []
    x.append(1)
    return x

print(add_item())   # [1]
print(add_item())   # [1]
```

**Rule of thumb:** never use a list, dict or set as a default value. Use `None` and create the object inside the function.

> "Default argument values are evaluated once, when the function is defined. A mutable default like `[]` is shared across calls, so use `None` as a sentinel and create the list inside the function."
