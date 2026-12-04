The `with` statement works with any object that has two special methods. Such an object is called a **context manager**. Knowing the two methods lets you write your own.

A **method** is a function attached to an object, and a method whose name starts and ends with two underscores, like `__enter__`, is one Python calls for you at the right moment.

```python
class Demo:
    def __enter__(self):
        print('set up')
        return 'the value for as'
    def __exit__(self, exc_type, exc, tb):
        print('clean up')
        return False

with Demo() as v:
    print('in the block', v)
```

This prints `set up`, then `in the block the value for as`, then `clean up`.

**The three steps.**

1. `with x as v:` calls `x.__enter__()` and binds whatever it returns to `v`.
2. The indented block runs.
3. `x.__exit__(...)` is **always** called afterwards: after a normal finish, an error, a `return` or a `break`.

**When the block raises an error.** `__exit__` receives the details of the error as its three arguments (they are `None` when there was no error). Its **return value** decides what happens next:

- Returning `False` (or nothing) lets the error continue as normal. This is what you want most of the time.
- Returning `True` **swallows** the error: the program carries on after the `with` block as if nothing happened.

Swallowing errors silently is risky. The standard library offers `contextlib.suppress(KeyError)`, a ready-made manager that swallows only the one kind of error you name.

> "A context manager has `__enter__` and `__exit__`. `with` calls `__enter__`, runs the block, and always calls `__exit__` with any exception. If `__exit__` returns True the exception is swallowed; otherwise it continues."
