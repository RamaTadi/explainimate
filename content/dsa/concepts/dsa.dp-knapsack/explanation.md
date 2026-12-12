In the **0/1 knapsack** problem you have a bag with a weight limit and some items, each with a weight and a value. Each item is either taken once or left behind (that is the "0/1"). What is the most value that fits?

Why care: it is the model for a whole family of interview questions, such as "can this array be split into two equal sums?", where each element is used at most once.

**Greedy fails.** Weights `[1, 3, 4, 5]`, values `[1, 4, 5, 7]`, capacity 7. Taking the best value-per-weight first picks the weight-5 item, then the weight-1 item: value 8. The best answer, 9, takes the weight-3 and weight-4 items. Each choice changes what fits later, so we need to try both options for every item.

**State.** `dp[i][c]` = the best value using only the **first `i` items** with capacity `c`. Row 0 (no items) is all zeros.

**Transition.** For item `i` with weight `w` and value `v`, there are two choices:
- **Skip** it: the best stays `dp[i-1][c]`.
- **Take** it, if `w <= c`: its value plus the best the earlier items can do in the space left, `dp[i-1][c - w] + v`.

`dp[i][c]` is the larger of the two.

```python
def knapsack(weights, values, cap):
    n = len(weights)
    dp = [[0] * (cap + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        w, v = weights[i-1], values[i-1]
        for c in range(cap + 1):
            dp[i][c] = dp[i-1][c]                           # skip
            if w <= c:
                dp[i][c] = max(dp[i][c], dp[i-1][c-w] + v)  # take
    return dp[n][cap]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))   # 9
```

**Why "once".** Both choices read the **row above**, which describes the world before item `i` existed. So an item can never be counted twice.

**Which items?** Walk back from the answer cell. If `dp[i][c]` equals the cell above, item `i` was skipped; otherwise it was taken, so jump to capacity `c - w` in the row above.

**Cost.** The table has (n + 1) × (capacity + 1) cells, each filled in O(1): **O(n × capacity)** time.

> "dp[i][c] is the best value with the first i items and capacity c. For each item: skip it, dp[i-1][c], or take it, dp[i-1][c-w] + v; keep the max. O(n × capacity)."
