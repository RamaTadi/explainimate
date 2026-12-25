`functools.partial` makes a **new function with some arguments already filled in**. You call the new function with only the arguments that are still missing.

Why care: it is the clean way to adapt a function to a tool that expects fewer arguments, and "what is `partial` and when is it useful?" is a common question.

```python
from functools import partial

def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
cube = partial(power, exp=3)

print(square(5))   # 25   same as power(5, exp=2)
print(cube(2))     # 8    same as power(2, exp=3)
```

**What it builds.** `functools` is a standard module of tools for working with functions. `partial(power, exp=2)` does not call `power`. It returns a new function object that remembers two things: the original function, `power`, and the pre-filled argument, `exp=2`. Think of `power` as a machine with two sockets; `partial` plugs one socket and hands you a machine with one socket left.

**What happens on a call.** When you call `square(5)`, the new function adds your argument to the saved ones and calls the original: `power(5, exp=2)`. Pre-filled positional arguments go first, then yours; pre-filled keyword arguments are merged with yours. The original `power` is unchanged and still takes two arguments.

**Where it helps.** Many tools want a function of **one** argument: `map`, `sorted(key=...)`, a button callback. If your function needs more, pre-fill the rest:

```python
parse_binary = partial(int, base=2)
print(list(map(parse_binary, ["101", "11"])))   # [5, 3]
```

**partial vs lambda.** `lambda b: power(b, exp=2)` does the same job. `partial` states the intent directly ("this function, with this argument fixed") and does not need you to repeat the other parameters. A lambda is more flexible when you need to rearrange or transform the arguments. Both are fine; pick the one that reads more clearly.

> "`functools.partial(func, *args, **kwargs)` returns a new callable with those arguments pre-filled; calling it passes the saved arguments plus the new ones to `func`. It's useful to fit a function to an API that expects fewer arguments, like `map` or `key=`."
