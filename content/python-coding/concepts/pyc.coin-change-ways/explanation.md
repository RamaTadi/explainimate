**Problem.** Count the coin combinations that make an amount. Each coin may be used any number of times. Order does not matter: 2 + 1 and 1 + 2 are the same way.

| coins | amount | the ways | expected output |
|---|---|---|---|
| 1, 2, 3 | 4 | 1+1+1+1, 2+1+1, 2+2, 3+1 | `4` |

```python
def count_ways(coins, amount):
    ways = [1] + [0] * amount
    for coin in coins:
        for a in range(coin, amount + 1):
            ways[a] += ways[a - coin]
    return ways[amount]

print(count_ways([1, 2, 3], 4))   # 4
```

**The idea.** `ways[a]` holds the number of ways to make amount `a` with the coins allowed so far. This is **dynamic programming**: store the answers to smaller problems and build the bigger ones from them.

Without any coins there is one way to make 0, which is to take nothing, and no way to make other amounts. Then allow one more coin at a time. Every way to make `a` belongs to one of two groups:

- it does **not** use the new coin: that is the number already in `ways[a]`;
- it **does** use it: pay the coin, then make the remaining `a - coin`. That is `ways[a - coin]`.

Add the two. `ways[a - coin]` has already been updated for this coin, so it includes ways that use the coin before. That is how a coin can be used many times.

After each coin the list is:

| coins allowed | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| none | 1 | 0 | 0 | 0 | 0 |
| 1 | 1 | 1 | 1 | 1 | 1 |
| 1, 2 | 1 | 1 | 2 | 2 | 3 |
| 1, 2, 3 | 1 | 1 | 2 | 3 | **4** |

**Trap: swapping the loops.** With amounts outside, 2+1+1, 1+2+1 and 1+1+2 are counted as three ways, and the result is 7. Coins outside means each combination is built in one fixed order, so it is counted once.

**Cost.** One addition per coin and amount: O(coins × amount) time and O(amount) space.

> "ways[a] counts the combinations for amount a. For each coin I add ways[a - coin] to ways[a], from small to large amounts. Coins go in the outer loop, so different orders aren't counted twice."
