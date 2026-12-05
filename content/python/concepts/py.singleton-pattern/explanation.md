A **singleton** is a class that only ever has **one object**. Every time you call it, you get back that same object instead of a new one.

Why care: "How do you make a singleton?" is a common design question, and a good answer says when *not* to use one.

```python
class Config:
    _instance = None                  # the one object, once it exists

    def __new__(cls):
        if cls._instance is None:     # first call only
            obj = super().__new__(cls)    # really create it
            cls._instance = obj           # and remember it
        return cls._instance          # every call: the same object

a = Config()
b = Config()
a is b         # True
a.debug = True
b.debug        # True: a and b are one object
```

**How it works.** Calling `Config()` runs `__new__` first; its job is to return the object. (`__new__` creates the object, `__init__` then fills it in.)

1. The class keeps a **class attribute**, `_instance`, that starts as `None`. It lives on the class, so every call sees it.
2. On the first call it is `None`, so `__new__` makes a real object and stores it there.
3. On every later call `_instance` is already set, so `__new__` skips creation and **returns the stored object**.

So `a` and `b` are two names for one object.

**A trap.** If the class also defines `__init__`, Python still runs it on *every* call, on that same object. Code like `self.items = []` would wipe the shared state each time. Put one-time setup inside the `if` in `__new__`, or skip `__init__`.

**The simpler Python way: a module.** Python runs a module's code only the first time it is imported. Every later `import` hands back the same module object. So a module is a natural singleton:

```python
# settings.py
debug = False

# anywhere else
import settings
settings.debug = True    # every importer sees this
```

Most Python code simply creates one object in a module and imports it.

**When to avoid it.** A singleton is shared global state. Any code can change it, and tests leak changes into each other. Use one for something there truly is one of, such as app settings or a connection pool, and prefer passing the object in where you can.

> "A singleton is a class with one instance. In Python, override `__new__` to create the object once, store it on the class and return it on every call. Often a module-level object is simpler, since modules are imported once."
