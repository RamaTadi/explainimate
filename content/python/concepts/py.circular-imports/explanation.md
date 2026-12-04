A **circular import** is when module A imports module B, and B imports A back. It often fails with a confusing `ImportError`, and the cause is how Python caches modules.

Why care: it is a common bug as a project grows, and "what is a circular import and how do you fix it?" is a standard question.

```python
# app.py
from users import greet

def name():
    return "Ada"
```

```python
# users.py
from app import name

def greet():
    return "Hi " + name()
```

```python
import app
# ImportError: cannot import name 'name' from partially
# initialized module 'app' (most likely due to a circular import)
```

**Why it happens.** Python keeps a cache of loaded modules (a dict called `sys.modules`). On `import app` it first puts a new, **empty** module object for `app` into that cache, and only then runs `app.py` from top to bottom, filling the module in as each line runs.

1. `app.py` line 1 asks for `users`. `app` pauses there, still almost empty.
2. Python caches an empty `users` and starts running `users.py`.
3. `users.py` line 1 asks for `app`. It is in the cache, so Python does not run it again; that is why there is no endless loop. But `app` is **half-loaded**: its `def name` line has not run yet.
4. `name` does not exist, so the import fails.

**Fix 1, usually the best: break the cycle.** Move the code both modules need into a third module:

```python
# names.py
def name():
    return "Ada"
```

Now `app` and `users` both import from `names`, and neither imports the other.

**Fix 2: look the name up later.** In `users.py`, write `import app` and use `app.name()` inside `greet`. The import only grabs the module object; `name` is looked up when `greet` is called, by which time `app` has finished loading. Moving the import inside the function works the same way.

A circular import is usually a design signal: two modules depend on each other too much. Fix 2 is a quick patch; fix 1 makes the dependency go one way.

> "Python caches a module before running it, so in a cycle the second module sees the first half-loaded and `from x import y` fails. I fix it by moving shared code into a third module, or by deferring the lookup to call time."
