**Tabulation** solves a dynamic programming problem **bottom-up**: you make a table, fill in the smallest cases first, then fill every bigger cell from cells that are already done. (Dynamic programming, or DP, means solving a problem by reusing the answers to its smaller subproblems.)

Why care: it is the other half of the classic question "memoization vs tabulation?", and it removes recursion, so very large inputs cannot overflow the call stack.

Memoization works **top-down**: it starts at `fib(n)`, recurses down, and caches answers on the way back. Tabulation flips the direction. Nothing calls anything; a plain loop walks up from the bottom.

```python
def fib(n):
    if n < 2:
        return n
    dp = [0] * (n + 1)     # dp[i] will hold fib(i)
    dp[1] = 1              # base cases: dp[0] = 0, dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]

print(fib(7))   # 13
```

**Why it works.** The table `dp` has one cell per subproblem: `dp[i]` means "the answer for `i`". The loop fills cells in increasing order. When it reaches `dp[i]`, the two cells it needs, `dp[i-1]` and `dp[i-2]`, were filled on earlier turns, so each cell is one addition. Seven additions later, `dp[7] = 13`.

**The order is the whole trick.** Each cell may only read cells that are already filled. If the loop ran from `n` down to 2, `dp[7]` would read cells that still hold 0 and return a wrong answer. For one-dimensional problems this usually means "small index first"; for a grid it means row by row.

**Turning memoization into a table:**
1. The cache becomes an array with one cell per subproblem.
2. Write the base cases into it.
3. Loop in an order where every cell's inputs come first.
4. Replace each recursive call with a lookup into the array.

**Trade-offs.** Both run in O(n) time here. Tabulation has no recursion overhead and no depth limit, and it often allows shrinking the table later. Memoization computes only the subproblems it actually reaches, which helps when most cells are never needed.

> "Tabulation fills a DP table bottom-up: base cases first, then a loop in an order where every cell's inputs are already computed. Same answers as memoization, but no recursion."
