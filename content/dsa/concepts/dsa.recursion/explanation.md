**Recursion** is when a function solves a problem by calling **itself** on a smaller version of the same problem.

Why care: trees, graph search, backtracking and dynamic programming are all built on recursion, and "what is recursion and what happens without a base case?" is a standard fresher question.

**Example.** `factorial(4)` is 4 × 3 × 2 × 1 = 24. Notice that this is just 4 × `factorial(3)`.

```python
def factorial(n):
    if n <= 1:                    # base case
        return 1
    return n * factorial(n - 1)   # recursive case

print(factorial(4))   # 24
```

**The two parts.**
- The **base case** is a small input the function answers directly, without calling itself. Here `n <= 1` returns 1. It is what stops the recursion.
- The **recursive case** calls the function on a smaller input (`n - 1`) and uses that answer to build its own.

**How it runs.** `factorial(4)` cannot finish yet: it calls `factorial(3)` and pauses. That one calls `factorial(2)`, which calls `factorial(1)`. Each paused call keeps its own `n`. `factorial(1)` hits the base case and returns 1. Now the answers flow back in reverse order: `factorial(2)` returns 2 × 1 = 2, `factorial(3)` returns 3 × 2 = 6, and `factorial(4)` returns 4 × 6 = 24.

The paused calls are kept on a stack: the newest call always finishes first. That stack is called the call stack.

**How to write one.** Ask two questions:
1. What is the smallest input I can answer directly? That is the base case.
2. If I trust the function to solve a slightly smaller input, how do I build my answer from it? That is the recursive case.

**What goes wrong.** If there is no base case, or the input never gets closer to it, the calls never stop. Each one waits on the next until the program runs out of room for paused calls and crashes, which is called a stack overflow.

> "Recursion is a function calling itself on a smaller input. The base case answers directly and stops the chain; the recursive case combines the smaller answer on the way back. Without a reachable base case it never stops."
