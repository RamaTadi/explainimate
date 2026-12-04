Writing a context manager as a class needs two methods. The decorator `@contextmanager` gives you a shortcut: you write one **generator function** (a function that pauses at `yield`) and Python turns it into a context manager.

```python
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f'<{name}>')          # set up
    try:
        yield name              # the block runs here
    finally:
        print(f'</{name}>')     # clean up

with tag('b') as t:
    print('hi')
```

This prints `<b>`, then `hi`, then `</b>`.

**How it works.**

1. `with tag('b') as t:` runs the function up to the `yield`. That part is the **set-up**. It prints `<b>`.
2. The value after `yield` is handed to `as t`, and the function **pauses**.
3. The block runs while the function is paused. It prints `hi`.
4. When the block ends, the function resumes right after the `yield` and runs the rest. That part is the **clean-up**. It prints `</b>`.

**Why `try` and `finally`?** If the block raises an error, Python re-raises it **at the `yield` line**, inside your function. Without `try/finally`, the error would skip the clean-up code. With `finally`, the clean-up runs no matter what.

The rule of thumb is simple: put the set-up before `yield`, the clean-up in a `finally` after it, and yield whatever the block needs.

Use a class with `__enter__` and `__exit__` when the manager needs to keep a lot of state. For small jobs, such as timing a block or switching a setting and restoring it, `@contextmanager` is shorter and easier to read.

> "@contextmanager turns a generator into a context manager: code before the yield is the set-up, the yielded value goes to `as`, and the code after it, in a finally block, is the clean-up."
