Docstrings and type hints are notes you attach to a function so that people and tools know how to use it. Neither one changes what the function does.

Why care: "are type hints enforced?" is a common first question, and the expected answer is a clear **no**. Good docstrings and hints are also what reviewers look for in readable code.

```python
def double(x: int) -> int:
    """Return x multiplied by two."""
    return x * 2

double(4)      # 8
double("hi")   # 'hihi'   no error!
```

**Docstrings.** A **docstring** is a string written as the **first statement** inside a function, usually in triple quotes. Python stores it with the function, and `help(double)` prints it. Editors show it when you hover over a call. Say what the function does, what it returns and anything surprising, such as an error it raises. A comment (`# ...`) is different: comments are thrown away when the code runs, while a docstring is kept.

**Type hints.** `x: int` says "x is expected to be an int", and `-> int` says "this function returns an int". They are **annotations**: labels Python stores on the function and otherwise ignores.

**Not enforced at run time.** When `double("hi")` runs, Python does not look at the hints at all. It just runs `x * 2`, and since multiplying a string by 2 repeats it, you get `'hihi'` with no error. A hint is a promise written for readers, not a check.

**So who uses them?** Tools that read your code **before** it runs:
- **Editors** use hints for autocomplete and underline suspicious calls.
- **Type checkers** (separate programs, such as mypy) read the whole project and report mismatches, for example "argument 1 to double has type str, expected int". Teams often run one automatically on every change.

That gives you an early warning without slowing the program down. If you truly need a check while the program runs, write it yourself, for example `if not isinstance(x, int): raise TypeError(...)`.

**Rule of thumb.** Add a one-line docstring to every function others will call, and hint parameters and return values of anything shared. Hints make code easier to read and let tools catch whole classes of mistakes early.

> "A docstring is the first string in a function body; `help()` shows it. Type hints like `x: int -> int` document expected types, but Python ignores them at run time; editors and type checkers use them to catch mistakes before running."
