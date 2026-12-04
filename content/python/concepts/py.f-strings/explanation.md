An **f-string** is a string with an `f` in front whose `{ }` holes are filled with values when the line runs. It is the easiest way to put variables and results into text.

```python
name = "Ada"
price = 3.14159
print(f"Hi {name}, total {price:.2f}")   # Hi Ada, total 3.14
```

**How it works.** Python reads the string from left to right. Plain text is copied as it is. Each `{ }` hole holds an **expression**, any piece of code that produces a value. Python evaluates it, turns the result into text and drops it into the hole. So `{name}` becomes `Ada`, and `{n * 2}` or `{name.upper()}` work too.

**Format specs.** After a colon inside the hole you can say *how* the value should look. This little instruction is called a **format spec**:

```python
n = 42
print(f"{price:.2f}")     # 3.14       two digits after the point
print(f"{n:>6}")          # '    42'   right-aligned in 6 spaces
print(f"{1234567:,}")     # 1,234,567  thousands separators
print(f"{0.256:.1%}")     # 25.6%      as a percentage
```

The spec only changes how the value is shown. `price` itself still holds `3.14159`.

**Older ways you will meet.** Before f-strings, Python code used `"Hi %s" % name` (the percent operator) and `"Hi {}".format(name)` (the `format` method). All three print `Hi Ada`, and the format specs after the colon are the same for `format` and f-strings. Prefer f-strings in new code: the value sits right where it appears in the text, so it is easier to read and harder to get the order wrong.

To print a real brace, double it: `f"{{x}}"` prints `{x}`.

> "An f-string is a string literal with an `f` prefix; each `{expression}` is evaluated at runtime and inserted as text, and an optional format spec after a colon, such as `:.2f`, controls how it looks. It is the most readable of the three formatting styles."
