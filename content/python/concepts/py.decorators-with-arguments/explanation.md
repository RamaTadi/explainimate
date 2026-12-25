Sometimes a decorator needs settings, as in `@repeat(3)` or `@retry(times=5)`. To take arguments, you add **one more layer**: a function that receives the arguments and **returns the decorator**.

Why care: "How do you write a decorator that takes arguments?" and "What is `functools.wraps` for?" are standard follow-ups once you can write a plain decorator.

```python
import functools

def repeat(times):                     # layer 1: takes the arguments
    def decorator(func):               # layer 2: takes the function
        @functools.wraps(func)
        def wrapper(*args, **kwargs):  # layer 3: runs on every call
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorator

@repeat(3)
def hello(name):
    """Greet someone."""
    print("hi", name)

hello("Ana")        # prints "hi Ana" three times
hello.__name__      # 'hello'
```

**Read `@repeat(3)` in two steps.** It means `hello = repeat(3)(hello)`.

1. `repeat(3)` runs first. It is a **decorator factory**: a function that builds and returns a decorator. Here it returns `decorator`, which remembers `times = 3`.
2. That decorator is then applied to `hello`, exactly like a plain decorator. It returns `wrapper`, and the name `hello` now points at the wrapper.

Both steps happen **once**, when the `def` line runs. On every later call, only layer 3, the wrapper, runs: it calls the original `func` `times` times.

So there are three nested functions, like the layers of an onion. Each inner one is a **closure**: it remembers the variables of the function around it. `wrapper` can use both `times` and `func`, though they came from different layers.

**The common mistake** is writing `@repeat` without the brackets. Then `repeat` receives the function itself as `times`, and `hello("Ana")` silently prints nothing and returns a function.

**`functools.wraps`.** The wrapper is a new function, so without help `hello.__name__` would be `'wrapper'` and its docstring (the description in `"""..."""`) would be `None`. Error messages, logs and `help(hello)` would all show the wrong name. `@functools.wraps(func)` copies the original's name, docstring and similar details onto the wrapper. Use it in every decorator you write. Notice it is itself a decorator with an argument.

> "A decorator with arguments is a factory: `@repeat(3)` means `f = repeat(3)(f)`. The outer function takes the arguments and returns the real decorator, which returns the wrapper. `functools.wraps` copies the original's name and docstring onto the wrapper."
