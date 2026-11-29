An object is **immutable** if its value can never change after it is created. It is **mutable** if it can change in place.

This decides whether an alias can surprise you, what can be a dict key, and why some loops are slow.

| Immutable | Mutable |
|---|---|
| `int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None` | `list`, `dict`, `set`, `bytearray`, instances of your own classes |

```python
s = 'ab'; t = s
s += 'c'           # builds a new string
print(s, t)        # abc ab

x = [1]; y = x
x += [2]           # changes the list in place
print(x, y)        # [1, 2] [1, 2]
```

**Why it happens.** A string offers no way to change itself. So `+=`, `upper()` and `replace()` all return a new object, and only the name on the left is rebound. A list's methods change the list itself, so every name that refers to it sees the change.

Immutability is **shallow**. A tuple freezes its references, not the objects they point to:

```python
t = (1, [2, 3])
t[1].append(4)     # allowed: the list is mutable
print(t)           # (1, [2, 3, 4])
hash(t)            # TypeError: unhashable type: 'list'
```

A dict files each key under its hash once, when the key is inserted. If a key could change, its hash would change and the entry could never be found again. That is why only hashable values can be keys, and why a tuple is hashable only when all its items are.

**Rule of thumb:** use immutable types for keys, constants and data you share. Use mutable ones for data you build up. To build a string, collect the pieces in a list and call `''.join(parts)` once.

> "Immutable objects can't change after creation, so every change makes a new object. That makes them safe to share and hashable. Immutability is shallow, though: a tuple holding a list can still change."
