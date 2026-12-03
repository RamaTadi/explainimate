Every value in Python has a **type**: the kind of value it is. The type decides what the value looks like and what you can do with it. You can add two numbers, but you cannot add a number to a piece of text.

You can ask Python for a value's type with the built-in function `type()`:

```python
print(type(42))        # <class 'int'>
print(type(3.14))      # <class 'float'>
print(type("hi"))      # <class 'str'>
print(type(True))      # <class 'bool'>
```

The types you will use every day:

- **int** (integer): whole numbers like `42` or `-7`.
- **float**: numbers with a decimal point like `3.14`.
- **str** (string): text, written inside quotes, like `"hi"`.
- **bool** (Boolean): just two values, `True` and `False`.
- **list**: an ordered group of values you can change, `[1, 2, 3]`.
- **tuple**: an ordered group you cannot change, `(1, 2, 3)`.
- **dict** (dictionary): pairs of a key and a value, `{"name": "Asha"}`.
- **set**: a group of unique values with no order, `{1, 2, 3}`.
- **NoneType**: has one value, `None`, meaning "nothing here".

Each of these gets its own lesson later. For now, the point is that every value carries its type with it.

**Names do not have types; values do.** A variable is just a name, so the same name can refer to an int now and a str later:

```python
x = 5
print(type(x))   # <class 'int'>
x = "five"
print(type(x))   # <class 'str'>
```

To check a type inside a program, use `isinstance()`. It answers True or False:

```python
print(isinstance(42, int))     # True
print(isinstance("42", int))   # False
```

`"42"` in quotes is text, not a number, even though it looks like one. Mixing them up is one of the most common beginner bugs, which is why knowing the type matters.

> "Python's main built-in types are int, float, str, bool, list, tuple, dict, set and None. Every value knows its own type; you check it with `type()` or, in real code, `isinstance()`."
