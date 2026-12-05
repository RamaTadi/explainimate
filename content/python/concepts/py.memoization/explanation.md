**Memoization** means remembering the result of a function call, so the next call with the same arguments returns the stored answer instead of doing the work again. The store is called a **cache**.

Why care: "How do you speed up recursive Fibonacci?" is a classic interview question, and the answer is memoization.

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

fib(30)   # 832040, after more than 2.5 million calls
```

**Why it is slow.** `fib(5)` calls `fib(4)` and `fib(3)`. But `fib(4)` *also* calls `fib(3)`, so `fib(3)` is worked out twice, `fib(2)` three times, and so on. Drawn as a tree of calls, the same subtrees appear again and again. `fib(5)` makes 15 calls for only 6 different questions, and the waste roughly doubles with each step up in `n`.

**The fix: remember each answer.** Keep a dictionary from argument to result. Check it before doing any work; save into it after.

```python
memo = {}

def fib(n):
    if n in memo:              # asked before: answer at once
        return memo[n]
    if n < 2:
        result = n
    else:
        result = fib(n - 1) + fib(n - 2)
    memo[n] = result           # remember for next time
    return result
```

Now each `fib(k)` is computed **once**. Every repeat is a quick dictionary lookup, a **cache hit**. `fib(30)` runs its body 31 times instead of millions.

**Let Python do it: `@lru_cache`.** Writing the dictionary by hand is so common that `functools` gives you a decorator for it:

```python
from functools import lru_cache

@lru_cache
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

The decorator wraps `fib` with a cache keyed by its arguments. The recursive calls inside go through the wrapper too, because they use the name `fib`, so they also hit the cache.

**When it is safe.** Only memoize a function whose result depends on its arguments alone: same input, same output, no side effects such as printing or writing files. The arguments must work as dictionary keys. And you trade memory for speed: every stored answer takes space.

> "Memoization caches a function's results by argument, so repeated calls become lookups. Naive recursive Fibonacci recomputes the same subproblems exponentially often; with `@lru_cache` each value is computed once. Use it only for functions whose result depends on the arguments alone."
