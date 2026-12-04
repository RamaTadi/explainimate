A **function** is a named block of code you write once and run whenever you need it. You **define** it with `def`, then **call** it by writing its name with brackets.

Why care: functions are how every program is organised. "What is a function and why use one?" and "what does a function without `return` give back?" are first-round questions.

```python
def area(w, h):        # define: nothing runs yet
    return w * h

result = area(3, 4)    # call
print(result)          # 12
print(area(5, 2))      # 10
```

**What happens on a call.**
1. `def` only **stores** the code under the name `area`. The body does not run when Python reads the `def` line.
2. `area(3, 4)` jumps into the function. The values in the call, called **arguments**, are attached to the names in the definition, called **parameters**: `w` becomes 3 and `h` becomes 4.
3. The body runs with those values.
4. `return w * h` ends the call and sends 12 back to the place it was called from, so `result = area(3, 4)` stores 12.

Each call gets fresh parameters, which is why the same function works for `area(5, 2)` too.

**No `return` means `None`.** If the body finishes without reaching a `return`, the function gives back `None`, Python's "no value" object.

```python
def greet(name):
    print("Hi", name)

x = greet("Ada")   # prints: Hi Ada
print(x)           # None
```

`print` shows text on the screen for a person; `return` hands a value back to the code. `greet` only prints, so there is nothing to store in `x`. A bare `return` with nothing after it also gives `None`.

**Why use functions.**
- **Reuse**: write the logic once, call it from many places. Fix a bug once.
- **Naming**: `area(3, 4)` says what the code means.
- **Testing**: a function with inputs and a return value is easy to check: `area(3, 4) == 12`.

A good function does one job, takes what it needs as parameters and returns its result rather than printing it.

> "A function is a named, reusable block defined with `def`. Calling it binds arguments to parameters, runs the body and returns a value to the caller. Without a `return`, a function returns `None`."
