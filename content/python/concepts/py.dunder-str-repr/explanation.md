Python has **two** ways to turn an object into text. `__str__` is the friendly version for **readers**. `__repr__` is the exact version for **developers**, ideally looking like the code that would recreate the object.

Why care: without them your objects print as `<__main__.Point object at 0x7f…>`, which tells you nothing while debugging. "`__str__` vs `__repr__`?" is a very common question.

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

p = Point(1, 2)
print(p)        # (1, 2)
str(p)          # '(1, 2)'
repr(p)         # 'Point(1, 2)'
print([p, p])   # [Point(1, 2), Point(1, 2)]
```

Methods whose names start and end with two underscores are called **dunder** ("double underscore") methods. You don't call them yourself; Python calls them for you at the right moment.

**Who calls which.**
- `__str__`: `print(p)`, `str(p)`, and f-strings like `f"{p}"`.
- `__repr__`: typing `p` at the interactive `>>>` prompt (the **REPL**, the read-eval-print loop), `repr(p)`, `f"{p!r}"`, and objects shown **inside a list, tuple or dict**. That last one surprises people: `print([p, p])` uses `__repr__` for each item, because a container is showing you its parts exactly.

**The fallback.** If a class defines only `__repr__`, Python uses it for `str()` and `print()` too. The reverse is not true: with only `__str__`, the REPL and lists still show the unhelpful default. So when you write just one, **write `__repr__`**.

**What good output looks like.**
- `__repr__`: unambiguous, for debugging. A good habit is to make it look like a valid constructor call, `Point(1, 2)`, and to show values with `repr` too, so strings keep their quotes.
- `__str__`: short and readable, for end users and logs, such as `(1, 2)`.

Both must **return** a string; they should not print anything themselves.

> "`__str__` is the readable form used by `print` and `str()`; `__repr__` is the unambiguous developer form used by the REPL, `repr()` and containers, ideally looking like the constructor call. If only `__repr__` exists, `str()` falls back to it, so define `__repr__` first."
