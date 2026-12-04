**Built-in functions** are functions that come with Python and are always available, with no `import`. Each one is a small ready-made machine: you give it a value, it gives back an answer.

Why care: they replace many hand-written loops, and interviewers expect you to reach for them, for example "what does `len()` do on a dict?"

```python
len("hello")            # 5   characters
len([3, 1, 2])          # 3   items
len({"a": 1, "b": 2})   # 2   keys
abs(-7)                 # 7   distance from zero
round(3.14159, 2)       # 3.14
sum([3, 1, 2])          # 6
any([False, True])      # True  at least one is true
all([False, True])      # False not every one is true
isinstance(5, int)      # True
```

**`len` counts whatever the object holds.** Characters for a string, items for a list or tuple, **keys** for a dict. Each type knows its own size, so `len` is instant and you never need a counting loop.

**`round(x, n)`** rounds to `n` digits after the point; with no `n` it returns a whole number. One surprise: an exact half rounds to the nearest **even** number, so `round(2.5)` is 2 and `round(3.5)` is 4.

**`sum`, `any`, `all`** each walk over a collection and boil it down to one value: a total, "is any true?", "are all true?". They get their own lesson next.

**`isinstance(value, type)` vs `type(value) == type`.** Both check what kind of value you have, but `isinstance` also says yes for specialised kinds of the type. A `bool` is a specialised kind of `int` in Python, so:

```python
isinstance(True, int)   # True
type(True) == int       # False  exact type only
```

That makes `isinstance` the normal choice: it accepts anything that behaves as the type you asked for. It can also check several types at once: `isinstance(x, (int, float))`.

**Rule of thumb.** Before writing a loop to count, total or check, ask whether a built-in already does it. The built-in is shorter, clearer and usually faster.

> "Built-ins like `len`, `abs`, `round`, `sum`, `any`, `all` and `isinstance` are always available. `len` counts items, keys for a dict. Prefer `isinstance(x, T)` over `type(x) == T`, because it also accepts specialised kinds (subtypes), like `bool` for `int`."
