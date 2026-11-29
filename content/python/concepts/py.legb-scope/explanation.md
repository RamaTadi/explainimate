When Python meets a name, it looks in four places, in order: **L**ocal (the current function), **E**nclosing (any outer functions, via closure cells), **G**lobal (the module's `__dict__`) and **B**uiltins (`builtins`, where `len` and `print` live). Only modules, functions, classes and comprehensions create scopes; `if`, `for`, `while` and `with` blocks do not.

The surprise is *when* the scope is chosen. The compiler (CPython 3.12) builds a symbol table for each function **before it runs**: if a name is bound anywhere in the body — `=`, `+=`, `for x in`, `import`, `def`, `del`, `except … as` — it is local for the **whole** function.

```python
x = 10
def f():
    print(x)   # UnboundLocalError: cannot access local variable 'x'
    x = 20     # ...because this line makes x local everywhere in f
```

You can see the decision in bytecode with `dis`: locals compile to `LOAD_FAST` (an array slot; `LOAD_FAST_CHECK` when it may be unbound), globals and builtins to `LOAD_GLOBAL` (globals dict, then builtins), and closed-over names to `LOAD_DEREF` (a cell).

- `global x` makes assignments in the function rebind the module-level `x` (it need not exist yet).
- `nonlocal x` rebinds `x` in the nearest enclosing **function** scope; it must already exist there, or it is a `SyntaxError`.
- Mutating (`items.append(1)`) is not binding, so it needs neither.

Two edge cases interviewers like. A **class body** is a scope, but its names are not visible inside methods — use `self.attr` or `Cls.attr`. A **comprehension** has its own scope, so its loop variable does not leak; 3.12 inlines list/dict/set comprehensions into the enclosing function (PEP 709) without changing that. Loops do not create a scope, which is why lambdas created in a loop all see the loop variable's final value (see closures).

> Python resolves names Local → Enclosing → Global → Builtins, but the compiler decides statically which scope a name belongs to: any assignment in a function makes the name local throughout it, so reading it earlier raises `UnboundLocalError` unless you declare it `global` or `nonlocal`.
