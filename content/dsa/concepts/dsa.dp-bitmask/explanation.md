**Bitmask DP** is dynamic programming where part of the state is a **set** of items, such as "which cities have I visited?". The set is stored as one integer, a **bitmask**: bit i is 1 when item i is in the set.

Why care: for small n (up to about 20) it turns a hopeless O(n!) search into one that finishes.

**The problem.** The travelling salesman problem: start at city 0, visit every city exactly once, return to 0, with the smallest total distance. Trying every order costs (n - 1)!.

**The key observation.** To finish the route well, you only need to know **which cities are visited** and **where you are now**. The order does not change the future, so two partial routes with the same visited set and current city merge: keep the cheaper.

With 4 cities, 0 → 2 → 3 → 1 costs 70 and 0 → 3 → 2 → 1 costs 85. Both have visited all of {0, 1, 2, 3} and stand in city 1, so only 70 is kept.

**The state.** `dp[mask][last]` = cheapest cost to start at 0, visit exactly the cities in `mask`, and end at `last`. Visited {0, 2, 3} is binary `1101`, the integer 13.

```python
def tsp(dist):
    n = len(dist)
    INF = float("inf")
    dp = [[INF] * n for _ in range(1 << n)]
    dp[1][0] = 0                          # visited {0}, standing at 0
    for mask in range(1 << n):
        for last in range(n):
            if dp[mask][last] == INF:
                continue
            for nxt in range(n):
                if mask & (1 << nxt):     # already visited
                    continue
                new = mask | (1 << nxt)   # add nxt to the set
                cost = dp[mask][last] + dist[last][nxt]
                dp[new][nxt] = min(dp[new][nxt], cost)
    full = (1 << n) - 1
    return min(dp[full][last] + dist[last][0] for last in range(n))
```

`mask & (1 << nxt)` tests a bit; `mask | (1 << nxt)` sets it. With distances 0-1: 10, 0-2: 15, 0-3: 20, 1-2: 35, 1-3: 25, 2-3: 30, `tsp` returns 80.

**Cost.** There are 2ⁿ masks times n cities, and each state tries n next cities: O(n² · 2ⁿ) time and O(n · 2ⁿ) memory. Still exponential, but far below n!.

> "When the state must remember which items were used, I encode that set as a bitmask. For TSP the state is (visited mask, current city); orders reaching the same state merge, so O(n!) becomes O(n² · 2ⁿ)."
