Many DP tables are mostly **dead weight**: each cell reads only the last few cells, and everything older is never touched again. Keep just those few values in **rolling variables** and slide them forward, and the memory drops from O(n) to O(1).

Why care: "can you do it in less space?" is the standard follow-up after any DP answer.

**Spot it.** In climbing stairs, `dp[i] = dp[i-1] + dp[i-2]`. When the loop is at `i`, it only reads the two cells just behind it. By the time it reaches `dp[6]`, cells 0 to 3 will never be read again.

**Replace the table with two variables.** `a` holds `dp[i-2]` and `b` holds `dp[i-1]`. Each step computes the new cell, then slides the pair one place to the right:

```python
def climb(n):
    a, b = 1, 1               # dp[0], dp[1]
    for _ in range(2, n + 1):
        a, b = b, a + b       # slide: old b moves to a, new value goes in b
    return b

print(climb(6))   # 13
```

The pair walks along the table: (1, 1), (1, 2), (2, 3), (3, 5), (5, 8), (8, 13). Time is still O(n), but only two numbers are stored at any moment.

**The order trap.** Writing it as two lines, `a = b` then `b = a + b`, is wrong: `a` has already been overwritten, so `b` just doubles. Python's `a, b = b, a + b` evaluates the whole right side first, using the old values. In languages without that, save the new value in a temporary variable first.

**When it applies.** Whenever each cell depends on a fixed number of recent cells. Grid DP that only reads the row above can keep **one previous row**: O(columns) instead of O(rows × columns).

**The cost.** The full table is gone, so you can no longer trace back *which* choices produced the answer. If the question asks for the path or the chosen items, keep the table, or keep enough of it to rebuild them.

> "Each cell only reads the last two, so I keep two rolling variables and slide them forward with `a, b = b, a + b`: O(n) time, O(1) space. Grid DP keeps one row."
