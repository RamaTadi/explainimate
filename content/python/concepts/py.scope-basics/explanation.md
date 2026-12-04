Every name lives in a **scope**: the region of code where that name can be seen. Names created at the top level of a file are **global**. Names created inside a function are **local** to that function.

Why care: "local vs global variable?" and "what does `global` do?" are first-round questions, and scope mix-ups cause confusing errors.

```python
count = 0              # global

def show():
    print(count)       # reading a global is fine

def f():
    x = 5              # local to f

show()                 # 0
f()
print(x)               # NameError: name 'x' is not defined
```

**Local names are private and temporary.** Each call gets a fresh local scope. `x` is created when `f` runs and thrown away when it returns, so code outside never sees it. That is a feature: functions can use any names inside without clashing with the rest of the program.

**Reading vs assigning.** A function can **read** a global name; Python looks inside the function first, then at the top level of the file. But if the function **assigns** to a name anywhere in its body, Python treats that name as local for the **whole** function:

```python
def bump():
    count = count + 1   # UnboundLocalError
```

Because of the assignment, `count` is local in `bump`. The right side tries to read that local `count` before it has a value, so Python raises `UnboundLocalError`. And `def g(): count = 99` doesn't touch the global at all; it just makes a separate local `count`.

**The `global` keyword** tells Python "in this function, this name means the global one":

```python
def bump():
    global count
    count += 1        # changes the global

bump()
print(count)          # 1
```

**Rule of thumb.** Avoid `global` in real code. A function that quietly changes outside names is hard to test and to reason about. Pass values in and return results instead: `def bump(n): return n + 1`, then `count = bump(count)`. Reading true constants, such as `MAX_SIZE = 100` at the top of a file, is fine.

> "Names assigned inside a function are local: they exist only during the call. Functions can read globals, but assigning makes the name local unless you declare `global name`. Prefer parameters and return values over `global`."
