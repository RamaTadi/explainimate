Many problems ask you to make a sequence of choices. Three strategies handle them, and the problem's traits tell you which one fits:

- **Greedy**: take the choice that looks best right now and never undo it.
- **Backtracking**: try every choice, undo it, try the next one.
- **DP** (dynamic programming): compare choices like backtracking, but store the answer to each smaller problem so it is solved only once.

Why care: picking wrong gives either a wrong answer or a timeout.

**One problem, three ways.** Make 6 from coins 1, 3 and 4, using the fewest coins.

- **Greedy** takes the largest coin that fits: 4, then 1, then 1. That is 3 coins, but 3 + 3 uses only 2. Taking 4 felt best and was never reconsidered, so greedy is wrong here.
- **Backtracking** tries every combination and finds 3 + 3. It is correct but slow: the same smaller question, "fewest coins for 2", is solved 4 separate times while exploring 24 calls.
- **DP** notices that repetition. It solves each amount 0 to 6 once, in order:

```python
coins, amount = [1, 3, 4], 6
dp = [0] + [float("inf")] * amount
for a in range(1, amount + 1):
    dp[a] = min(dp[a - c] + 1 for c in coins if c <= a)
print(dp)   # [0, 1, 2, 1, 1, 2, 2] -> 2 coins
```

**The traits that decide.**
- **Need every solution** (all subsets, all valid boards)? Backtracking. Exponential time is the price; prune dead ends early.
- **Need one best value or a count**? First ask whether one local choice is **provably safe**, meaning it never has to be undone. If you can argue that swapping it into any best solution keeps that solution best, greedy is fastest. With coins 1, 5, 10, 25 it works; with 1, 3, 4 it fails.
- **Not safe, but the same subproblems repeat** (overlapping subproblems), and the best answer is built from best sub-answers? DP: polynomial time instead of exponential.

A good habit: when unsure, write the backtracking version, look for repeated subproblems, and add a cache. That is DP.

> "Greedy when a local choice is provably safe; DP when choices must be compared and subproblems overlap; backtracking when I must list every solution or states don't repeat. Coins 1, 3, 4 for 6: greedy gives 3 coins, DP finds 2."
