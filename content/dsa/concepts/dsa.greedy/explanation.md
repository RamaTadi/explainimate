A **greedy** algorithm builds its answer one step at a time, and at each step takes the choice that looks best **right now**. It never goes back to reconsider.

Why care: greedy solutions are short and fast, often a sort plus one scan, but only correct for some problems. Interviewers ask "does greedy work here, and why?"

**When it works.** You have 10 to spend and items priced `[6, 2, 5, 1, 3]`. Buy as many items as possible.

```python
prices = [6, 2, 5, 1, 3]
budget = 10

prices.sort()                # cheapest first
total = count = 0
for p in prices:
    if total + p > budget:
        break                # the cheapest left does not fit
    total += p
    count += 1

print(count, total)          # 3 6
```

Greedy rule: buy the cheapest item left. It buys 1, 2 and 3; then 5 would make 11. Why is 3 the best? The 4 cheapest items cost 1 + 2 + 3 + 5 = 11, and any other 4 items cost at least as much. So no 4 items fit, and taking the cheapest first never hurts.

**When it fails.** Make 6 using the fewest coins, with coins 1, 3 and 4. Greedy rule: take the largest coin that fits. It takes 4, then 1, then 1: **3 coins**. But 3 + 3 uses only **2 coins**. The 4 looked best, but it left a 2 that needs two coins, and greedy never undoes a choice.

**Greedy vs other approaches.** Backtracking and dynamic programming (DP: solving a problem by combining saved answers to smaller versions of it) compare many options before deciding. Greedy commits to one option per step, which is why it is faster and why it can be wrong.

**How to decide.** Before trusting a greedy rule:
- try to **break it** with a small example, like the coin case above;
- look for a reason the best-looking choice is always safe, like "the cheapest k items cost the least of any k items".

A counterexample means switch to DP or backtracking; a reason means greedy is usually the simplest answer.

> "A greedy algorithm takes the locally best choice at each step and never reconsiders. It is fast but only correct when the local choice is provably safe: cheapest-first works for buying the most items, but largest-coin-first fails for coins 1, 3, 4 and amount 6."
