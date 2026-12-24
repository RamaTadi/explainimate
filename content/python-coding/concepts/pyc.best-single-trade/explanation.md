**Problem.** `prices[i]` is a stock's price on day i. Buy once and sell once on a **later** day. Return the largest profit, or 0 if no trade makes money.

| day | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| price | 52 | 48 | 60 | **41** | 50 | **57** | 45 |

Expected output: `16` (buy at 41, sell at 57)

```python
def max_profit(prices):
    low, best = prices[0], 0
    for p in prices:
        low = min(low, p)
        best = max(best, p - low)
    return best

print(max_profit([52, 48, 60, 41, 50, 57, 45]))   # 16
```

**The idea.** Suppose you sell today. The best day to have bought is the cheapest day so far. So walk through the days once and remember two things:

- `low`: the lowest price seen up to today;
- `best`: the largest profit found so far.

Each day, update `low`, then ask "what if I sell today?", which earns `p - low`. Keep it if it beats `best`.

Because `low` only looks at days already passed, you can never sell before you buy. If prices only fall, `p - low` is always 0, so the answer is 0.

One pass: O(n) time and O(1) extra memory.

**Trap: `max(prices) - min(prices)`.** That gives 60 − 41 = 19, but the 60 was on day 2 and the 41 on day 3. You would have to sell before buying. The order of the days matters.

**Slower alternative.** Try every pair of days with two loops. It is correct, but takes O(n²) time.

**Ask first:** can the list be empty? `prices[0]` would fail, so return 0 for that case.

**Listed in public interview-prep sources:** data scientist, data analyst roles. Sources: [interviewquery.com](https://www.interviewquery.com/blog-data-engineer-python-questions), [datacamp.com](https://datacamp.com/blog/top-python-interview-questions-and-answers).

> "I scan once, tracking the lowest price so far and the best profit if I sold today. The low always comes from an earlier day, so the order is respected. O(n) time and O(1) space."
