**The protocol (CPython 3.12).** A context manager is any object whose *type* defines `__enter__(self)` and `__exit__(self, exc_type, exc, tb)`. Per the language reference, `with EXPR as TARGET: SUITE` is semantically:

```python
manager = (EXPR)
enter = type(manager).__enter__
exit = type(manager).__exit__
value = enter(manager)          # outside the try: if this raises, exit never runs
hit_except = False
try:
    TARGET = value
    SUITE
except:
    hit_except = True
    if not exit(manager, *sys.exc_info()):
        raise
finally:
    if not hit_except:
        exit(manager, None, None, None)
```

- `as` binds whatever `__enter__` **returns** (a file returns itself; `threading.Lock` returns `True`).
- On `return`, `break` or normal completion, `__exit__` gets `(None, None, None)` and its result is ignored.
- On an exception it gets `(type, value, traceback)`; a **truthy** return suppresses the exception and execution continues *after* the `with` block. A new exception raised in `__exit__` replaces the original (which becomes its `__context__`).
- `with A(), B():` is nested: `B` exits first, and if it suppresses, `A` sees no exception.

**`@contextlib.contextmanager`** turns a one-`yield` generator into a context manager: `__enter__` is `next(gen)`, a normal exit is another `next(gen)` (which must hit `StopIteration`), and an exception is `gen.throw(exc)` — raised **at the `yield`**. So cleanup after `yield` needs `try/finally`, and catching without re-raising suppresses.

**`ExitStack`** enters a run-time number of managers (`enter_context`, `callback`) and unwinds them LIFO with nested-`with` semantics; `pop_all()` hands ownership to the caller.

**`async with`** is the same expansion with `await type(m).__aenter__(m)` and `await ...__aexit__(...)`, usable only inside `async def`; see `asynccontextmanager`, `AsyncExitStack`, `asyncio.timeout()`, `asyncio.TaskGroup`.

> Interview sentence: *"`with` looks up `__enter__`/`__exit__` on the type, calls `__enter__`, binds its result, and guarantees `__exit__` runs — with the exception details if the block raised, which it suppresses only by returning something truthy; `@contextmanager` does the same with a generator by throwing the exception in at the `yield`."*
