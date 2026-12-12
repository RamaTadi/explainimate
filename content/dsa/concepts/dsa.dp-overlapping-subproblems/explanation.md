**Dynamic programming** (DP) is a way to solve a problem by solving its smaller versions once, saving their answers, and combining them. It works when a problem has two properties: **overlapping subproblems** and **optimal substructure**.

Why care: "when can you use DP?" and "how is DP different from divide and conquer?" are standard questions. These two properties are the answer.

**Example.** The Fibonacci numbers: each is the sum of the two before it.

```python
calls = 0

def fib(n):
    global calls
    calls += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(5), calls)   # 5 15
```

**Overlapping subproblems.** A **subproblem** is a smaller version of the same problem, like `fib(3)` inside `fib(5)`. Draw the recursion tree of `fib(5)` and give every input its own colour. The same colours keep coming back: `fib(3)` is computed 2 times, `fib(2)` 3 times, `fib(1)` 5 times. There are **15 calls** but only **6 different subproblems** (0 to 5). Subproblems overlap when different branches need the same one. Each repeat redoes a whole subtree, which is why the work grows exponentially.

**Optimal substructure.** The answer to the whole problem can be built from the answers to its subproblems. `fib(5)` is just `fib(4) + fib(3)`. For problems that ask for the *best* answer, it means the best whole is made of best parts. Fewest coins to make 6 with coins 1, 3, 4 is 1 coin plus the best of: fewest for 5, for 3, or for 2. Those are 2, 1 and 2, so the answer is 1 + 1 = 2.

**Together they mean DP pays off.** Compute each of the 6 subproblems once, save the answer, and reuse it whenever it is needed again. The work drops from exponential to about n steps. The next lessons show two ways to do the saving: memoization and tabulation.

**Divide and conquer is different.** Merge sort also splits a problem into smaller ones, but its halves are different slices of the list, and no slice is ever sorted twice. With no repeats there is nothing to save, so plain recursion is already efficient.

> "DP applies when a problem has overlapping subproblems, the same smaller problem solved many times, and optimal substructure, the best answer built from best sub-answers. Divide and conquer splits into independent subproblems that never repeat, so there is nothing to cache."
