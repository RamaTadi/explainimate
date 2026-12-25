**Coin change** asks: what is the fewest number of coins that adds up to an amount, if you may use **each coin as many times as you like**? That "as many times" is what makes it an **unbounded** choice, unlike 0/1 knapsack where each item is used once.

Why care: it is a very common DP question and the classic case where greedy is wrong.

**Greedy fails.** Coins `[1, 3, 4]`, amount 6. Taking the biggest coin that fits gives 4 + 1 + 1: three coins. But 3 + 3 uses two.

**State.** `dp[a]` = the fewest coins that make amount `a`. `dp[0] = 0`: zero coins make nothing.

**Transition.** Ask "which coin was **last**?" If it was coin `c`, the rest is the best way to make `a - c`, plus this one coin. Try every coin and keep the smallest:

`dp[a] = min(dp[a - c] + 1)` for every coin `c <= a`.

```python
def coin_change(coins, amount):
    INF = float('inf')
    dp = [0] + [INF] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1

print(coin_change([1, 3, 4], 6))   # 2   (table: 0, 1, 2, 1, 1, 2, 2)
```

At `a = 6`: last coin 1 gives `dp[5] + 1 = 3`, last coin 3 gives `dp[3] + 1 = 2`, last coin 4 gives `dp[2] + 1 = 3`. The minimum is **2**. Infinity marks amounts that cannot be made; if it survives, return -1.

**Why reuse is allowed.** `dp[a - c]` lives in the **same** table you are filling, and it may already contain coin `c`. Knapsack instead reads the row *above*, the world before the item, so it never reuses.

**Counting ways instead.** To count combinations, add instead of taking a minimum: `ways[0] = 1`, then for each coin, for each amount, `ways[a] += ways[a - c]`. Looping coins on the outside counts each combination once: coins 1, 3, 4 make 6 in **4** ways.

**Cost.** Each amount tries each coin: **O(amount × coins)** time, O(amount) space.

> "dp[a] is the fewest coins for amount a. The last coin was some c, so dp[a] = min(dp[a - c] + 1) over coins, filled from 0 up. Greedy can fail; this is O(amount × coins)."
