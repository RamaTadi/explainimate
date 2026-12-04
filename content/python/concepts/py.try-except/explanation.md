`try` / `except` lets your program **handle** an exception instead of crashing. You put the risky lines inside `try`, and say what to do if a particular error happens in `except`.

Why care: "how would you handle a division by zero or bad input?" is a classic first question, and so is "why not use a bare `except:`?"

```python
try:
    n = int("abc")
    print("got", n)
except ZeroDivisionError:
    print("divide by zero")
except ValueError as e:
    print("bad number:", e)
print("program continues")
```

Output:

```text
bad number: invalid literal for int() with base 10: 'abc'
program continues
```

**What happens, step by step.**
1. Python runs the `try` block line by line.
2. `int("abc")` cannot turn "abc" into a number, so it **raises** (creates and throws) a `ValueError`.
3. The rest of the `try` block is **skipped**. `print("got", n)` never runs.
4. Python checks the `except` branches **from top to bottom**. `ZeroDivisionError` does not match; `ValueError` does, so that branch runs.
5. `as e` gives the branch a name for the exception object, so you can print its message.
6. Only one branch runs. Then the program **continues after** the whole statement.

If nothing goes wrong, every `except` branch is skipped. If an error happens that no branch matches, it is not handled here: it keeps going up and stops the program with a traceback, just as before.

**Why not a bare `except:`?** An `except:` with no type catches **everything**. That includes errors you never expected, such as a `NameError` from a typo, and even the interrupt from pressing Ctrl+C. The program then quietly carries on with a bug you cannot see. **Catch the specific exception you expect** and know how to handle. Keep the `try` block small too, so it only wraps the line that can fail.

> "Lines in `try` run until one raises; the rest of the block is skipped and the first matching `except` runs, then the program continues. I catch specific exception types, because a bare `except` hides unrelated bugs."
