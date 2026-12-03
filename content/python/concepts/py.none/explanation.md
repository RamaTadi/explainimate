`None` is Python's way of saying **"no value here"**. It is a real value you can store in a variable, but it means "nothing yet" or "nothing to report".

```python
result = None          # no result yet
print(result)          # None
print(type(result))    # <class 'NoneType'>
```

`None` is the only value of its type, `NoneType`. There is exactly one `None` object in a running program, and every `None` you write refers to that same one.

**Where you meet it.** You set it yourself as a placeholder ("we don't know the answer yet"). And a function that finishes without giving back a value hands back `None` automatically. For example, `print()` shows text on the screen but gives back `None`:

```python
x = print("hi")    # shows: hi
print(x)           # None
```

**None is not 0 and not empty text.** All three can look like "nothing", but they mean different things:

- `0` is a number: you counted and got zero.
- `""` (the empty string) is text with no characters in it.
- `None` means there is no value at all.

```python
print(None == 0)    # False
print(None == "")   # False
print(0 == "")      # False
```

Mixing them up causes real bugs. If a score is `None`, the player has not played yet. If it is `0`, they played and scored nothing.

**How to check for it: use `is`.** The `is` operator asks "are these the very same object?". Because there is only one `None`, the clean and recommended check is:

```python
if result is None:
    print("no result yet")
```

You will also see `is not None`. Prefer `is None` over `== None`: it says exactly what you mean and cannot be fooled by objects that define their own idea of "equal".

> "`None` is the single value of `NoneType` and means 'no value'. It is not 0 and not an empty string. Functions without a `return` give back `None`, and you test for it with `x is None`."
