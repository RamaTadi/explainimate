A **closure** is a function that remembers variables from the function it was created in. A **decorator** is a function that takes a function and returns a new one, usually a wrapper that adds behaviour such as timing, logging or retries.

Decorators are everywhere: web routes, caching, test fixtures. Interviewers often ask you to write one.

```python
import functools, time

def timed(func):
    @functools.wraps(func)          # keep func's name and docstring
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

**Functions are objects.** `def` creates a function object and binds a name to it. So you can pass a function to another function, store it in a list, or return it.

**Closures.** When an inner function uses a variable of its outer function, Python keeps that variable alive in a small box called a **cell**, even after the outer function returns. The inner function plus its remembered variables is a closure. A `make_counter()` function can return an `inc` function that keeps counting between calls. Use `nonlocal` when the inner function assigns to the variable.

**Decorators.** `@timed` above `def load` is shorthand for `load = timed(load)`. It runs **once, when the `def` runs**, not on every call. After that, the name `load` refers to `wrapper`, a closure that still holds the original function as `func`. Calling `load()` runs the wrapper, which calls the original.

- Add `@functools.wraps(func)` to every wrapper, so the decorated function keeps its real name and docstring.
- `@retry(times=3)` has parentheses, so `retry(3)` is called first and must return the decorator: three nested layers.
- Stacked decorators apply bottom-up: `@a` above `@b` means `f = a(b(f))`.

> "A decorator is a function that takes a function and returns a replacement; `@d` means `f = d(f)`, run once when `def` runs. The wrapper is a closure over the original, and functools.wraps keeps its name and docstring."
