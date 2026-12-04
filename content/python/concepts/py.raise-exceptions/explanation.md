So far Python raised the errors. You can **raise** one yourself: `raise` creates an exception object and throws it, exactly like a built-in error.

Why care: raising is how a function **refuses bad input loudly** instead of returning a wrong answer, and "how do you raise an exception?" and "`raise` vs `raise ... from e`?" are common questions.

```python
def set_age(age):
    if age < 0:
        raise ValueError("negative age")
    return age

set_age(-3)   # ValueError: negative age
```

**What raise does.** `ValueError("negative age")` builds an exception object holding the message. `raise` throws it. The function **stops at once**: `return age` never runs. The error then travels up to the caller, which can catch it with `try` / `except ValueError`. If nobody catches it, the program stops with a traceback. Pick the built-in type that fits: `ValueError` for a bad value, `TypeError` for the wrong kind of object.

**Re-raising.** Sometimes you want to note an error and still let it go on. Inside an `except` block, a bare **`raise`** throws the same exception again, unchanged:

```python
except ValueError:
    print("could not parse", text)
    raise              # the same ValueError goes on up
```

**Chaining with `from`.** Sometimes a low-level error means nothing to the caller. "invalid literal for int()" does not say *which* setting is wrong. Raise a clearer error and link the original as its **cause**:

```python
def read_port(text):
    try:
        return int(text)
    except ValueError as e:
        raise RuntimeError("bad port") from e

read_port("http")
```

The traceback now shows **both** errors: first the original `ValueError`, then the line *"The above exception was the direct cause of the following exception:"*, then the new `RuntimeError`. The caller gets a meaningful message, and whoever debugs it still sees the real reason.

> "`raise` creates and throws an exception, stopping the function immediately. Inside `except`, a bare `raise` re-throws the same error, and `raise NewError(...) from e` throws a clearer one while keeping the original as its cause in the traceback."
