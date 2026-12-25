A **decorator** is a function that takes a function and returns a new one, usually a **wrapper** that adds behaviour before and after the original runs. Typical jobs are timing, logging and access checks.

Decorators are everywhere: web routes, caching, test setup. Interviewers often ask you to write one.

```python
import functools, time

def timed(func):
    @functools.wraps(func)          # keeps func's real name
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(func.__name__, time.time() - start)
        return result
    return wrapper

@timed
def load(path): ...
# exactly the same as:  load = timed(load)
```

**Functions are objects**, so `timed` can receive `load` as an argument and return another function. The wrapper is a closure (the previous lesson): it remembers `func`, the original.

**What `@timed` really does.** The line above `def load` is shorthand for `load = timed(load)`. Python:

1. Creates the original `load` function.
2. Passes it to `timed`, which builds `wrapper` around it.
3. **Rebinds the name `load`** to the wrapper.

This happens **once, when the `def` runs**, not on every call. After that, calling `load('data.txt')` actually calls the wrapper. The wrapper starts a timer, calls the original, prints the time, and returns the original's result.

The wrapper takes `*args, **kwargs` ("any arguments") so it can pass along whatever the original function expects. `@functools.wraps(func)` copies the original's name and docstring onto the wrapper, so tools and error messages still show `load`.

> "A decorator is a function that takes a function and returns a replacement. `@d` means `f = d(f)`, run once when `def` runs. The wrapper is a closure over the original and adds behaviour around the call."
