`and` and `or` work from left to right and **stop as soon as the answer is known**. This is called **short-circuit evaluation**. And they do not return `True` or `False`: they return **one of the two values** you gave them.

```python
print(0 or 5)              # 5
print("Ada" or "guest")    # Ada
print(3 and 4)             # 4
print(0 and 4)             # 0
print(None and 1 / 0)      # None   (1 / 0 never runs)
```

**How `or` works.** `a or b` asks "is either one true?". If `a` is truthy, the answer is already yes, so Python returns `a` and never looks at `b`. Otherwise everything depends on `b`, so it returns `b`. "Truthy" means the value counts as true in an `if`, as the previous lesson showed: zero, `None` and empty values are falsy, everything else is truthy.

**How `and` works.** `a and b` asks "are both true?". If `a` is falsy, the answer is already no, so Python returns `a` and stops. Otherwise it returns `b`.

A one-line way to remember it: **`or` returns the first truthy value, `and` returns the first falsy value**; if there is none, each returns the last value.

**Why the returned value matters.** `or` gives a neat default:

```python
name = input_name or "guest"   # "guest" if input_name is "" or None
```

But watch out: `count or 10` replaces a real `0` with `10`, because `0` is falsy. Use `count if count is not None else 10` when zero is a valid value.

**Why the stopping matters.** The right side may never run. That makes guards safe:

```python
if x is not None and x > 3:
    ...
```

If `x` is `None`, the left side is false, `and` stops, and `x > 3`, which would raise an error, is never evaluated. The same holds for a function call on the right: it only runs when needed.

`not` is different: it always returns a real `True` or `False`.

> "`and`/`or` evaluate left to right and stop once the result is decided. `or` returns the first truthy operand and `and` the first falsy one, otherwise the last operand, so they return values, not just booleans. That enables defaults like `x or 'guest'` and guards like `x is not None and x > 3`."
