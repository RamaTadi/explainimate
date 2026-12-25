A **default value** makes a parameter optional. If the call leaves that argument out, the default fills the socket; if the call passes a value, the value wins.

Why care: defaults let one function serve the common case simply and the rare case on request. "What are default arguments?" is a first-round question, and the follow-up is often about the mutable-default trap.

```python
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

greet("Ada")                     # 'Hello, Ada!'    default used
greet("Ada", "Hi")               # 'Hi, Ada!'       positional override
greet("Ada", greeting="Welcome") # 'Welcome, Ada!'  keyword override
```

**How it works.** Python fills the parameters from the call first: positional arguments by order, keyword arguments by name. Then, for any parameter still empty, it uses that parameter's default. Only a parameter with **no** default and **no** argument is an error (`missing 1 required positional argument`).

You use defaults all the time: `round(3.14159)` gives `3` because the number of digits defaults to 0, while `round(3.14159, 2)` gives `3.14`.

**Order rule.** In the definition, parameters **with** defaults must come **after** those without. `def f(a=1, b):` is a `SyntaxError`, because a positional call like `f(5)` could not tell whether 5 is meant for `a` or `b`.

**Overriding by keyword.** When a function has several defaults, skip to the one you want by name: with `def report(data, sep=",", header=True)` you can call `report(rows, header=False)` and keep the default separator.

**One trap to know.** The default value is created **once**, when Python runs the `def` line, not on every call. For numbers, strings, `True` or `None` that never matters, because they cannot change. But a default like `items=[]` is one shared list that every call appends to. The safe pattern is `items=None`, then `if items is None: items = []` inside the function. The mutable-defaults lesson shows this in detail.

**Rule of thumb.** Give a default when one value is right for most callers, keep required inputs first, and pass optional ones by keyword so the call reads clearly.

> "A default value makes a parameter optional: if the call omits it, the default fills it; passing a value overrides it. Defaults must come after required parameters, and they are created once at definition time, so use `None` for mutable defaults."
