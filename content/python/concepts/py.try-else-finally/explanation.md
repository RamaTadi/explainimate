A `try` statement can have two more parts. **`else`** runs only if the `try` block raised **no** exception. **`finally`** runs **always**, whatever happened, even if the function is leaving through `return`.

Why care: "what is `finally` for?" and "does `finally` run after `return`?" are common interview questions, and `finally` is how you guarantee cleanup.

```python
def load(text):
    try:
        n = int(text)
    except ValueError:
        print("bad input")
        return None
    else:
        print("ok")
        return n
    finally:
        print("cleanup")

load("5")     # prints: ok, cleanup        returns 5
load("x")     # prints: bad input, cleanup  returns None
load(None)    # prints: cleanup, then a TypeError stops the program
```

**The three paths.**
- **Success** (`"5"`): `try` finishes, `except` is skipped, `else` runs, then `finally`.
- **Handled error** (`"x"`): `int` raises `ValueError`, the matching `except` runs, `else` is skipped, then `finally`.
- **Unhandled error** (`None`): `int(None)` raises a `TypeError`, which no branch matches. `finally` still runs, and then the error keeps going up and stops the program.

**finally and return.** Both `return` lines sit before `finally`, yet "cleanup" is still printed. When a function returns from inside a `try` statement, the return value is ready, but Python runs `finally` **before** the function actually hands it back.

**Why have else at all?** You could put `print("ok")` at the end of the `try` block. But then an error raised by that extra code would be caught by the `except` as if it were the error you meant to handle. `else` keeps the `try` block small: only the risky line is watched, and the success code runs outside it.

**What finally is for: cleanup.** Closing a file, releasing a connection or a lock: things that must happen whether the work succeeded or not.

> "`else` runs only when the `try` block raised nothing; `finally` runs on every path, including after `return` and after an unhandled error, so it is where cleanup goes."
