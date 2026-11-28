In Python, `def` is an executable statement. When it runs — usually once, at import time — it **evaluates every default expression right then** and stores the resulting objects on the function (in `func.__defaults__`, and `func.__kwdefaults__` for keyword-only parameters).

Each call that omits an argument receives a reference to that **same stored object**. If the object is mutable and the function mutates it, the change persists into every later call:

```python
def append_to(item, bucket=[]):
    bucket.append(item)
    return bucket

append_to(1)   # [1]
append_to(2)   # [1, 2]   ← the "empty" default remembered 1
append_to.__defaults__   # ([1, 2],)
```

Nothing is broken: frames are per call, but default values are per function.

**The fix** is a sentinel: default to `None` and build the object inside the body, which runs on every call.

```python
def append_to(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
```

Use `is None`, not `bucket = bucket or []` — an empty list is falsy, so `or` would silently replace a list the caller passed in.

The same rule explains frozen timestamps (`when=datetime.now()` is evaluated at import), why `dataclasses` reject list/dict/set field defaults (use `field(default_factory=list)`), and the occasional deliberate cache in a default dict. Linters flag it as flake8-bugbear **B006** / pylint **W0102**.

> Interview sentence: *"Default values are evaluated once, when `def` runs, and stored on the function object, so a mutable default is shared across calls. Use `None` as a sentinel and create the object inside."*
