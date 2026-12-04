A **module** is simply a Python file. `import` lets one file use the functions and variables defined in another.

Why care: every real program is split across files, and "what is a module?" and "`import x` vs `from x import y`?" are standard first questions.

Two files in the same folder:

```python
# greet.py
print("loading greet")

def hello(name):
    return "Hi " + name
```

```python
# main.py
import greet
import greet                  # second import: nothing printed
print(greet.hello("Ada"))
# loading greet
# Hi Ada
```

**What `import greet` does**, in three steps:

1. **Find** the file. Python looks for `greet.py` in the folder of the script you ran, then in the standard library (the modules that ship with Python, like `json` and `math`) and in installed packages.
2. **Run it once**, top to bottom. That is why `loading greet` is printed. Running the `def` creates the function. Everything the file defines ends up inside a **module object**, a container of names.
3. **Bind a name.** In `main.py` the name `greet` now refers to that module object, so you reach inside it with a dot: `greet.hello`.

Python remembers every module it has loaded. The second `import greet`, or an import of `greet` from any other file, reuses the same module object and **does not run the file again**. That is why the message appears only once.

**`from greet import hello`** finds and runs the module exactly the same way, still the whole file, still only once. The difference is the name it binds: only `hello` lands in your file, so you call `hello("Ada")` without the prefix, and the name `greet` itself is not defined.

You can also rename on import: `import numpy as np`.

**Which form?** `import greet` keeps it obvious where each name comes from (`greet.hello`). `from greet import hello` is handy for a few names you use often. Avoid `from greet import *`: it dumps every name into your file, and you can no longer tell where a name came from.

> "A module is a .py file. `import x` finds it, runs it once, caches it, and binds the name `x` to the module object. `from x import y` loads it the same way but binds only `y` in my file."
