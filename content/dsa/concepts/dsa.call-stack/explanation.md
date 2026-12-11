The **call stack** is how a running program keeps track of function calls that have started but not finished. Each call gets a **stack frame**: a record holding that call's local variables and the spot to resume from when the call it is waiting on returns.

Why care: "how does the computer keep track of recursive calls?" and "what is a stack overflow?" are classic fresher questions, and recursion depth is part of a recursive function's space cost.

**Example.**

```python
def square(x):
    return x * x

def sum_of_squares(a, b):
    return square(a) + square(b)

print(sum_of_squares(3, 4))   # 25
```

**How it runs.**
1. Calling `sum_of_squares(3, 4)` pushes a frame with `a = 3, b = 4`.
2. It calls `square(3)`: a new frame with `x = 3` goes on top. `sum_of_squares` is paused.
3. `square` returns 9. Its frame is **popped**, and `sum_of_squares` resumes where it left off.
4. The same happens for `square(4)`, which returns 16. Then `sum_of_squares` returns 25 and its frame is popped too.

The newest call always finishes first, so the calls behave exactly like a stack: last in, first out. In recursion, every level gets its own frame, which is why each paused call can keep its own value of `n`.

**Stack overflow.** The call stack has a fixed size limit. A recursive function with no base case never returns, so frames pile up until the limit is hit and the program crashes. Python guards against this and raises `RecursionError` once calls are about 1,000 deep.

```python
def countdown(n):
    print(n)
    countdown(n - 1)   # no base case

countdown(3)   # 3, 2, 1, 0, -1, ... then RecursionError
```

The same crash can happen with a correct base case if the input is huge, for example recursing once per item on a list of a million items.

**The fixes.** Make sure a base case exists and every call moves toward it. For very deep problems, rewrite the recursion as a loop, using your own stack if needed.

> "Each call pushes a frame with its local variables and return point; returning pops it, so the newest call finishes first. Recursion that never stops, or goes too deep, fills the call stack: a stack overflow, RecursionError in Python."
