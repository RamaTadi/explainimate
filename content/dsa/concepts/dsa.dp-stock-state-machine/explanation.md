In **state-machine DP**, at each step you are in one of a few **states**, and rules say which state can follow which. The DP keeps the best result for every state.

Why care: the "buy and sell stock" family is very common, and all its variants fall to this idea.

**The problem.** `prices[i]` is a stock's price on day i. You may trade many times, holding at most one share, and after selling you must wait one day before buying (a **cooldown**). What is the maximum profit?

**The states.** At the end of any day you are in exactly one of:
- **hold**: you own a share;
- **sold**: you sold today, so tomorrow is a forced rest;
- **rest**: you own nothing and are free to buy.

**The transitions.** Each state's best profit today comes from yesterday's values:
- `hold = max(hold, rest - price)`: keep holding, or buy today. Buying is only allowed from rest, never straight after a sale. That is the cooldown.
- `sold = hold + price`: sell the share you held yesterday.
- `rest = max(rest, sold)`: keep resting, or finish the cooldown.

```python
def max_profit(prices):
    hold, sold, rest = float("-inf"), float("-inf"), 0
    for p in prices:
        hold, sold, rest = max(hold, rest - p), hold + p, max(rest, sold)
    return max(sold, rest)

print(max_profit([1, 2, 3, 0, 2]))   # 3
```

Minus infinity marks a state that is impossible before day 0.

**The trace.** For `[1, 2, 3, 0, 2]` the values (hold, sold, rest) go: (-1, -∞, 0), (-1, 1, 0), (-1, 2, 1), (1, -1, 2), (1, 3, 2). The answer is 3: buy at 1, sell at 2, cool down, buy at 0, sell at 2. On day 3, `hold` jumps to 1: the earlier profit, now in rest, buys a share costing 0.

**One trap.** Update all three values **together**, from yesterday's numbers. The tuple assignment does that. Updating `hold` first and then using the new `hold` for `sold` would let you buy and sell on the same day.

Cost: O(n) time, O(1) space. A fee or a limit of k trades only changes the states and arrows.

> "I name the states, here hold, sold and rest, and write each one's best profit from yesterday's states through the allowed moves. Update them together each day; the answer is the best non-holding state. O(n) time, O(1) space."
