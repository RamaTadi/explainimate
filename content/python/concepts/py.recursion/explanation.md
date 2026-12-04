**Recursion** means a function calls **itself** to solve a smaller version of the same problem.

Why care: "what is recursion and what is a base case?" is a classic first question, and recursion is the natural way to handle nested things such as folders inside folders, trees and many interview algorithms.

```python
def factorial(n):
    if n <= 1:                    # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(3))   # 6   (3 * 2 * 1)
```

**The two parts every recursive function needs.**
- A **base case**: an input small enough to answer directly, with no further call. Here, `n <= 1` returns 1.
- A **recursive case**: answer using a call on a **smaller** input, so each call gets closer to the base case. Here, `factorial(n - 1)`.

**What happens on a call.** Each call is a separate run of the function with its **own** local `n`. Python keeps unfinished calls on the **call stack**, a pile of calls waiting for an answer:
1. `factorial(3)` needs `factorial(2)`, so it waits.
2. `factorial(2)` needs `factorial(1)`, so it waits too.
3. `factorial(1)` hits the base case and returns 1.
4. The pile **unwinds**: `factorial(2)` gets 1 and returns 2 × 1 = 2; `factorial(3)` gets 2 and returns 3 × 2 = 6.

The work happens on the way back up: each waiting call finishes its multiplication once the answer from below arrives.

**Forgetting the base case.** Without a reachable base case the calls never stop. Each one waits on the next, the pile grows, and Python stops it at a fixed depth (by default about a thousand nested calls) with `RecursionError: maximum recursion depth exceeded`. The same happens if the input never shrinks, for example calling `factorial(n)` instead of `factorial(n - 1)`. That limit also means very deep recursion fails on large inputs even when the code is correct.

**Recursion vs a loop.** Anything recursive can be written with a loop, and for straight-line counting a loop is simpler and has no depth limit. Recursion shines when the data is itself nested: each sub-folder or sub-tree is a smaller copy of the whole, so "handle this node, then call yourself on each child" mirrors the shape of the data.

> "A recursive function calls itself on a smaller input. It needs a base case that returns directly and a recursive case that moves toward it. Each call has its own locals on the call stack; without a base case you hit RecursionError."
