A **context manager** is an object that sets something up and is guaranteed to clean it up again. The `with` statement uses one. Opening and closing a file, or taking and releasing a lock, are the classic examples.

Without it, an error in the middle can skip the cleanup. That leaves files open or locks held forever.

```python
with open('data.txt') as f:    # set up: open the file
    text = f.read()            # if this raises...
# ...the file is still closed here, no matter what
```

**How it works.** A context manager is any object with two special methods:

1. `with x as v:` calls `x.__enter__()` and binds whatever it returns to `v`.
2. The indented block runs.
3. `x.__exit__(...)` is **always** called afterwards: after a normal finish, an exception, a `return` or a `break`.

If the block raised, `__exit__` receives the exception. If it returns a true value, the exception is **swallowed**. Otherwise the exception continues as normal. `contextlib.suppress(KeyError)` is a ready-made manager that swallows only `KeyError`.

**Writing your own.** The easy way is a generator with `@contextmanager`. The code before `yield` is the setup. The yielded value goes to `as`. The code after `yield` is the cleanup. Put the cleanup in `finally`, because an error in the block is re-raised at the `yield` line.

```python
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f'<{name}>')
    try:
        yield name
    finally:
        print(f'</{name}>')    # runs even if the block raises
```

> "with calls __enter__, runs the block, and always calls __exit__, passing it any exception. That guarantees cleanup like closing files or releasing locks. @contextmanager writes one as a generator with try/finally around the yield."
