A default value is created **once**, when Python runs the `def` line. It is not created again each time you call the function.

So if the default is a list and the function adds to it, the next call sees the old items. This is one of the best-known Python surprises.

```python
def append_to(item, bucket=[]):
    bucket.append(item)
    return bucket

print(append_to(1))   # [1]
print(append_to(2))   # [1, 2]   the "empty" list remembered 1
```

**Why it happens.** `def` is a statement that runs, usually once, when the file is loaded. Running it does three things. It evaluates the default `[]`, which makes one list. It builds the function object and stores that list on it. Then it binds the name `append_to`.

Every call that leaves out `bucket` gets that same stored list. Calls come and go, but the default list stays with the function, so changes to it pile up.

**The fix:** use `None` to mean "not given", and create the list inside the function. The body runs on every call.

```python
def append_to(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket
```

Write `if bucket is None`, not `bucket = bucket or []`. An empty list counts as false, so `or` would throw away an empty list the caller passed in.

The same rule catches other defaults. `when=datetime.now()` captures one moment at `def` time, and every call reuses it. Anything that must be fresh for each call belongs inside the body.

> "Default values are evaluated once, when `def` runs, and stored on the function, so a mutable default is shared by every call. Default to `None` and create the object inside the function."
