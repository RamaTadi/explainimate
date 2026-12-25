A **stack overflow** happens when a thread's call stack grows past its size limit.

Why care: "What causes a stack overflow?" is a standard memory question, and it is the classic bug in recursive code.

Every function call pushes a **frame** (its parameters, local variables and where to return to) onto the stack. The frame is popped only when the call returns. The stack has a **fixed, fairly small** size. So anything that keeps calling without returning eventually runs out of room.

The usual cause is recursion with no way to stop:

```python
def countdown(n):
    return countdown(n - 1)    # no base case: never stops

countdown(5)
# RecursionError: maximum recursion depth exceeded
```

`n` goes 5, 4, 3, … 0, −1, −2, … and every call adds a frame that never comes back off. The frames pile up until they hit the limit.

What happens then depends on the language:

- In C or C++, the program writes past the end of its stack and the operating system kills it, often reported as a **segmentation fault** (touching memory the process may not use).
- Python counts nested calls and raises a **RecursionError** at a fixed depth (1000 by default), before the real stack runs out. You get a clean error instead of a crash.

The fix is a **base case**: a condition where the function returns without calling itself again.

```python
def countdown(n):
    if n == 0:                 # base case: stop here
        return "liftoff"
    return countdown(n - 1)

print(countdown(5))            # liftoff
```

Correct recursion can still overflow if it is simply too deep, for example one call per item of a million-item list. Then rewrite it as a **loop**. Raising the limit only hides the problem and can turn a clean error into a real crash.

A stack overflow is not the same as running out of heap memory. That makes an allocation fail with an out-of-memory error.

> A stack overflow is the call stack growing past its fixed limit, usually from recursion with no base case or recursion that is too deep. Each call pushes a frame that never pops. Fix it with a correct base case or by rewriting the recursion as a loop.
