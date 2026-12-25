The **`match` statement** compares one value against a list of **patterns**, top to bottom, and runs the block of the **first pattern that fits**. It is Python's answer to the "switch" statement of other languages, but it can also take a value apart while it checks it.

**As a switch.** Each `case` holds a pattern. A literal such as `"start"` matches only that exact value. `|` means "or", and `_` is the **wildcard**: it matches anything, so it works as the default at the end.

```python
match command:
    case "start":
        print("starting")
    case "stop" | "quit":
        print("stopping")
    case _:
        print("unknown command")
```

**Taking a value apart.** A pattern can describe a **shape**, such as a tuple of two items, and give names to its parts. When the pattern fits, those names are bound to the matching pieces, like unpacking:

```python
point = (0, 5)
match point:
    case (0, 0):
        print("origin")
    case (0, y):
        print(f"on the y-axis at {y}")   # runs: y is 5
    case (x, 0):
        print(f"on the x-axis at {x}")
    case (x, y):
        print(f"at {x}, {y}")
    case _:
        print("not a point")
```

**How it runs.** Python tries `(0, 0)`: the shape fits, but the first item is 0 and the second is 5, not 0, so it moves on. `(0, y)` needs a two-item sequence whose first item is 0; the second can be anything, and it is **captured** into the name `y`. That fits, so `y` becomes 5 and that block runs. As with `if`/`elif`, only the first fitting case runs, so put specific patterns before general ones. A three-item tuple fits none of the tuple patterns and falls through to `_`.

**The trap.** In a pattern, a **plain name always captures**; it never compares. `case RED:` does not check whether the value equals a variable called `RED`. It matches anything and rebinds `RED` to the value. Compare against literals like `"red"`, or dotted names like `Color.RED`, which Python does treat as values to compare.

**When to use it.** A short chain of `==` checks reads fine as `if`/`elif`. Reach for `match` when the **shape** of the data decides what to do: tuples of different forms, commands with arguments, nested data from a file.

> "`match` checks a value against case patterns top to bottom and runs the first that fits. Patterns can be literals, alternatives with `|`, the `_` wildcard, or shapes like `(0, y)` that capture parts into names. A bare name always captures, it never compares."
