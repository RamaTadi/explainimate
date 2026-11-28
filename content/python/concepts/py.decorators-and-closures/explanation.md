**Functions are objects.** `def` builds a function object and binds a name to it, so functions can be reassigned, stored in containers, passed as arguments and returned from other functions.

**Closures.** When a nested function uses a variable from an enclosing function, the compiler stores that variable in a **cell**. The inner function object keeps references to those cells in `__closure__`, so the variable outlives the outer frame:

```python
def make_counter():
    count = 0
    def inc():
        nonlocal count      # write to the enclosing variable, not a new local
        count += 1
        return count
    return inc

c1 = make_counter(); c1(); c1()   # 1, 2
c1.__closure__[0].cell_contents   # 2
```

Closures capture **variables, not values** — free variables are looked up when the function *runs* (late binding). So `[lambda: i for i in range(3)]` all return 2; bind the value at definition time with `lambda i=i: i` or `functools.partial`.

**Decorators.** A decorator is a callable that takes a function and returns a replacement. The syntax is sugar:

```python
@timed
def load(path): ...
# exactly: load = timed(load)
```

It runs **once, when the `def` executes** (usually at import), which is why registration decorators like `@app.route` work. The returned wrapper is a closure over the original `func`.

- **`functools.wraps(func)`** on the wrapper copies `__name__`, `__qualname__`, `__doc__`, `__module__` (and `__type_params__` in 3.12), updates `__dict__`, and sets `__wrapped__`. Without it, logs, `help()` and `inspect.signature` see `wrapper`.
- **Decorators with arguments** have three layers: `@retry(times=3)` means `f = retry(3)(f)` — a factory returning a decorator returning a wrapper.
- **Stacking** applies bottom-up: `@a @b def f` → `f = a(b(f))`; on each call the outermost (`a`) runs first.

> Interview sentence: *"A decorator is just a function that takes a function and returns a new one; `@d` rebinds the name to `d(f)` at definition time. The wrapper is a closure over the original, and I always use `functools.wraps` so it keeps the original's name, docstring and signature."*
