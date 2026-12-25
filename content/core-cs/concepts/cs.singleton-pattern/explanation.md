A **singleton** is a class that has exactly one object, shared by the whole program. Typical uses are app settings, a logger or a connection pool.

Why care: "implement a thread-safe singleton" is a classic interview task, and the naive version has a hidden race.

```python
_instance = None

def get_config():
    global _instance
    if _instance is None:      # step 1: check
        _instance = Config()   # step 2: create and store
    return _instance

a = get_config()
b = get_config()
print(a is b)   # True: the same object
```

With one thread this works. With two threads it can break. The check and the store are separate steps, so this is a **race condition**:

1. Thread T1 checks: `_instance` is None. Before it stores an object, the operating system pauses it.
2. Thread T2 checks: still None. It builds a Config.
3. T1 resumes and builds another one.

Now there are two objects. Each thread holds a different one, so a setting changed through one is invisible through the other.

The fix is to create the object under a **lock**, a mutex that only one thread can hold at a time, and check again once inside:

```python
_instance = None
_lock = threading.Lock()

def get_config():
    global _instance
    if _instance is None:          # fast path: skip the lock
        with _lock:
            if _instance is None:  # re-check: maybe someone just made it
                _instance = Config()
    return _instance
```

T1 takes the lock and builds the object. T2 waits, then takes the lock, re-checks, sees the object and reuses it. Later calls see the object at the outer check and never touch the lock. This is called **double-checked locking**.

Use singletons sparingly. A singleton is global state: any code can reach it, which hides dependencies and makes tests harder to isolate. Often it is cleaner to create one object at startup and pass it to the code that needs it. In Python, a module runs only once, so an object created at module level is already a single shared instance.

> A singleton guarantees one shared instance. Make creation thread safe by building it under a lock and re-checking inside the lock, so a waiting thread reuses the object instead of creating a second. Use it sparingly, because it is hidden global state.
