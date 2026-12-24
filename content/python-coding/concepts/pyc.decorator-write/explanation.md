**Problem.** Write a **decorator** `timed`: a function that takes a function and returns a new version of it. The new version prints how long each call took. Everything else must stay the same: same arguments, same result.

| call | printed | returned |
|---|---|---|
| `add_up([3, 4, 5])` | `add_up: 0.2 s` | `12` |

```python
import functools, time

def timed(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        took = time.perf_counter() - start
        print(f"{func.__name__}: {took:.1f} s")
        return result
    return wrapper

@timed
def add_up(nums):
    time.sleep(0.2)      # pretend to be slow
    return sum(nums)

print(add_up([3, 4, 5]))
# add_up: 0.2 s
# 12
```

**The idea.** `@timed` above `def add_up` means `add_up = timed(add_up)`. From then on the name `add_up` points at `wrapper`. Each call goes through four stages: start the clock, run the original function, print the time, hand the result back.

- `*args, **kwargs` accept any arguments and pass them on, so `timed` fits every function.
- `time.perf_counter()` is a clock made for measuring short durations.
- `functools.wraps(func)` keeps the original name on the new function. Without it, `add_up.__name__` would say `wrapper`.

**Trap: forgetting `return result`.** The time still prints, so the decorator looks fine. But a function without a `return` gives back `None`, so `print(add_up([3, 4, 5]))` shows `None` instead of 12. Always test the returned value too, not only the printed time.

**Second look at the two returns.** `return result` runs on every call. `return wrapper` runs once, when the function is decorated, and has no brackets after it: you return the function itself, not a call to it.

**Listed in public interview-prep sources:** Accenture; data engineer roles. Sources: [glassdoor.co.in](https://www.glassdoor.co.in/Interview/Accenture-Software-Engineer-Python-Interview-Questions-EI_IE4138.0,9_KO10,34.htm).

> "A decorator takes a function and returns a wrapper. My wrapper accepts any arguments, notes the start time, calls the original, prints the difference and returns the original result. I add functools.wraps to keep the name."
