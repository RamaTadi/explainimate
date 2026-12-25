**Type conversion** means making a new value of one type from a value of another type. You do it by calling the type's name like a function: `int()`, `float()`, `str()`, `bool()`.

```python
print(int("42") + 1)    # 43     text "42" -> whole number 42
print(float("3.5"))     # 3.5    text -> decimal number
print(str(42) + "!")    # 42!    number -> text
print(int(3.9))         # 3      float -> int
```

Conversion never changes the original value. `int("42")` builds a brand new integer; the string `"42"` is still there, unchanged.

**Why you need it.** Values of different types do not mix on their own. `"42" + 1` is an error, because one side is text and the other is a number. Text from the keyboard (`input()`) or from a file is always a string, so converting is an everyday job.

**Watch two behaviours:**

- `int()` on a float **cuts off** the decimal part; it does not round. `int(3.9)` is `3`, and `int(-3.9)` is `-3`. Use `round()` if you want rounding.
- `int()` on text only accepts text that looks like a whole number. Spaces around it are fine (`int(" 42 ")` is `42`), but `int("3.5")` and `int("abc")` fail.

**When conversion fails**, Python stops with a `ValueError`: an error meaning "right type, but a value I cannot use".

```python
int("abc")
# ValueError: invalid literal for int() with base 10: 'abc'
```

("Literal" here just means the text you gave; "base 10" means ordinary decimal digits.)

Your program does not have to crash. You can **catch** the error and react, using `try` and `except` (they get their own lesson later):

```python
text = "abc"
try:
    n = int(text)
except ValueError:
    print("Please type a number")
```

Python tries the conversion; if it raises a `ValueError`, the `except` block runs instead of the program stopping.

> "You convert with the type's constructor: `int()`, `float()`, `str()`. It returns a new value. `int()` truncates floats toward zero, and invalid text raises a `ValueError` that you can catch with try/except."
