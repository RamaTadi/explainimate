**Memoization** means: keep your recursive function, but save every answer in a **cache** the first time you compute it, and check the cache before computing anything. A repeated subproblem then costs one lookup instead of a whole subtree of calls.

Why care: "what is memoization?" and "memoization vs tabulation?" are very common DP questions, and memoization is the easiest way to speed up a slow recursive solution.

**Example.** Fibonacci, with a dictionary (a hash map) as the cache.

```python
memo = {}
calls = 0

def fib(n):
    global calls
    calls += 1
    if n in memo:
        return memo[n]           # cache hit: no recomputation
    if n < 2:
        result = n
    else:
        result = fib(n - 1) + fib(n - 2)
    memo[n] = result             # save before returning
    return result

print(fib(5), calls)    # 5 9
```

**How it runs.** The first branch goes all the way down: `fib(5)` calls `fib(4)`, which calls `fib(3)`, then `fib(2)`, then `fib(1)` and `fib(0)`. As each call returns, its answer goes into `memo`. Then the other branches start asking for answers that are already saved. `fib(3)` needs `fib(1)`: a **cache hit**. `fib(4)` needs `fib(2)`: hit. `fib(5)` needs `fib(3)`: hit. Each hit returns at once, so its subtree is never rebuilt.

**The payoff.** Without the cache, `fib(5)` makes 15 calls. With it, **9**: 6 subproblems computed once, plus 3 lookups. The gap explodes as n grows: `fib(30)` drops from about 2.7 million calls to **59**. Each subproblem is computed once, so the time is **O(n)**. The cache holds n + 1 answers and the recursion can go n calls deep, so the space is **O(n)**.

**Why a dict.** The cache must answer "have I solved this input before?" in O(1). A hash map does that for any hashable key, like a number or a tuple `(i, j)` for two-argument problems.

**Memoization vs tabulation.** Memoization is **top-down**: start from the big problem and recurse, saving answers on the way back. It only solves the subproblems actually needed. **Tabulation** is **bottom-up**: fill a table from the smallest case upward with a loop, with no recursion. That avoids very deep call stacks.

> "Memoization caches each subproblem's result, usually in a dict keyed by the arguments, and checks it before recursing. Each subproblem is solved once and repeats become O(1) lookups, so fib goes from exponential to O(n). It is top-down DP; tabulation is the bottom-up loop version."
