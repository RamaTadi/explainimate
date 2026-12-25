A **scope** is a region of code where a variable name can be seen. When Python meets a name, it searches four scopes in order and uses the first match:

1. **Local**: the current function.
2. **Enclosing**: any function this one sits inside.
3. **Global**: the top level of the file, also called the module.
4. **Built-ins**: names Python provides, like `len` and `print`.

That search order is called **LEGB**. The surprising part is that Python decides which scope a name belongs to **before the function runs**, by reading the whole function.

```python
x = 10
def f():
    print(x)   # UnboundLocalError!
    x = 20     # this line makes x local to all of f
```

**Why it happens.** If a function assigns to a name anywhere, with `=`, `+=` or as a loop variable, that name is local for the **whole** function. So `print(x)` looks for a local `x`, finds it hasn't been given a value yet, and fails. It never falls back to the global `x`. A name that is only read, like `len`, is not local, so Python looks for it outside.

To assign to an outer variable, say so explicitly:

- `global x` means "use the module's `x`".
- `nonlocal x` means "use the `x` of the enclosing function".

Changing an object, as in `items.append(1)`, is not assigning to the name `items`, so it needs neither.

Only functions, classes and comprehensions create new scopes. `if`, `for`, `while` and `with` blocks do not, so a loop variable is still there after the loop ends.

> "Python looks up names Local, Enclosing, Global, Built-ins. A name assigned anywhere in a function is local to all of it, so reading it first raises UnboundLocalError unless you declare it global or nonlocal."
