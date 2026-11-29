A function that uses a variable from an outer scope looks up that variable's value **when it runs**, not when it is created. This is called **late binding**.

It causes a classic bug: functions created in a loop all end up seeing the loop's **last** value.

```python
fns = [lambda: i for i in range(3)]
print([f() for f in fns])   # [2, 2, 2]

fns = [lambda i=i: i for i in range(3)]
print([f() for f in fns])   # [0, 1, 2]
```

**Why it happens.** When an inner function refers to a variable of its enclosing function, Python stores that variable in a **cell**. A cell is a small box shared by the enclosing scope and every closure that refers to the variable. The loop has one variable `i`, so all three functions share one cell. Each loop step replaces the cell's contents. When you finally call the functions, they all read the same cell, which now holds 2.

It is not about `lambda`: a `def` inside the loop behaves the same. At module level there is no cell at all. The function looks up the global name when it runs, so reassigning that global later changes every result.

**The fix:** evaluate the value when the function is created.

- A default argument, `lambda i=i: i`. Defaults are evaluated once, at creation.
- A factory function, `def make(i): return lambda: i`. Each call makes a new scope with its own cell.
- `functools.partial(func, i)`, which stores the current value.

Watch for this wherever code creates a function now and runs it later: button handlers, thread targets and asyncio callbacks. With threads, `Thread(target=work, args=(i,))` passes the value immediately.

> "Closures capture variables, not values. Free variables are looked up at call time through a shared cell, so closures made in a loop see the last value. Bind it at creation with a default argument, a factory or `partial`."
