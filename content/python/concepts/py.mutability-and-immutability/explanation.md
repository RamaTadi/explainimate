Some Python objects can be changed after they are created, and some cannot. A **mutable** object can be changed in place. An **immutable** object can never be changed.

This matters because it decides what a line like `x += 1` or `items.append(1)` really does.

```python
nums = [1, 2]
nums.append(3)     # the same list, now [1, 2, 3]

s = "hi"
s += "!"           # a different string object
s[0] = "H"         # TypeError: a string cannot be changed
```

**Mutable types** include `list`, `dict` and `set`. They have methods that change the object itself: `append`, `pop`, item assignment. The object keeps its **identity**, the unique tag that `id()` returns, and every name attached to it sees the change.

**Immutable types** include `int`, `float`, `str`, `bool` and `tuple`. Their value is fixed when they are created. A line such as `s += "!"` cannot edit the string. Python builds a **new** string `"hi!"` and then moves the name `s` onto it. The old string is left untouched, and any other name attached to it still sees `"hi"`.

You can check this with `id()`: after `nums.append(3)` the identity is unchanged, and after `s += "!"` it is different.

**Rule of thumb:** if a type has methods that change it in place, it is mutable. If every "change" gives you back a new value, it is immutable.

One thing to remember: a tuple is immutable, but it holds references to other objects. If a tuple holds a list, the tuple itself never changes, yet you can still append to that list.

> "Mutable objects such as lists, dicts and sets change in place and keep their identity. Immutable objects such as ints, strings and tuples never change: an update builds a new object and rebinds the name."
