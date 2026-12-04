`return` does two things: it **ends the function right away**, and it **hands one value back** to the line that called it.

Why care: "`print` vs `return`?" and "how do you return two values?" are classic first questions, and mixing up print and return causes confusing `None` errors.

**Returning two values.** Write them with a comma:

```python
def min_max(nums):
    return min(nums), max(nums)

r = min_max([4, 1, 9])
print(r)            # (1, 9)   one tuple

lo, hi = min_max([4, 1, 9])
print(lo, hi)       # 1 9
```

**Why it works.** A function always returns exactly **one** object. The comma in `return min(nums), max(nums)` builds a **tuple**, so the one object is `(1, 9)`. On the calling side, `lo, hi = …` **unpacks** that tuple: the first item goes to `lo`, the second to `hi`. The number of names must match the number of items, or you get a `ValueError`.

**`print` vs `return`.** `print` writes text on the screen for a person to read. `return` gives a value to the **code**, so it can be stored, compared or used in a calculation.

```python
def show_double(x):
    print(x * 2)        # shows 10, returns nothing

y = show_double(5) + 1
# TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'
```

`show_double` has no `return`, so it gives back `None`, and `None + 1` fails. The fix is `return x * 2`; then the caller decides whether to print.

**`return` stops the function.** Nothing after a `return` runs. That allows an **early return**: handle a special case first and leave.

```python
def sign(n):
    if n < 0:
        return "negative"   # leaves here for negatives
    return "not negative"
```

**Rule of thumb.** Functions that compute something should `return` it and let the caller print. That keeps them reusable and easy to test: `min_max([4, 1, 9]) == (1, 9)`. For more than two or three values, return something with names, such as a dict, so callers don't have to remember the order.

> "`return` ends the function and hands one value to the caller. `return a, b` returns one tuple that the caller can unpack with `x, y = f()`. `print` only shows text; a function that prints without returning gives back `None`."
