A **tail call** is a function call that is the very last thing a function does: its result is returned as is, with no work left afterwards. A recursive function whose recursive call is a tail call is **tail recursive**.

Why care: "what is tail recursion?" and "does Python optimise it?" are common follow-ups to recursion questions, and the answer explains why some recursion is as cheap as a loop.

**Normal recursion leaves work for later.**

```python
def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)    # multiply AFTER the call returns
```

`fact(4)` must remember its 4 until `fact(3)` answers, so its stack frame (its local variables and where to resume) stays on the call stack. Four calls, four waiting frames: O(n) space.

**Tail recursion carries the work forward.** Add an argument `a` that holds the result so far:

```python
def fact(n, a=1):
    if n <= 1:
        return a
    return fact(n - 1, a * n)  # nothing left to do after this call

print(fact(4))   # 24
```

The calls are `fact(4, 1)`, `fact(3, 4)`, `fact(2, 12)`, `fact(1, 24)`, which returns 24. The multiplication happens **before** each call, so a caller only hands back whatever the next call returns.

**Why that matters.** A frame with nothing left to do is no longer needed. A language with **tail-call optimisation** reuses that one frame for the next call: it overwrites `n` and `a` and jumps back to the top. The stack never grows, so the recursion costs O(1) space, exactly like a loop:

```python
def fact(n, a=1):
    while n > 1:
        a = a * n
        n = n - 1
    return a
```

**Python does not do this.** Python still pushes a new frame for every call, tail call or not, so `fact(5000)` raises `RecursionError` in both recursive versions. Some languages, such as Scheme, guarantee the optimisation. In Python, if recursion could get deep, write the loop yourself.

> "A tail call is the last action of a function, so its frame has nothing left to do. With tail-call optimisation the frame is reused and the recursion runs in O(1) stack space, like a loop. Python doesn't optimise tail calls, so I rewrite deep recursion as a loop."
